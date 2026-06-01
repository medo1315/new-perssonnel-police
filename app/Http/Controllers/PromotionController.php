<?php

namespace App\Http\Controllers;

use App\Models\Personnel;
use App\Models\Rank;
use App\Models\RankCategory;
use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Yajra\DataTables\Facades\DataTables;

use App\Traits\HasReminders;

class PromotionController extends Controller
{
    use HasReminders;
    public function index()
    {
        $ledger = \App\Models\LedgerDefinition::with(['fields' => function($q) {
            $q->orderBy('sort_order');
        }])->find('promotions-ledger');

        return Inertia::render('dashboard/promotions/index', [
            'ledger' => $ledger
        ]);
    }

    /**
     * Calculate the nearest cutoff date (June 2 or December 2)
     */
    private function getNearestCutoff(): array
    {
        $now = Carbon::now();
        $year = $now->year;

        // Build candidates: June 30 and December 31 of this year and next
        $candidates = [
            Carbon::create($year, 6, 30, 23, 59, 59),
            Carbon::create($year, 12, 31, 23, 59, 59),
            Carbon::create($year + 1, 6, 30, 23, 59, 59),
            Carbon::create($year + 1, 12, 31, 23, 59, 59),
        ];

        // Pick the nearest future (or today) candidate
        $nearest = null;
        foreach ($candidates as $c) {
            if ($c->gte($now) && ($nearest === null || $c->lt($nearest))) {
                $nearest = $c;
            }
        }

        // Fallback (should not happen)
        if (!$nearest) {
            $nearest = Carbon::create($year + 1, 6, 30, 23, 59, 59);
        }

        return [
            'date' => $nearest,
            'month' => $nearest->month, // 6 or 12
        ];
    }

    private function getCutoffForMonth(int $month): Carbon
    {
        $now = Carbon::now();
        $year = $now->year;

        // Candidate date for this year (June 30 or Dec 31)
        $day = ($month === 6) ? 30 : 31;
        $candidate = Carbon::create($year, $month, $day, 23, 59, 59);

        // If the candidate date has already passed, we look at next year
        if ($candidate->lt($now)) {
            $candidate->year = $year + 1;
        }

        return $candidate;
    }

    public function getEligible(Request $request)
    {
        // 0. Determine nearest cutoff (June 2 or December 2) or requested month
        $nearest = $this->getNearestCutoff();
        $nearestCutoffDate = $nearest['date'];
        $nearestCutoffMonth = $nearest['month'];

        $month = (int)$request->input('month');
        if ($month === 6 || $month === 12) {
            $promotionMonth = $month;
        } else {
            $promotionMonth = $nearestCutoffMonth;
        }

        $now = Carbon::now();
        $year = $now->year;
        $maxCutoffDate = Carbon::create($year, $promotionMonth, 2);
        
        if ($maxCutoffDate->lt($now)) {
            $maxCutoffDate->year = $year + 1;
        }
        
        $cutoffDate = $maxCutoffDate;

        // 1. Get rank categories with promotion intervals
        $categories = RankCategory::whereNotNull('promotion_interval_years')->pluck('id')->toArray();
        if (empty($categories)) {
            return $this->emptyDataTablesResponse($request);
        }

        // 2. Build a map for next ranks to avoid N+1 queries
        $allRanks = Rank::orderBy('rank_category_id')->orderBy('order')->get()->groupBy('rank_category_id');
        $nextRankMap = [];
        foreach ($allRanks as $catId => $ranks) {
            for ($i = 0; $i < count($ranks) - 1; $i++) {
                $nextRankMap[$ranks[$i]->id] = $ranks[$i + 1];
            }
        }

        // 2.5. Get promotion date field for ledger queries
        $promotionsLedgerId = 'promotions-ledger';
        $promotionDateField = LedgerField::where('ledger_id', $promotionsLedgerId)->where('key', 'promotion_date')->first();

        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        // 3. Build the query
        $query = Personnel::query()
            ->join('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->join('rank_categories', 'ranks.rank_category_id', '=', 'rank_categories.id')
            ->doesntHaveExternalTransfers()
            ->whereNotNull('rank_categories.promotion_interval_years');

        if ($defaultDeptId) {
            $query->where('personnel.department_id', $defaultDeptId);
        }

        // ── Get postponement date field for ledger queries ──
        $postponedLedgerId = 'postponed-promotions-ledger';
        $postponeUntilField = LedgerField::where('ledger_id', $postponedLedgerId)
            ->where('key', 'nextRankPromotionDate')
            ->first();

        $postponeDateSql = "NULL";
        if ($postponeUntilField) {
            $postponeDateSql = "(
                SELECT value_date 
                FROM ledger_entry_values lev 
                JOIN ledger_entries le ON lev.entry_id = le.id 
                WHERE le.ledger_id = 'postponed-promotions-ledger' 
                AND le.person_id = personnel.id 
                AND lev.field_id = '{$postponeUntilField->id}' 
                ORDER BY value_date DESC 
                LIMIT 1
            )";
        }

        $query->where(function($q) use ($promotionDateField, $maxCutoffDate, $postponeDateSql, $promotionMonth) {
                // Use promotion date from ledger OR from personnel table
                // effective_date = COALESCE(ledger_promotion_date, last_promotion_date)
                
                $ledgerDateSql = "NULL";
                if ($promotionDateField) {
                      $ledgerDateSql = "(
                         SELECT value_date 
                         FROM ledger_entry_values lev 
                         JOIN ledger_entries le ON lev.entry_id = le.id 
                         WHERE le.ledger_id = 'promotions-ledger' 
                         AND le.person_id = personnel.id 
                         AND lev.field_id = '{$promotionDateField->id}' 
                         ORDER BY value_date DESC 
                         LIMIT 1
                      )";
                }
                
                // Use ledger date OR personnel.last_promotion_date, or hire_date for rank_id=32
                $effectiveDateSql = "COALESCE($ledgerDateSql, personnel.last_promotion_date, CASE WHEN personnel.rank_id = 32 THEN personnel.hire_date ELSE NULL END)";
                
                // Only include if there's a promotion date (from ledger OR personnel table) AND it's due in the specified range
                $defaultDueDateSql = "DATE_ADD($effectiveDateSql, INTERVAL COALESCE(ranks.promotion_interval_years, rank_categories.promotion_interval_years) YEAR)";
                $dueDateSql = "COALESCE($postponeDateSql, $defaultDueDateSql)";
                
                $q->whereRaw("$effectiveDateSql IS NOT NULL");
                if ($promotionMonth === 6) {
                    $q->whereRaw("MONTH($dueDateSql) BETWEEN 1 AND 6")
                      ->whereRaw("$dueDateSql <= ?", [$maxCutoffDate->format('Y-m-d')]);
                } else {
                    $q->whereRaw("MONTH($dueDateSql) BETWEEN 7 AND 12")
                      ->whereRaw("$dueDateSql <= ?", [$maxCutoffDate->format('Y-m-d')]);
                }
            })
            ->whereExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ranks as r2')
                    ->whereColumn('r2.rank_category_id', 'ranks.rank_category_id')
                    ->whereColumn('r2.order', '>', 'ranks.order');
            })
            ->with(['rank', 'department', 'subDepartment'])
            ->select([
                'personnel.*',
                'ranks.title as rank_title',
                'ranks.order as rank_order',
                DB::raw('COALESCE(ranks.promotion_interval_years, rank_categories.promotion_interval_years) as cat_interval'),
                // We will calculate effective_date and calculated_due_date using a subquery or join with ledger_entries
            ]);

        // Add subquery for latest promotion date from ledger
        if ($promotionDateField) {
            $query->addSelect([
                'ledger_promotion_date' => LedgerEntryValue::select('value_date')
                    ->join('ledger_entries', 'ledger_entry_values.entry_id', '=', 'ledger_entries.id')
                    ->where('ledger_entries.ledger_id', $promotionsLedgerId)
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entry_values.field_id', $promotionDateField->id)
                    ->orderBy('value_date', 'desc')
                    ->limit(1)
            ]);
        }

        // Add subquery for latest postponement date from ledger
        if ($postponeUntilField) {
            $query->addSelect([
                'latest_postpone_date' => LedgerEntryValue::select('value_date')
                    ->join('ledger_entries', 'ledger_entry_values.entry_id', '=', 'ledger_entries.id')
                    ->where('ledger_entries.ledger_id', $postponedLedgerId)
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entry_values.field_id', $postponeUntilField->id)
                    ->orderBy('value_date', 'desc')
                    ->limit(1)
            ]);
        }

        // 4. Handle search
        $searchTerm = $request->input('q') ?? $request->input('search.value');
        if (is_array($searchTerm)) {
            $searchTerm = $searchTerm['value'] ?? null;
        }

        if (!empty($searchTerm)) {
            $query->where(function($q) use ($searchTerm) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'personnel.name', $searchTerm);
                $q->orWhere('personnel.police_number', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('personnel.id', $searchTerm);
                
                $rankPattern = \App\Helpers\ArabicHelper::getRegexPattern($searchTerm);
                $q->orWhereRaw("ranks.title REGEXP ?", [$rankPattern]);
            });
        }

        // 5. Use DataTables
        if ($request->has('draw')) {
            return DataTables::of($query)
                ->addIndexColumn()
                ->addColumn('current_rank', fn($p) => ['title' => $p->rank_title])
                ->addColumn('next_rank', function($p) use ($nextRankMap) {
                    $next = $nextRankMap[$p->rank_id] ?? null;
                    return $next ? ['title' => $next->title, 'id' => $next->id] : null;
                })
                ->addColumn('years_service', function($p) use ($cutoffDate) {
                    $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
                    if (!$start) return 0;
                    return $start->diff($cutoffDate)->y;
                })
                ->addColumn('months_service', function($p) use ($cutoffDate) {
                    $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
                    if (!$start) return 0;
                    return $start->diff($cutoffDate)->m;
                })
                ->addColumn('days_service', function($p) use ($cutoffDate) {
                    $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
                    if (!$start) return 0;
                    return $start->diff($cutoffDate)->d;
                })
                ->addColumn('due_date', function($p) {
                    if (!empty($p->latest_postpone_date)) {
                        return Carbon::parse($p->latest_postpone_date)->format('d-m-Y');
                    }
                    $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
                    if (!$start) return '-';
                    return $start->copy()->addYears((int)$p->cat_interval)->format('d-m-Y');
                })
                ->addColumn('hire_date_formatted', function($p) {
                    return $p->hire_date ? Carbon::parse($p->hire_date)->format('d-m-Y') : '-';
                })
                ->addColumn('actual_years', function($p) {
                    $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
                    if (!$start) return 0;
                    return $start->diff(Carbon::now())->y;
                })
                ->addColumn('actual_months', function($p) {
                    $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
                    if (!$start) return 0;
                    return $start->diff(Carbon::now())->m;
                })
                ->addColumn('actual_days', function($p) {
                    $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
                    if (!$start) return 0;
                    return $start->diff(Carbon::now())->d;
                })
                ->filter(function($q) {
                    // Search already handled
                }, true)
                ->orderColumn('current_rank.title', 'ranks.order $1')
                ->orderColumn('next_rank.title', 'ranks.order $1') // Proxy via current rank order
                ->orderColumn('years_service', function ($query, $order) {
                    // Sort by effective promotion date (ledger OR personnel table, or hire_date for rank 32)
                     $query->orderBy(DB::raw('COALESCE(ledger_promotion_date, personnel.last_promotion_date, CASE WHEN personnel.rank_id = 32 THEN personnel.hire_date ELSE NULL END)'), $order === 'asc' ? 'desc' : 'asc');
                })
                ->orderColumn('due_date', function ($query, $order) use ($postponeDateSql, $promotionDateField) {
                     $ledgerDateSql = "NULL";
                     if ($promotionDateField) {
                          $ledgerDateSql = "(
                             SELECT value_date 
                             FROM ledger_entry_values lev 
                             JOIN ledger_entries le ON lev.entry_id = le.id 
                             WHERE le.ledger_id = 'promotions-ledger' 
                             AND le.person_id = personnel.id 
                             AND lev.field_id = '{$promotionDateField->id}' 
                             ORDER BY value_date DESC 
                             LIMIT 1
                          )";
                     }
                     $effectiveDateSql = "COALESCE($ledgerDateSql, personnel.last_promotion_date, CASE WHEN personnel.rank_id = 32 THEN personnel.hire_date ELSE NULL END)";
                     $query->orderBy(DB::raw("COALESCE($postponeDateSql, DATE_ADD($effectiveDateSql, INTERVAL COALESCE(ranks.promotion_interval_years, rank_categories.promotion_interval_years) YEAR))"), $order);
                })
                ->orderColumn('name', 'personnel.name $1')
                ->orderColumn('police_number', 'personnel.police_number $1')
                ->with(['promotion_month' => $promotionMonth])
                ->make(true);
        }

        // Fallback
        $personnel = $query->get();
        $eligibleArr = $personnel->map(function($p) use ($nextRankMap, $cutoffDate) {
            // Use ledger promotion date OR personnel.last_promotion_date
            $start = $p->ledger_promotion_date ? Carbon::parse($p->ledger_promotion_date) : ($p->last_promotion_date ? Carbon::parse($p->last_promotion_date) : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));
            
            if (!$start) {
                return null;
            }
            
            $diff = $start->diff($cutoffDate);

            $hireDiff = $start ? $start->diff(Carbon::now()) : null;
            
            return [
                'id' => $p->id,
                'personnel' => $p,
                'name' => $p->name,
                'police_number' => $p->police_number,
                'current_rank' => ['title' => $p->rank_title],
                'next_rank' => $nextRankMap[$p->rank_id] ?? null,
                'years_service' => $diff->y,
                'months_service' => $diff->m,
                'days_service' => $diff->d,
                'due_date' => $p->latest_postpone_date ? Carbon::parse($p->latest_postpone_date)->format('d-m-Y') : ($start ? $start->copy()->addYears((int)$p->cat_interval)->format('d-m-Y') : '-'),
                'hire_date_formatted' => $p->hire_date ? Carbon::parse($p->hire_date)->format('d-m-Y') : '-',
                'actual_years' => $hireDiff ? $hireDiff->y : 0,
                'actual_months' => $hireDiff ? $hireDiff->m : 0,
                'actual_days' => $hireDiff ? $hireDiff->d : 0,
            ];
        })->filter()->values();

        return response()->json(['data' => $eligibleArr, 'promotion_month' => $promotionMonth]);
    }

    private function emptyDataTablesResponse(Request $request)
    {
        if ($request->has('draw')) {
            return response()->json([
                'draw' => intval($request->draw),
                'recordsTotal' => 0,
                'recordsFiltered' => 0,
                'data' => []
            ]);
        }
        return response()->json([]);
    }

    public function promote(Request $request)
    {
        $request->validate([
            'personnel_id' => 'required|exists:personnel,id',
            'next_rank_id' => 'required|exists:ranks,id',
            'decision_number' => 'nullable|string|max:255',
        ]);

        DB::beginTransaction();
        try {
            $person = Personnel::findOrFail($request->personnel_id);
            $currentRank = $person->rank; // Get the current rank object
            $oldRankTitle = $currentRank->title; // Store title for message
            $newRank = Rank::findOrFail($request->next_rank_id);

            // Handle custom promotion date (due date) if provided
            $promotionDate = Carbon::now();
            if ($request->has('promotion_date') && !empty($request->promotion_date)) {
                $rawDate = $request->promotion_date;
                if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $rawDate)) {
                    $promotionDate = Carbon::createFromFormat('Y-m-d', $rawDate);
                } elseif (preg_match('/^\d{2}-\d{2}-\d{4}$/', $rawDate)) {
                    $promotionDate = Carbon::createFromFormat('d-m-Y', $rawDate);
                } else {
                    try {
                        $promotionDate = Carbon::parse($rawDate);
                    } catch (\Exception $e) {
                        $promotionDate = Carbon::now();
                    }
                }
            }

            $decisionNumber = $request->decision_number ?? '';

            DB::transaction(function () use ($person, $currentRank, $newRank, $promotionDate, $decisionNumber) {
                $person->update([
                    'rank_id' => $newRank->id,
                    'last_promotion_date' => $promotionDate,
                ]);

                // Add to Promotions Ledger if it exists
                $ledger = LedgerDefinition::find('promotions-ledger');
                if ($ledger) {
                    $lastSerial = LedgerEntry::where('ledger_id', $ledger->id)->max('serial_number') ?? 0;
                    $entry = LedgerEntry::create([
                        'ledger_id' => $ledger->id,
                        'person_id' => $person->id,
                        'serial_number' => $lastSerial + 1,
                    ]);

                    $fields = LedgerField::where('ledger_id', $ledger->id)->get()->keyBy('key');

                    $values = [
                        'fullName' => $person->name,
                        'current_rank' => $currentRank->title,
                        'promotion_date' => $promotionDate->format('Y-m-d'),
                        'ministerialDecisionNumber' => $decisionNumber,
                        'new_rank' => $newRank->id, // Assuming this field stores the ID of the new rank
                        'notes' => 'ترقية تلقائية من خلال نظام الترقيات الذكي',
                    ];

                    foreach ($values as $key => $val) {
                        if (isset($fields[$key])) {
                            $field = $fields[$key];
                            $entryValue = ['entry_id' => $entry->id, 'field_id' => $field->id];
                            
                            if ($field->type === 'number') {
                                $entryValue['value_number'] = $val;
                            } elseif ($field->type === 'date') {
                                $entryValue['value_date'] = $val;
                            } else {
                                $entryValue['value_string'] = $val;
                            }

                            LedgerEntryValue::create($entryValue);
                        }
                    }
                }
            });

            // Create reminder if requested
            $this->createReminderFromRequest($request, $person, $person->id, "ترقية: {$person->name}", "تذكير بخصوص ترقية الفرد {$person->name} إلى {$newRank->title}");

            DB::commit();
            return response()->json([
                'success' => true,
                'message' => "تمت ترقية {$person->name} من {$oldRankTitle} إلى {$newRank->title} بنجاح",
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تنفيذ الترقية: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function postpone(Request $request)
    {
        $request->validate([
            'personnel_id'   => 'required|exists:personnel,id',
            'next_rank_id'   => 'required|exists:ranks,id',
            'postpone_reason'=> 'required|string|max:500',
            'postpone_until' => 'required|date',
            'decision_number'=> 'nullable|string|max:255',
            'notes'          => 'nullable|string|max:1000',
        ]);

        DB::beginTransaction();
        try {
            $person  = Personnel::with(['rank', 'subDepartment', 'department'])->findOrFail($request->personnel_id);
            $newRank = Rank::findOrFail($request->next_rank_id);

            $ledger = LedgerDefinition::find('postponed-promotions-ledger');
            if (!$ledger) {
                return response()->json(['success' => false, 'message' => 'دفتر المؤجلين غير موجود. يرجى تشغيل سكريبت إنشاء الدفتر أولاً.'], 422);
            }

            $lastSerial = LedgerEntry::where('ledger_id', $ledger->id)->max('serial_number') ?? 0;
            $entry = LedgerEntry::create([
                'ledger_id'     => $ledger->id,
                'person_id'     => $person->id,
                'serial_number' => $lastSerial + 1,
                'notes'         => $request->notes,
            ]);

            $fields = LedgerField::where('ledger_id', $ledger->id)->get()->keyBy('key');

            // Map correct field keys to match the actual ledger field definitions
            $values = [
                'fullName'                  => $person->name,
                'rank'                      => $person->rank?->title ?? '',
                'policeNumber'              => (string)($person->police_number ?? ''),
                'birthDate'                 => $person->birth_date?->format('Y-m-d'),
                'appointmentDate'           => $person->hire_date?->format('Y-m-d'),
                'workUnit'                  => $person->subDepartment?->name ?? $person->department?->name ?? '',
                'currentRankPromotionDate'  => $person->last_promotion_date?->format('Y-m-d'),
                'nextRankPromotionDate'     => Carbon::parse($request->postpone_until)->format('Y-m-d'),
                'postponementReason'        => $request->postpone_reason,
            ];

            foreach ($values as $key => $val) {
                if (isset($fields[$key])) {
                    $field = $fields[$key];
                    $entryValue = ['entry_id' => $entry->id, 'field_id' => $field->id];

                    if ($field->type === 'date') {
                        $entryValue['value_date'] = $val ?: null;
                    } elseif ($field->type === 'number') {
                        $entryValue['value_number'] = $val ?: null;
                    } else {
                        $entryValue['value_string'] = $val ?? '';
                    }

                    LedgerEntryValue::create($entryValue);
                }
            }

            // Also try both possible key names for hire date (DB might have either)
            $hireDateAlt = 'hireDate';
            if (!isset($fields['appointmentDate']) && isset($fields[$hireDateAlt])) {
                $field = $fields[$hireDateAlt];
                LedgerEntryValue::create([
                    'entry_id'   => $entry->id,
                    'field_id'   => $field->id,
                    'value_date' => $person->hire_date?->format('Y-m-d'),
                ]);
            }

            DB::commit();
            return response()->json([
                'success' => true,
                'message' => "تم تأجيل ترقية {$person->name} حتى " . Carbon::parse($request->postpone_until)->format('d/m/Y') . " بنجاح",
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تسجيل التأجيل: ' . $e->getMessage(),
            ], 500);
        }
    }
}

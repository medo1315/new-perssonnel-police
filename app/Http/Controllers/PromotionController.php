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
        $ledger = \App\Models\LedgerDefinition::with([
            'fields' => function ($q) {
                $q->orderBy('sort_order');
            }
        ])->find('promotions-ledger');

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

        // Build candidates: June 1 and December 1 of this year and next
        $candidates = [
            Carbon::create($year, 6, 1, 23, 59, 59),
            Carbon::create($year, 12, 1, 23, 59, 59),
            Carbon::create($year + 1, 6, 1, 23, 59, 59),
            Carbon::create($year + 1, 12, 1, 23, 59, 59),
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
            $nearest = Carbon::create($year + 1, 6, 1, 23, 59, 59);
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

        // Always use current year only — we show this year's candidates only
        $day = 1;
        return Carbon::create($year, $month, $day, 23, 59, 59);
    }

    public function getEligible(Request $request)
    {
        // 0. Determine nearest cutoff (June 2 or December 2) or requested month
        $nearest = $this->getNearestCutoff();
        $nearestCutoffDate = $nearest['date'];
        $nearestCutoffMonth = $nearest['month'];

        $month = (int) $request->input('month');
        if ($month === 6 || $month === 12) {
            $promotionMonth = $month;
        } else {
            $promotionMonth = $nearestCutoffMonth;
        }

        $now = Carbon::now();
        $year = $now->year;
        // Always target current year — show candidates for this year regardless of whether the date passed
        $cutoffDate = $this->getCutoffForMonth($promotionMonth);
        $maxCutoffDate = $cutoffDate;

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

        // ── Get postponement date field for ledger queries ──
        $postponedLedgerId = 'postponed-promotions-ledger';
        $postponeUntilField = LedgerField::where('ledger_id', $postponedLedgerId)
            ->where('key', 'nextRankPromotionDate')
            ->first();

        // ─────────────────────────────────────────────────────────────────────
        // PERFORMANCE FIX: Use pre-aggregated LEFT JOINs instead of correlated
        // subqueries. Old approach ran 1 subquery PER personnel row (N×2 total).
        // New approach: 2 aggregated subqueries run ONCE and are joined in.
        // ─────────────────────────────────────────────────────────────────────

        // 3. Build the query
        $query = Personnel::query()
            ->join('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->join('rank_categories', 'ranks.rank_category_id', '=', 'rank_categories.id')
            ->doesntHaveExternalTransfers()
            ->whereNotNull('rank_categories.promotion_interval_years');

        if ($defaultDeptId) {
            $query->where('personnel.department_id', $defaultDeptId);
        }

        // LEFT JOIN: latest promotion date (runs once, not per-row)
        if ($promotionDateField) {
            $query->leftJoin(DB::raw("
                (SELECT le.person_id, MAX(lev.value_date) as ledger_promotion_date
                 FROM ledger_entry_values lev
                 INNER JOIN ledger_entries le ON lev.entry_id = le.id
                 WHERE le.ledger_id = '{$promotionsLedgerId}'
                 AND lev.field_id = '{$promotionDateField->id}'
                 GROUP BY le.person_id) as lpd
            "), 'lpd.person_id', '=', 'personnel.id');
        }

        // LEFT JOIN: latest postpone date (runs once, not per-row)
        if ($postponeUntilField) {
            $query->leftJoin(DB::raw("
                (SELECT le.person_id, MAX(lev.value_date) as latest_postpone_date
                 FROM ledger_entry_values lev
                 INNER JOIN ledger_entries le ON lev.entry_id = le.id
                 WHERE le.ledger_id = '{$postponedLedgerId}'
                 AND lev.field_id = '{$postponeUntilField->id}'
                 GROUP BY le.person_id) as ppd
            "), 'ppd.person_id', '=', 'personnel.id');
        }

        // Reusable SQL fragments referencing JOIN columns (no correlated subqueries)
        $ledgerDateCol = $promotionDateField ? 'lpd.ledger_promotion_date' : 'NULL';
        $postponeCol = $postponeUntilField ? 'ppd.latest_postpone_date' : 'NULL';
        $effectiveDateSql = "COALESCE({$ledgerDateCol}, personnel.last_promotion_date, CASE WHEN personnel.rank_id = 32 THEN personnel.hire_date ELSE NULL END)";
        $intervalSql = "COALESCE(ranks.promotion_interval_years, rank_categories.promotion_interval_years)";
        $defaultDueDateSql = "DATE_ADD({$effectiveDateSql}, INTERVAL {$intervalSql} YEAR)";
        $dueDateSql = "COALESCE({$postponeCol}, {$defaultDueDateSql})";
        $postponeDateSql = $postponeCol; // kept for orderColumn compat

        // Filter: has effective date AND due date is eligible
        // السنوات السابقة: يظهر الكل (متأخرين بغض النظر عن الشهر)
        // السنة الحالية: يظهر بس اللي في نفس النص (تاب يونيو = شهر 1-6، تاب ديسمبر = شهر 7-12)
        $query->whereRaw("{$effectiveDateSql} IS NOT NULL");
        if ($promotionMonth === 6) {
            $query->whereRaw("YEAR({$dueDateSql}) <= ? AND MONTH({$dueDateSql}) BETWEEN 1 AND 6", [$year]);
            // استثناء الأفراد الذين رُقِّيوا بالفعل في هذا الدور (نفس السنة، شهر 1-6)
            if ($promotionDateField) {
                $query->whereRaw(
                    "NOT (lpd.ledger_promotion_date IS NOT NULL AND YEAR(lpd.ledger_promotion_date) = ? AND MONTH(lpd.ledger_promotion_date) BETWEEN 1 AND 6)",
                    [$year]
                );
            }
        } else {
            $query->whereRaw("YEAR({$dueDateSql}) <= ? AND MONTH({$dueDateSql}) BETWEEN 7 AND 12", [$year]);
            // استثناء الأفراد الذين رُقِّيوا بالفعل في هذا الدور (نفس السنة، شهر 7-12)
            if ($promotionDateField) {
                $query->whereRaw(
                    "NOT (lpd.ledger_promotion_date IS NOT NULL AND YEAR(lpd.ledger_promotion_date) = ? AND MONTH(lpd.ledger_promotion_date) BETWEEN 7 AND 12)",
                    [$year]
                );
            }
        }

        $query->whereExists(function ($q) {
            $q->select(DB::raw(1))
                ->from('ranks as r2')
                ->whereColumn('r2.rank_category_id', 'ranks.rank_category_id')
                ->whereColumn('r2.order', '>', 'ranks.order');
        });

        $selectCols = [
            'personnel.*',
            'ranks.title as rank_title',
            'ranks.order as rank_order',
            DB::raw("COALESCE(ranks.promotion_interval_years, rank_categories.promotion_interval_years) as cat_interval"),
        ];
        if ($promotionDateField)
            $selectCols[] = DB::raw('lpd.ledger_promotion_date');
        if ($postponeUntilField)
            $selectCols[] = DB::raw('ppd.latest_postpone_date');
        $query->select($selectCols)->with(['subDepartment.parent', 'department']);

        $rankOrderSql = "CASE 
            WHEN ranks.title LIKE '%امين ممتاز اول%' THEN 1
            WHEN ranks.title LIKE '%امين ممتاز ثان%' OR ranks.title LIKE '%امين ممتاز ثاني%' THEN 2
            WHEN ranks.title LIKE '%امين ممتاز%' THEN 3
            WHEN ranks.title LIKE '%امين شرطة اول%' THEN 4
            WHEN ranks.title LIKE '%امين شرطة ثان%' OR ranks.title LIKE '%امين شرطة ثاني%' OR ranks.title LIKE '%امين شرطة تاني%' THEN 5
            WHEN ranks.title LIKE '%امين شرطة ثالث%' OR ranks.title LIKE '%امين شرطة تالت%' THEN 6
            WHEN ranks.title LIKE '%مساعد شرطة اول%' OR ranks.title LIKE '%مساعد اول%' THEN 7
            WHEN ranks.title LIKE '%مساعد شرطة ثان%' OR ranks.title LIKE '%مساعد ثان%' THEN 8
            WHEN ranks.title LIKE '%مساعد شرطة ثالث%' OR ranks.title LIKE '%مساعد ثالث%' THEN 9
            WHEN ranks.title LIKE '%معاون امن ثالث%' THEN 10
            WHEN ranks.title LIKE '%رقيب اول%' THEN 11
            WHEN ranks.title LIKE '%رقيب%' THEN 12
            WHEN ranks.title LIKE '%عريف%' THEN 13
            WHEN ranks.title LIKE '%جندي اول%' THEN 14
            WHEN ranks.title LIKE '%جندي%' THEN 15
            ELSE 99
        END";
        if ($request->input('sort_by_rank') === '1' || !$request->has('draw')) {
            $query->orderBy(DB::raw($rankOrderSql), 'ASC')->orderBy('personnel.name', 'ASC');
        }

        // 4. Handle search
        $searchTerm = $request->input('q') ?? $request->input('search.value');
        if (is_array($searchTerm)) {
            $searchTerm = $searchTerm['value'] ?? null;
        }

        if (!empty($searchTerm)) {
            $query->where(function ($q) use ($searchTerm) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'personnel.name', $searchTerm);
                $q->orWhere('personnel.police_number', 'LIKE', "%{$searchTerm}%")
                    ->orWhere('personnel.id', $searchTerm);

                $rankPattern = \App\Helpers\ArabicHelper::getRegexPattern($searchTerm);
                $q->orWhereRaw("ranks.title REGEXP ?", [$rankPattern]);
            });
        }

        // Helper: resolve effective start date from a personnel row (avoids repeating 6× inline)
        $resolveStart = fn($p) => isset($p->ledger_promotion_date) && $p->ledger_promotion_date
            ? Carbon::parse($p->ledger_promotion_date)
            : ($p->last_promotion_date
                ? Carbon::parse($p->last_promotion_date)
                : ($p->rank_id == 32 && $p->hire_date ? Carbon::parse($p->hire_date) : null));

        // 5. Use DataTables
        if ($request->has('draw')) {
            return DataTables::of($query)
                ->addIndexColumn()
                ->addColumn('current_rank', fn($p) => ['title' => $p->rank_title])
                ->addColumn('next_rank', function ($p) use ($nextRankMap) {
                    $next = $nextRankMap[$p->rank_id] ?? null;
                    return $next ? ['title' => $next->title, 'id' => $next->id] : null;
                })
                ->addColumn('years_service', function ($p) use ($cutoffDate, $resolveStart) {
                    $start = $resolveStart($p);
                    return $start ? $start->diff($cutoffDate)->y : 0;
                })
                ->addColumn('months_service', function ($p) use ($cutoffDate, $resolveStart) {
                    $start = $resolveStart($p);
                    return $start ? $start->diff($cutoffDate)->m : 0;
                })
                ->addColumn('days_service', function ($p) use ($cutoffDate, $resolveStart) {
                    $start = $resolveStart($p);
                    return $start ? $start->diff($cutoffDate)->d : 0;
                })
                ->addColumn('due_date', function ($p) use ($resolveStart) {
                    if (!empty($p->latest_postpone_date))
                        return Carbon::parse($p->latest_postpone_date)->format('d-m-Y');
                    $start = $resolveStart($p);
                    return $start ? $start->copy()->addYears((int) $p->cat_interval)->format('d-m-Y') : '-';
                })
                ->addColumn('hire_date_formatted', fn($p) => $p->hire_date ? Carbon::parse($p->hire_date)->format('d-m-Y') : '-')
                ->addColumn('actual_years', function ($p) use ($resolveStart) {
                    $s = $resolveStart($p);
                    return $s ? $s->diff(Carbon::now())->y : 0; })
                ->addColumn('actual_months', function ($p) use ($resolveStart) {
                    $s = $resolveStart($p);
                    return $s ? $s->diff(Carbon::now())->m : 0; })
                ->addColumn('actual_days', function ($p) use ($resolveStart) {
                    $s = $resolveStart($p);
                    return $s ? $s->diff(Carbon::now())->d : 0; })
                ->filter(function ($q) {}, true)
                ->orderColumn('current_rank.title', function ($q, $order) use ($rankOrderSql) {
                    $q->orderBy(DB::raw($rankOrderSql), $order)->orderBy('personnel.name', 'asc');
                })
                ->orderColumn('next_rank.title', function ($q, $order) use ($rankOrderSql) {
                    $q->orderBy(DB::raw($rankOrderSql), $order)->orderBy('personnel.name', 'asc');
                })
                ->orderColumn('years_service', function ($q, $order) use ($effectiveDateSql) {
                    $q->orderBy(DB::raw($effectiveDateSql), $order === 'asc' ? 'desc' : 'asc');
                })
                ->orderColumn('due_date', function ($q, $order) use ($dueDateSql) {
                    $q->orderBy(DB::raw($dueDateSql), $order);
                })
                ->orderColumn('name', 'personnel.name $1')
                ->orderColumn('police_number', 'personnel.police_number $1')
                ->with(['promotion_month' => $promotionMonth])
                ->make(true);
        }

        // Fallback: only return IDs (used for badge count only — no need for full data)
        $ids = $query->select('personnel.id')->pluck('id');
        return response()->json(['data' => $ids->map(fn($id) => ['id' => $id])->values(), 'promotion_month' => $promotionMonth]);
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
            $person = Personnel::with(['rank', 'subDepartment', 'department'])->findOrFail($request->personnel_id);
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
                $oldPromotionDate = $person->last_promotion_date;
                $oldPromotionDateStr = $oldPromotionDate ? ($oldPromotionDate instanceof \DateTimeInterface ? $oldPromotionDate->format('Y-m-d') : \Carbon\Carbon::parse((string) $oldPromotionDate)->format('Y-m-d')) : null;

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
                        'workUnit' => $person->subDepartment?->name ?? $person->department?->name ?? '',
                        'promotion_date' => $promotionDate->format('Y-m-d'),
                        'ministerialDecisionNumber' => $decisionNumber,
                        'new_rank' => $newRank->id,
                        'old_promotion_date' => $oldPromotionDateStr,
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
            'personnel_id' => 'required|exists:personnel,id',
            'next_rank_id' => 'required|exists:ranks,id',
            'postpone_reason' => 'nullable|string|max:500',
            'postpone_until' => 'required|date',
            'decision_number' => 'nullable|string|max:255',
            'notes' => 'nullable|string|max:1000',
        ]);

        DB::beginTransaction();
        try {
            $person = Personnel::with(['rank', 'subDepartment', 'department'])->findOrFail($request->personnel_id);
            $newRank = Rank::findOrFail($request->next_rank_id);

            $ledger = LedgerDefinition::find('postponed-promotions-ledger');
            if (!$ledger) {
                return response()->json(['success' => false, 'message' => 'دفتر المؤجلين غير موجود. يرجى تشغيل سكريبت إنشاء الدفتر أولاً.'], 422);
            }

            $lastSerial = LedgerEntry::where('ledger_id', $ledger->id)->max('serial_number') ?? 0;
            $entry = LedgerEntry::create([
                'ledger_id' => $ledger->id,
                'person_id' => $person->id,
                'serial_number' => $lastSerial + 1,
                'notes' => $request->notes,
            ]);

            $fields = LedgerField::where('ledger_id', $ledger->id)->get()->keyBy('key');

            // Map correct field keys to match the actual ledger field definitions
            $values = [
                'fullName' => $person->name,
                'rank' => $person->rank?->title ?? '',
                'policeNumber' => (string) ($person->police_number ?? ''),
                'birthDate' => $person->birth_date ? Carbon::parse($person->birth_date)->format('Y-m-d') : null,
                'appointmentDate' => $person->hire_date ? Carbon::parse($person->hire_date)->format('Y-m-d') : null,
                'workUnit' => $person->subDepartment?->name ?? $person->department?->name ?? '',
                'currentRankPromotionDate' => $person->last_promotion_date ? Carbon::parse($person->last_promotion_date)->format('Y-m-d') : null,
                'nextRankPromotionDate' => Carbon::parse($request->postpone_until)->format('Y-m-d'),
                'postponementReason' => $request->postpone_reason,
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
                    'entry_id' => $entry->id,
                    'field_id' => $field->id,
                    'value_date' => $person->hire_date ? Carbon::parse($person->hire_date)->format('Y-m-d') : null,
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

    public function bulkPostpone(Request $request)
    {
        $request->validate([
            'personnel_ids' => 'required|array',
            'personnel_ids.*' => 'exists:personnel,id',
            'postpone_reason' => 'nullable|string|max:500',
            'postpone_until' => 'required|date',
            'notes' => 'nullable|string|max:1000',
        ]);

        $ledger = LedgerDefinition::find('postponed-promotions-ledger');
        if (!$ledger) {
            return response()->json(['success' => false, 'message' => 'دفتر المؤجلين غير موجود. يرجى تشغيل سكريبت إنشاء الدفتر أولاً.'], 422);
        }

        $allRanks = Rank::orderBy('rank_category_id')->orderBy('order')->get()->groupBy('rank_category_id');
        $nextRankMap = [];
        foreach ($allRanks as $catId => $ranks) {
            for ($i = 0; $i < count($ranks) - 1; $i++) {
                $nextRankMap[$ranks[$i]->id] = $ranks[$i + 1];
            }
        }

        $fields = LedgerField::where('ledger_id', $ledger->id)->get()->keyBy('key');
        $people = Personnel::with(['rank', 'subDepartment', 'department'])->whereIn('id', $request->personnel_ids)->get();

        DB::beginTransaction();
        try {
            $postponedCount = 0;
            $postponeUntil = Carbon::parse($request->postpone_until)->format('Y-m-d');
            $postponeReason = $request->postpone_reason;
            $notes = $request->notes;

            foreach ($people as $person) {
                $newRank = $nextRankMap[$person->rank_id] ?? null;
                if (!$newRank) {
                    continue;
                }

                $lastSerial = LedgerEntry::where('ledger_id', $ledger->id)->max('serial_number') ?? 0;
                $entry = LedgerEntry::create([
                    'ledger_id' => $ledger->id,
                    'person_id' => $person->id,
                    'serial_number' => $lastSerial + 1,
                    'notes' => $notes,
                ]);

                $values = [
                    'fullName' => $person->name,
                    'rank' => $person->rank?->title ?? '',
                    'policeNumber' => (string) ($person->police_number ?? ''),
                    'birthDate' => $person->birth_date ? Carbon::parse($person->birth_date)->format('Y-m-d') : null,
                    'appointmentDate' => $person->hire_date ? Carbon::parse($person->hire_date)->format('Y-m-d') : null,
                    'workUnit' => $person->subDepartment?->name ?? $person->department?->name ?? '',
                    'currentRankPromotionDate' => $person->last_promotion_date ? Carbon::parse($person->last_promotion_date)->format('Y-m-d') : null,
                    'nextRankPromotionDate' => $postponeUntil,
                    'postponementReason' => $postponeReason,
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
                        'entry_id' => $entry->id,
                        'field_id' => $field->id,
                        'value_date' => $person->hire_date ? Carbon::parse($person->hire_date)->format('Y-m-d') : null,
                    ]);
                }

                $postponedCount++;
            }

            DB::commit();
            return response()->json([
                'success' => true,
                'message' => "تم تأجيل ترقية عدد {$postponedCount} أفراد بنجاح حتى " . Carbon::parse($request->postpone_until)->format('d/m/Y'),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تسجيل التأجيل الجماعي: ' . $e->getMessage(),
            ], 500);
        }
    }


    public function bulkPromote(Request $request)
    {
        $request->validate([
            'personnel_ids' => 'required|array',
            'personnel_ids.*' => 'exists:personnel,id',
            'decision_number' => 'nullable|string|max:255',
        ]);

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

        $allRanks = Rank::orderBy('rank_category_id')->orderBy('order')->get()->groupBy('rank_category_id');
        $nextRankMap = [];
        foreach ($allRanks as $catId => $ranks) {
            for ($i = 0; $i < count($ranks) - 1; $i++) {
                $nextRankMap[$ranks[$i]->id] = $ranks[$i + 1];
            }
        }

        $promotionsLedgerId = 'promotions-ledger';
        $ledger = LedgerDefinition::find($promotionsLedgerId);
        $fields = $ledger ? LedgerField::where('ledger_id', $ledger->id)->get()->keyBy('key') : collect();

        $people = Personnel::with(['rank', 'subDepartment', 'department'])->whereIn('id', $request->personnel_ids)->get();

        DB::beginTransaction();
        try {
            $promotedCount = 0;
            $decisionNumber = $request->decision_number ?? '';

            foreach ($people as $person) {
                $currentRank = $person->rank;
                $newRank = $nextRankMap[$person->rank_id] ?? null;
                if (!$newRank) {
                    continue;
                }

                $oldPromotionDate = $person->last_promotion_date;
                $oldPromotionDateStr = $oldPromotionDate ? ($oldPromotionDate instanceof \DateTimeInterface ? $oldPromotionDate->format('Y-m-d') : \Carbon\Carbon::parse((string) $oldPromotionDate)->format('Y-m-d')) : null;

                $person->update([
                    'rank_id' => $newRank->id,
                    'last_promotion_date' => $promotionDate,
                ]);

                if ($ledger) {
                    $lastSerial = LedgerEntry::where('ledger_id', $ledger->id)->max('serial_number') ?? 0;
                    $entry = LedgerEntry::create([
                        'ledger_id' => $ledger->id,
                        'person_id' => $person->id,
                        'serial_number' => $lastSerial + 1,
                    ]);

                    $values = [
                        'fullName' => $person->name,
                        'current_rank' => $currentRank->title,
                        'workUnit' => $person->subDepartment?->name ?? $person->department?->name ?? '',
                        'promotion_date' => $promotionDate->format('Y-m-d'),
                        'ministerialDecisionNumber' => $decisionNumber,
                        'new_rank' => $newRank->id,
                        'old_promotion_date' => $oldPromotionDateStr,
                        'notes' => 'ترقية تلقائية دفعة واحدة من خلال نظام الترقيات الذكي',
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
                $promotedCount++;
            }

            DB::commit();
            return response()->json([
                'success' => true,
                'message' => "تمت ترقية عدد {$promotedCount} أفراد بنجاح",
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تنفيذ الترقية الجماعية: ' . $e->getMessage(),
            ], 500);
        }
    }
}

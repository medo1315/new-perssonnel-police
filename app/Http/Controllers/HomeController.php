<?php

namespace App\Http\Controllers;

use App\Support\DashboardTestPermissions;
use Inertia\Inertia;
use App\Models\Personnel;
use App\Models\DailyStatistic;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use App\Models\Rest;
use App\Models\Absence;
use App\Models\Hospital;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Yajra\DataTables\Facades\DataTables;
use App\Models\LedgerDefinition;
use App\Models\Department;
use App\Models\SubDepartment;
use App\Models\Rank;
use App\Models\Governate;
class HomeController extends Controller
{
    public function home(Request $request, \App\Services\NotificationService $notificationService)
    {
        // تشغيل فحص التنبيهات الشامل تلقائياً عند دخول لوحة التحكم إذا لم يتم الفحص منذ 6 ساعات
        if (!\Illuminate\Support\Facades\Cache::has('last_system_check')) {
            $notificationService->checkPersonnelLicenseExpiry();
            $notificationService->checkMissionsExpiry();
            $notificationService->checkVacationsExpiry();
            $notificationService->checkEvaluationsDue();
            $notificationService->checkWeaponsBanMedicalLiftDate();
            \Illuminate\Support\Facades\Cache::put('last_system_check', true, now()->addHours(6));
        }

        $props = $this->getDashboardProps();
        $now = now();

        $mapReminder = function ($r) {
            $meta = [];

            // Add meta data for routing
            // Use str_contains to be safe with namespaces
            $isLedgerEntry = $r->related_model_type && (
                str_contains($r->related_model_type, 'LedgerEntry') ||
                $r->related_model_type === 'App\Models\LedgerEntry'
            );

            if ($isLedgerEntry && $r->related_model_id) {
                $entry = LedgerEntry::find($r->related_model_id);
                if ($entry) {
                    $meta['ledger_id'] = $entry->ledger_id;
                    $meta['person_id'] = $entry->person_id;
                    $meta['entry_id'] = $entry->id;
                }
            }

            return [
                'id' => $r->id,
                'title' => $r->title,
                'description' => $r->description,
                'date' => $r->remind_at->format('d-m-Y h:i A'),
                'is_active' => (bool) $r->is_active,
                'related_model_type' => $r->related_model_type,
                'related_model_id' => $r->related_model_id,
                'meta' => $meta,
                'person' => $r->person ? [
                    'id' => $r->person->id,
                    'name' => $r->person->name,
                    'rank' => $r->person->rank ? $r->person->rank->title : ''
                ] : null
            ];
        };

        // All reminders for the user, grouped by status
        // Upcoming reminders (remind_at in the future)
        $props['reminders'] = \App\Models\Reminder::where('user_id', auth()->id())
            ->where('remind_at', '>', $now)
            ->with('person.rank')
            ->orderBy('remind_at', 'asc')
            ->take(10)
            ->get()
            ->map($mapReminder);

        // Due or Finished reminders (remind_at in the past)
        $props['due_reminders'] = \App\Models\Reminder::where('user_id', auth()->id())
            ->where('remind_at', '<=', $now)
            ->with('person.rank')
            ->orderBy('remind_at', 'desc')
            ->take(10)
            ->get()
            ->map($mapReminder);

        return Inertia::render('dashboard/Dashboard', $props);
    }

    public function homeTest()
    {
        abort_unless(DashboardTestPermissions::userCanAccessDashboardHub(auth()->user()), 403);

        return Inertia::render('dashboard/DashboardTest', $this->getDashboardProps());
    }

    private function getDashboardProps()
    {
        // Get default department
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        // Base personnel query scoped to default department
        $personnelQuery = $this->activePersonnelQuery($defaultDeptId);

        $personnel_total = (clone $personnelQuery)->count();
        $drivers_total = (clone $personnelQuery)->where(function ($q) {
            $q->where('is_driver', true)
                ->orWhereNotNull('license_expiry_date');
        })->count();

        // Calculate comprehensive statistics first to use prioritized counts
        $today = now()->format('Y-m-d');
        $statistics = $this->calculateStatistics($today, $defaultDeptId);

        // Count today's leaves by prioritized statistics
        $leaveLedgers = $this->leaveLedgerConfigs();

        $todayLeaves = [];
        $totalLeavesCount = 0;

        foreach ($leaveLedgers as $ledgerId => $ledgerConfig) {
            $statKey = $ledgerConfig['statistics_key'] ?? null;
            $count = ($statKey && isset($statistics[$statKey])) ? $statistics[$statKey] : 0;

            $todayLeaves[] = [
                'ledger_id' => $ledgerId,
                'name' => $ledgerConfig['name'],
                'count' => (int) $count,
            ];

            $totalLeavesCount += (int) $count;
        }

        // Match only personnel with 20+ years of service by 30-6
        $targetDate = \Illuminate\Support\Carbon::createFromDate(now()->year, 6, 30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'evaluations-ledger';

        // 1. Get all personnel with 20+ years service by 30-6 (The Pool)
        $vetsPoolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');
        $vetsPool = $vetsPoolQuery->pluck('id');

        // 2. Get the decision and decision date fields
        $decisionField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decision')
            ->first();
        $decisionDateField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decisionDate')
            ->first();

        // 3. Filter the Pool
        $eligiblePersonnelIds = collect([]);

        // Split pool into those with history and those without
        foreach ($vetsPool as $personId) {
            $latestEntry = LedgerEntry::where('ledger_id', $evaluationLedgerId)
                ->where('person_id', $personId)
                ->orderBy('id', 'desc')
                ->first();

            if (!$latestEntry) {
                // Case A: Never evaluated but reached 20 years
                $eligiblePersonnelIds->push($personId);
            } else {
                $decisionVal = null;
                if ($decisionField) {
                    $decisionValObj = LedgerEntryValue::where('entry_id', $latestEntry->id)
                        ->where('field_id', $decisionField->id)
                        ->first();
                    if ($decisionValObj) {
                        $decisionVal = trim($decisionValObj->value_string);
                    }
                }

                // If they are terminated ("إنهاء" or "انهاء"), they are NOT eligible (exclude them from list)
                if ($decisionVal === 'إنهاء' || $decisionVal === 'انهاء') {
                    continue;
                }

                $decisionDateVal = null;
                if ($decisionDateField) {
                    $decisionDateValObj = LedgerEntryValue::where('entry_id', $latestEntry->id)
                        ->where('field_id', $decisionDateField->id)
                        ->first();
                    if ($decisionDateValObj) {
                        $decisionDateVal = $decisionDateValObj->value_date ?? $decisionDateValObj->value_string;
                    }
                }

                if ($decisionDateVal) {
                    $decisionYear = \Illuminate\Support\Carbon::parse($decisionDateVal)->year;
                    $currentYear = now()->year;
                    if ($decisionYear < $currentYear) {
                        $eligiblePersonnelIds->push($personId);
                    }
                } else {
                    $eligiblePersonnelIds->push($personId);
                }
            }
        }

        // Get detailed information for eligible personnel
        $evaluationDuePersonnel = Personnel::whereIn('id', $eligiblePersonnelIds)
            ->with(['rank', 'department'])
            ->whereNotNull('hire_date');
        if ($defaultDeptId) {
            $evaluationDuePersonnel->where('department_id', $defaultDeptId);
        }
        $evaluationDuePersonnel = $evaluationDuePersonnel->get()
            ->map(function ($person) {
                return [
                    'id' => $person->id,
                    'name' => $person->name,
                    'rank' => $person->rank ? $person->rank->name : 'غير محدد',
                    'department' => $person->department ? $person->department->name : 'غير محدد',
                    'hire_date' => $person->hire_date ? $person->hire_date->format('Y-m-d') : null,
                    'years_of_service' => $person->hire_date ? $person->hire_date->diffInYears(now()) : 0,
                ];
            })
            ->sortByDesc('years_of_service')
            ->values();

        // Get sub-department stats for default department
        $subDepartmentStats = [];
        if ($defaultDept) {
            $allSubDepts = SubDepartment::where('department_id', $defaultDeptId)
                ->withCount([
                    'personnels' => function ($q) {
                        $q->doesntHaveExternalTransfers();
                    }
                ])
                ->get();

            // Helper to get recursive IDs from the collection (much faster than DB calls)
            $getRecursiveIds = function ($parentId, $collection) use (&$getRecursiveIds) {
                $ids = [];
                $children = $collection->where('parent_id', $parentId);
                foreach ($children as $child) {
                    $ids[] = $child->id;
                    $ids = array_merge($ids, $getRecursiveIds($child->id, $collection));
                }
                return $ids;
            };

            $subDepartmentStats = $allSubDepts->whereNull('parent_id')->map(function ($sub) use ($allSubDepts, $getRecursiveIds) {
                // Get all descendant IDs from the collection
                $descendantIds = $getRecursiveIds($sub->id, $allSubDepts);
                $allIds = array_merge([$sub->id], $descendantIds);

                // Sum personnels_count for all these IDs
                $totalCount = $allSubDepts->whereIn('id', $allIds)->sum('personnels_count');

                return [
                    'id' => $sub->id,
                    'name' => $sub->name,
                    'personnels_count' => (int) $totalCount,
                    'breakdown' => $allSubDepts->where('parent_id', $sub->id)->map(function ($child) use ($allSubDepts, $getRecursiveIds) {
                        $childDescendants = $getRecursiveIds($child->id, $allSubDepts);
                        $childAllIds = array_merge([$child->id], $childDescendants);
                        $childTotalCount = $allSubDepts->whereIn('id', $childAllIds)->sum('personnels_count');

                        return [
                            'name' => $child->name,
                            'count' => (int) $childTotalCount,
                        ];
                    })->values()->all(),
                ];
            })->values();
        }

        $ledgerCountsQuery = LedgerEntry::select('ledger_id', DB::raw('count(id) as total'))
            ->where('is_archived', 0);

        $activePersonIds = $this->activePersonnelIdsQuery($defaultDeptId);

        $ledgerCountsQuery->whereIn('person_id', $activePersonIds);
        $ledgersCounts = $ledgerCountsQuery->groupBy('ledger_id')->pluck('total', 'ledger_id')->toArray();

        // Fix for banned ledger counts: these personnel are excluded from activePersonnelIds,
        // so we count them separately without the doesntHaveExternalTransfers() filter
        foreach (Personnel::BANNED_LEDGER_IDS as $bannedLedgerId) {
            $bannedCount = LedgerEntry::where('ledger_id', $bannedLedgerId)
                ->where('is_archived', 0)
                ->whereHas('person', function ($q) use ($defaultDeptId) {
                    if ($defaultDeptId) {
                        $q->where('department_id', $defaultDeptId);
                    }
                })
                ->count();

            $ledgersCounts[$bannedLedgerId] = $bannedCount;
        }

        return [
            'personnel_total' => $personnel_total,
            'drivers_total' => $drivers_total,
            'today_leaves_count' => $totalLeavesCount,
            'today_leaves_by_type' => $todayLeaves,
            'evaluation_due_count' => $eligiblePersonnelIds->count(),
            'evaluation_due_personnel' => $evaluationDuePersonnel,
            'statistics' => $statistics,
            'default_department' => $defaultDept ? ['id' => $defaultDept->id, 'name' => $defaultDept->name] : null,
            'sub_department_stats' => $subDepartmentStats,
            'ledgers_counts' => $ledgersCounts,
        ];
    }

    private function activePersonnelQuery($departmentId = null)
    {
        $query = Personnel::query()->doesntHaveExternalTransfers();

        if ($departmentId) {
            $query->where('department_id', $departmentId);
        }

        return $query;
    }

    private function activePersonnelIdsQuery($departmentId = null)
    {
        return $this->activePersonnelQuery($departmentId)->select('id');
    }

    private function leaveLedgerConfigs(): array
    {
        return [
            'annual-leave-ledger' => [
                'name' => 'دفتر الأجازات الدورية',
                'from' => ['fromDate'],
                'to' => ['toDate'],
                'statistics_key' => 'annual_leave',
            ],
            'emergency-leave-ledger' => [
                'name' => 'دفتر الأجازات الطارئة',
                'from' => ['fromDate'],
                'to' => ['toDate'],
                'statistics_key' => 'emergency_leave',
            ],
            'sick-leave-ledger' => [
                'name' => 'دفتر الأجازات المرضية',
                'from' => ['fromDate'],
                'to' => ['toDate'],
                'statistics_key' => 'sick_leave',
            ],
            'special-leave-ledger' => [
                'name' => 'دفتر الأجازات الخاصة',
                'from' => ['durationFrom'],
                'to' => ['durationTo'],
                'statistics_key' => 'special_leave',
            ],
            // 'hajj-umrah-ledger' => [
            //     'name' => 'دفتر الحج والعمرة',
            //     'from' => ['departureDate'],
            //     'to' => ['returnDate'],
            //     'statistics_key' => 'hajj_leave',
            // ],
        ];
    }

    private function countActiveLeaveEntries(string $ledgerId, array $fromKeys, array $toKeys, string $today, $departmentId = null, array $typeFilter = null): int
    {
        $fromDateFieldIds = LedgerField::where('ledger_id', $ledgerId)
            ->whereIn('key', $fromKeys)
            ->pluck('id');

        $toDateFieldIds = LedgerField::where('ledger_id', $ledgerId)
            ->whereIn('key', $toKeys)
            ->pluck('id');

        if ($fromDateFieldIds->isEmpty() || $toDateFieldIds->isEmpty()) {
            return 0;
        }

        $query = LedgerEntry::where('ledger_id', $ledgerId)
            ->where('is_archived', false)
            ->whereHas('person', function ($q) use ($departmentId) {
                if ($departmentId) {
                    $q->where('personnel.department_id', $departmentId);
                }
                $q->doesntHaveExternalTransfers();
            })
            ->whereHas('values', function ($q) use ($fromDateFieldIds, $today) {
                $q->whereIn('field_id', $fromDateFieldIds)
                    ->whereNotNull('value_date')
                    ->where('value_date', '<=', $today);
            })
            ->where(function ($query) use ($toDateFieldIds, $today) {
                $query->whereHas('values', function ($q) use ($toDateFieldIds, $today) {
                    $q->whereIn('field_id', $toDateFieldIds)
                        ->where(function ($sub) use ($today) {
                            $sub->where('value_date', '>=', $today)
                                ->orWhereNull('value_date');
                        });
                })
                    ->orWhereDoesntHave('values', function ($q) use ($toDateFieldIds) {
                        $q->whereIn('field_id', $toDateFieldIds);
                    });
            });

        // Apply type filter if provided (e.g. only count 'omrah' entries in hajj-umrah-ledger)
        if ($typeFilter !== null && !empty($typeFilter)) {
            $typeFieldId = LedgerField::where('ledger_id', $ledgerId)->where('key', 'type')->value('id');
            if ($typeFieldId) {
                $query->whereHas('values', function ($q) use ($typeFieldId, $typeFilter) {
                    $q->where('field_id', $typeFieldId)
                        ->whereIn('value_string', $typeFilter);
                });
            }
        }

        return $query->count();
    }

    public function updateDailyStatistic(Request $request)
    {
        $request->validate([
            'date' => 'required|date',
            'type' => 'required|string',
            'value' => 'required|integer|min:0',
        ]);

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        DailyStatistic::updateOrCreate(
            [
                'date' => $request->date,
                'type' => $request->type,
                'department_id' => $defaultDeptId,
            ],
            [
                'value' => $request->value
            ]
        );

        return back();
    }

    public function leaves()
    {
        // Count today's leaves by prioritized statistics
        $today = now()->format('Y-m-d');

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $statistics = $this->calculateStatistics($today, $defaultDeptId);
        $leaveLedgers = $this->leaveLedgerConfigs();

        $todayLeaves = [];
        $totalLeavesCount = 0;

        foreach ($leaveLedgers as $ledgerId => $ledgerConfig) {
            $statKey = $ledgerConfig['statistics_key'] ?? null;
            $count = ($statKey && isset($statistics[$statKey])) ? $statistics[$statKey] : 0;
                
            $todayLeaves[] = [
                'ledger_id' => $ledgerId,
                'name' => $ledgerConfig['name'],
                'count' => (int) $count,
            ];

            $totalLeavesCount += (int) $count;
        }

        return Inertia::render('dashboard/leaves', [
            'today_leaves_count' => $totalLeavesCount,
            'today_leaves_by_type' => $todayLeaves,
        ]);
    }

    public function evaluation(Request $request)
    {
        // Get evaluation due personnel (same logic as home method)
        $targetDate = \Illuminate\Support\Carbon::createFromDate(now()->year, 6, 30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'evaluations-ledger';

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        // 1. Get all personnel with 20+ years service by 30-6 (The Pool)
        $poolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');
        $vetsPool = $poolQuery->pluck('id');

        // 2. Get the decision and decision date fields
        $decisionField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decision')
            ->first();
        $decisionDateField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decisionDate')
            ->first();

        // 3. Filter the Pool
        $eligiblePersonnelIds = collect([]);

        // Split pool into those with history and those without
        foreach ($vetsPool as $personId) {
            $latestEntry = LedgerEntry::where('ledger_id', $evaluationLedgerId)
                ->where('person_id', $personId)
                ->orderBy('id', 'desc')
                ->first();

            if (!$latestEntry) {
                // Case A: Never evaluated but reached 20 years
                $eligiblePersonnelIds->push($personId);
            } else {
                $decisionVal = null;
                if ($decisionField) {
                    $decisionValObj = LedgerEntryValue::where('entry_id', $latestEntry->id)
                        ->where('field_id', $decisionField->id)
                        ->first();
                    if ($decisionValObj) {
                        $decisionVal = trim($decisionValObj->value_string);
                    }
                }

                // If they are terminated ("إنهاء" or "انهاء"), they are NOT eligible (exclude them from list)
                if ($decisionVal === 'إنهاء' || $decisionVal === 'انهاء') {
                    continue;
                }

                $decisionDateVal = null;
                if ($decisionDateField) {
                    $decisionDateValObj = LedgerEntryValue::where('entry_id', $latestEntry->id)
                        ->where('field_id', $decisionDateField->id)
                        ->first();
                    if ($decisionDateValObj) {
                        $decisionDateVal = $decisionDateValObj->value_date ?? $decisionDateValObj->value_string;
                    }
                }

                if ($decisionDateVal) {
                    $decisionYear = \Illuminate\Support\Carbon::parse($decisionDateVal)->year;
                    $currentYear = now()->year;
                    if ($decisionYear < $currentYear) {
                        $eligiblePersonnelIds->push($personId);
                    }
                } else {
                    $eligiblePersonnelIds->push($personId);
                }
            }
        }

        return Inertia::render('dashboard/evaluation', [
            'evaluation_due_count' => $eligiblePersonnelIds->count(),
            'ranks' => Rank::all(['id', 'title']),
            'departments' => Department::all(['id', 'name']),
            'subdepartments' => SubDepartment::with('parent')->get(),
            'initialSearch' => $request->search,
        ]);
    }

    public function evaluationSummary()
    {
        return Inertia::render('dashboard/evaluation-summary', [
            'lastThreeYears' => $this->getEvaluationSummaryYears(),
            'ranks' => Rank::all(['id', 'title']),
            'departments' => Department::all(['id', 'name']),
            'subdepartments' => SubDepartment::with('parent')->get(),
        ]);
    }

    public function evaluationSummaryData(Request $request)
    {
        $years = $this->getEvaluationSummaryYears();
        $query = $this->buildEvaluationSummaryBaseQuery($request, $years);

        $dataTable = DataTables::of($query)->addIndexColumn()
            ->addColumn('rank', function ($row) {
                return $row->rank_title ?: 'غير محدد';
            })
            ->orderColumn('rank', 'ranks.title $1')
            ->addColumn('department', function ($row) {
                return $row->dept_name ?: 'غير محدد';
            })
            ->orderColumn('department', 'departments.name $1')
            ->addColumn('sub_department', function ($row) {
                return $this->getFormattedSubDepartmentName($row->sub_dept_name, $row->parent_sub_dept_name);
            })
            ->orderColumn('sub_department', 'sub_departments.name $1')
            ->editColumn('hire_date', function ($row) {
                return $row->hire_date ? $row->hire_date->format('Y-m-d') : null;
            })
            ->orderColumn('hire_date', 'personnel.hire_date $1')
            ->filter(function ($q) use ($request) {
                $searchTerm = $this->getEvaluationSummarySearchTerm($request);

                if ($searchTerm) {
                    $this->applyEvaluationSummarySearch($q, $searchTerm);
                }
            });

        foreach ($years as $year) {
            $dataTable->editColumn('eval_' . $year, function ($row) use ($year) {
                return $this->formatEvaluationSummaryValue($row->{'eval_' . $year} ?? null);
            });
        }

        return $dataTable->make(true);
    }

    public function evaluationSummaryReport(Request $request)
    {
        $years = $this->getEvaluationSummaryYears();
        $query = $this->buildEvaluationSummaryBaseQuery($request, $years);
        $searchTerm = $this->getEvaluationSummarySearchTerm($request);

        if ($searchTerm) {
            $this->applyEvaluationSummarySearch($query, $searchTerm);
        }

        $normalize = function ($str) {
            if (!$str) return '';
            $str = trim($str);
            $str = str_replace(['أ', 'إ', 'آ'], 'ا', $str);
            $str = str_replace('ة', 'ه', $str);
            $str = str_replace('ى', 'ي', $str);
            return $str;
        };

        $rawRankOrder = [
            'امين ممتاز اول',
            'امين ممتاز ثان',
            'امين ممتاز ثاني',
            'امين ممتاز',
            'امين شرطة اول',
            'امين شرطة ثان',
            'امين شرطة ثاني',
            'امين شرطة تاني',
            'امين شرطة ثالث',
            'امين شرطة تالت',
            'مساعد شرطة اول',
            'مساعد اول',
            'مساعد شرطة ثان',
            'مساعد ثان',
            'مساعد شرطة ثالث',
            'مساعد ثالث',
            'معاون امن ثالث',
            'رقيب اول',
            'رقيب',
            'عريف',
            'جندي اول',
            'جندي',
        ];

        $rankWeights = [];
        foreach ($rawRankOrder as $idx => $title) {
            $normalizedTitle = $normalize($title);
            if (!isset($rankWeights[$normalizedTitle])) {
                $rankWeights[$normalizedTitle] = 1000 - $idx;
            }
        }

        $personnel = $query
            ->get()
            ->sort(function ($a, $b) use ($normalize, $rankWeights) {
                $normA = $normalize($a->rank_title);
                $normB = $normalize($b->rank_title);
                
                $weightA = isset($rankWeights[$normA]) ? $rankWeights[$normA] : (int) ($a->order ?? 0);
                $weightB = isset($rankWeights[$normB]) ? $rankWeights[$normB] : (int) ($b->order ?? 0);
                
                if ($weightA !== $weightB) {
                    return $weightB <=> $weightA;
                }
                
                return strcmp($a->name, $b->name);
            })
            ->values()
            ->map(function ($person) use ($years) {
                return $this->mapEvaluationSummaryRow($person, $years);
            })
            ->values();

        if ($request->get('format') === 'json' || $request->wantsJson()) {
            return response()->json([
                'personnel' => $personnel,
                'lastThreeYears' => $years,
            ]);
        }

        $defaultDept = Department::where('default', true)->first();

        return Inertia::render('dashboard/EvaluationSummaryReport', [
            'personnel' => $personnel,
            'lastThreeYears' => $years,
            'print_settings' => $defaultDept,
        ]);
    }

    private function getEvaluationSummaryYears(): array
    {
        $currentYear = now()->year - 1;

        return range($currentYear, $currentYear - 2);
    }

    private function getEvaluationSummaryLedgerFields(string $ledgerId = 'secret-reports-ledger'): array
    {
        return [
            'yearField' => LedgerField::where('ledger_id', $ledgerId)->where('key', 'year')->first(),
            'scoreField' => LedgerField::where('ledger_id', $ledgerId)->where('key', 'score')->first(),
            'evaluationField' => LedgerField::where('ledger_id', $ledgerId)->where('key', 'evaluation')->first(),
        ];
    }

    private function buildEvaluationSummaryBaseQuery(Request $request, array $years)
    {
        $ledgerId = 'secret-reports-ledger';
        $fields = $this->getEvaluationSummaryLedgerFields($ledgerId);
        $yearField = $fields['yearField'];
        $scoreField = $fields['scoreField'];
        $evaluationField = $fields['evaluationField'];

        $query = Personnel::query()
            ->doesntHaveExternalTransfers()
            ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
            ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
            ->leftJoin('sub_departments as parent_sub_departments', 'sub_departments.parent_id', '=', 'parent_sub_departments.id')
            ->select([
                'personnel.*',
                'ranks.title as rank_title',
                'departments.name as dept_name',
                'sub_departments.name as sub_dept_name',
                'parent_sub_departments.name as parent_sub_dept_name',
            ]);

        if ($request->filled('rank_id')) {
            $query->where('personnel.rank_id', $request->rank_id);
        }

        if ($request->filled('department_id')) {
            $query->where('personnel.department_id', $request->department_id);
        }

        if ($request->filled('sub_department_id')) {
            $query->where('personnel.sub_department_id', $request->sub_department_id);
        }

        if ($yearField) {
            $scoreFieldId = $scoreField?->id ?? 0;
            $evaluationFieldId = $evaluationField?->id ?? 0;

            foreach ($years as $year) {
                $query->addSelect([
                    'eval_' . $year => LedgerEntry::query()
                        ->selectRaw(
                            "COALESCE(
                                (SELECT COALESCE(lev_score.value_number, lev_score.value_string) FROM ledger_entry_values lev_score WHERE lev_score.entry_id = ledger_entries.id AND lev_score.field_id = ? LIMIT 1),
                                (SELECT COALESCE(lev_eval.value_number, lev_eval.value_string) FROM ledger_entry_values lev_eval WHERE lev_eval.entry_id = ledger_entries.id AND lev_eval.field_id = ? LIMIT 1)
                            )",
                            [$scoreFieldId, $evaluationFieldId]
                        )
                        ->where('ledger_entries.ledger_id', $ledgerId)
                        ->whereColumn('ledger_entries.person_id', 'personnel.id')
                        ->whereExists(function ($q) use ($yearField, $year) {
                            $q->select(DB::raw(1))
                                ->from('ledger_entry_values as y_val')
                                ->whereColumn('y_val.entry_id', 'ledger_entries.id')
                                ->where('y_val.field_id', $yearField->id)
                                ->where('y_val.value_string', (string) $year);
                        })
                        ->orderByDesc('ledger_entries.id')
                        ->limit(1),
                ]);
            }
        }

        return $query;
    }

    private function getEvaluationSummarySearchTerm(Request $request): ?string
    {
        $searchTerm = $request->input('search');

        if (is_array($searchTerm)) {
            $searchTerm = $searchTerm['value'] ?? null;
        }

        if (!is_string($searchTerm) || trim($searchTerm) === '') {
            $searchTerm = $request->input('search.value');
        }

        if (!is_string($searchTerm)) {
            return null;
        }

        $searchTerm = trim($searchTerm);

        return $searchTerm !== '' ? $searchTerm : null;
    }

    private function applyEvaluationSummarySearch($query, string $searchTerm): void
    {
        $query->where(function ($sub) use ($searchTerm) {
            \App\Helpers\ArabicHelper::wrapSearchQuery($sub, 'personnel.name', $searchTerm);
            $sub->orWhere('personnel.police_number', 'like', '%' . $searchTerm . '%');
            $sub->orWhere('ranks.title', 'like', '%' . $searchTerm . '%');
            $sub->orWhere('departments.name', 'like', '%' . $searchTerm . '%');
            $sub->orWhere('sub_departments.name', 'like', '%' . $searchTerm . '%');
        });
    }

    private function formatEvaluationSummaryValue($value)
    {
        if ($value === null || $value === '') {
            return '-';
        }

        if (is_numeric($value)) {
            return $value == (int) $value ? (int) $value : (float) $value;
        }

        return $value;
    }

    private function getFormattedSubDepartmentName($subDeptName, $parentSubDeptName): string
    {
        if (empty($subDeptName)) {
            return 'غير محدد';
        }

        $fullName = !empty($parentSubDeptName)
            ? "{$parentSubDeptName} - {$subDeptName}"
            : $subDeptName;

        return \App\Helpers\ArabicHelper::arabicDigits($fullName);
    }

    private function mapEvaluationSummaryRow($person, array $years): array
    {
        $row = [
            'id' => $person->id,
            'name' => $person->name,
            'police_number' => $person->police_number,
            'rank' => $person->rank_title ?: 'غير محدد',
            'department' => $person->dept_name ?: 'غير محدد',
            'sub_department' => $this->getFormattedSubDepartmentName($person->sub_dept_name, $person->parent_sub_dept_name),
            'hire_date' => $person->hire_date ? $person->hire_date->format('Y-m-d') : null,
        ];

        foreach ($years as $year) {
            $row['eval_' . $year] = $this->formatEvaluationSummaryValue($person->{'eval_' . $year} ?? null);
        }

        return $row;
    }

    public function getStatistics()
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        return response()->json($this->calculateStatistics(date('Y-m-d'), $defaultDeptId));
    }

    public function getCategoryPersonnel(Request $request)
    {
        $category = $request->query('category');
        $today = now()->format('Y-m-d');

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = $this->getPersonnelQueryForCategory($category, $today, $defaultDeptId);

        if (!$query) {
            return response()->json([]);
        }

        // For categories with date ranges, fetch the active from/to dates
        $dateFields = null;
        $dateFieldConfigs = [
            'annual_leave' => ['ledger_id' => 'annual-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'emergency_leave' => ['ledger_id' => 'emergency-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'sick_leave' => ['ledger_id' => 'sick-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'special_leave' => ['ledger_id' => 'special-leave-ledger', 'from' => 'durationFrom', 'to' => 'durationTo'],
            'hajj_leave' => ['ledger_id' => 'hajj-umrah-ledger', 'from' => 'departureDate', 'to' => 'returnDate'],
        ];
        if (isset($dateFieldConfigs[$category])) {
            $config = $dateFieldConfigs[$category];
            $ledgerId = $config['ledger_id'];
            $fromField = LedgerField::where('ledger_id', $ledgerId)->where('key', $config['from'])->first();
            $toField = LedgerField::where('ledger_id', $ledgerId)->where('key', $config['to'])->first();
            if ($fromField && $toField) {
                $dateFields = ['ledger_id' => $ledgerId, 'fromField' => $fromField, 'toField' => $toField];
            }
        }

        $personnel = $query->with(['rank', 'department', 'subDepartment', 'governorate'])
            ->get()
            ->map(function ($person) use ($category, $dateFields, $today) {
                $data = [
                    'id' => $person->id,
                    'name' => $person->name,
                    'rank' => $person->rank ? $person->rank->title : 'غير محدد',
                    'department' => $person->department ? $person->department->name : 'غير محدد',
                    'subDepartment' => $person->subDepartment ? $person->subDepartment->name : 'غير محدد',
                    'police_number' => $person->police_number,
                    'governorate' => $person->governorate ? $person->governorate->governate_name : 'غير محدد',
                ];

                if ($category === 'rest') {
                    $rest = Rest::where('personnel_id', $person->id)
                        ->activeOn($today)
                        ->orderByDesc('to_date')
                        ->orderByDesc('id')
                        ->first();

                    if ($rest) {
                        $data['fromDate'] = $rest->from_date ? \Carbon\Carbon::parse($rest->from_date)->format('Y-m-d') : null;
                        $data['toDate'] = $rest->to_date ? \Carbon\Carbon::parse($rest->to_date)->format('Y-m-d') : null;
                    }

                } elseif ($dateFields) {
                    $entry = LedgerEntry::where('ledger_id', $dateFields['ledger_id'])
                        ->where('person_id', $person->id)
                        ->whereIn('id', function ($q) use ($dateFields, $today) {
                            $q->select('entry_id')
                                ->from('ledger_entry_values')
                                ->where('field_id', $dateFields['fromField']->id)
                                ->whereNotNull('value_date')
                                ->where('value_date', '<=', $today);
                        })
                        ->where(function ($query) use ($dateFields, $today) {
                            $query->whereIn('id', function ($q) use ($dateFields, $today) {
                                $q->select('entry_id')
                                    ->from('ledger_entry_values')
                                    ->where('field_id', $dateFields['toField']->id)
                                    ->where(function ($sub) use ($today) {
                                        $sub->where('value_date', '>=', $today)
                                            ->orWhereNull('value_date');
                                    });
                            })
                                ->orWhereNotIn('id', function ($q) use ($dateFields) {
                                    $q->select('entry_id')
                                        ->from('ledger_entry_values')
                                        ->where('field_id', $dateFields['toField']->id);
                                });
                        })
                        ->orderBy('id', 'desc')
                        ->first();

                    if ($entry) {
                        $fromVal = LedgerEntryValue::where('entry_id', $entry->id)
                            ->where('field_id', $dateFields['fromField']->id)->first();
                        $toVal = LedgerEntryValue::where('entry_id', $entry->id)
                            ->where('field_id', $dateFields['toField']->id)->first();
                        $data['fromDate'] = $fromVal && $fromVal->value_date ? \Carbon\Carbon::parse($fromVal->value_date)->format('Y-m-d') : null;
                        $data['toDate'] = $toVal && $toVal->value_date ? \Carbon\Carbon::parse($toVal->value_date)->format('Y-m-d') : null;
                    }
                } elseif ($category === 'hospital') {
                    $hospital = Hospital::where('personnel_id', $person->id)
                        ->where('start_date', '<=', $today)
                        ->where(function ($q) use ($today) {
                            $q->whereNull('end_date')
                                ->orWhere('end_date', '>=', $today);
                        })
                        ->orderByDesc('id')
                        ->first();

                    if ($hospital) {
                        $data['fromDate'] = $hospital->start_date ? \Carbon\Carbon::parse($hospital->start_date)->format('Y-m-d') : null;
                        $data['toDate'] = $hospital->end_date ? \Carbon\Carbon::parse($hospital->end_date)->format('Y-m-d') : null;
                    }
                } elseif ($category === 'absent') {
                    $absence = Absence::where('personnel_id', $person->id)
                        ->where('date', $today)
                        ->orderByDesc('id')
                        ->first();

                    if ($absence) {
                        $data['fromDate'] = $absence->date ? \Carbon\Carbon::parse($absence->date)->format('Y-m-d') : null;
                    }
                }

                return $data;
            });

        return response()->json($personnel);
    }

    private function getPersonnelQueryForCategory($category, $today, $defaultDeptId = null)
    {
        if ($defaultDeptId === null) {
            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        }
        $categoryToLedger = [
            'annual_leave' => ['ledger_id' => 'annual-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'emergency_leave' => ['ledger_id' => 'emergency-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'sick_leave' => ['ledger_id' => 'sick-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'special_leave' => ['ledger_id' => 'special-leave-ledger', 'from' => 'durationFrom', 'to' => 'durationTo'],
            'hajj_leave' => ['ledger_id' => 'hajj-umrah-ledger', 'from' => 'departureDate', 'to' => 'returnDate'],
            'absent' => ['ledger_id' => 'absent-personnel-ledger', 'from' => 'absenceDate', 'to' => 'returnDate'],
            'hospital' => ['ledger_id' => 'disease-reporting-ledger', 'from' => 'diseaseReportingDate', 'to' => 'returnToWorkDate'],
            'internal_mission' => ['ledger_id' => 'internal-mission-ledger', 'from' => 'travelDate', 'to' => 'returnDate'],
            'external_mission' => ['ledger_id' => 'external-mission-ledger', 'from' => 'travelDate', 'to' => 'returnDate'],
            'peacekeeping_mission' => ['ledger_id' => 'peacekeeping-mission-ledger', 'from' => 'travelDate', 'to' => 'returnDate'],
            'internal_secondment' => ['ledger_id' => 'internal-delegation-ledger', 'from' => ['delegationFrom', 'departureDate'], 'to' => ['delegationTo', 'returnDate']],
            'external_secondment' => ['ledger_id' => 'external-delegation-ledger', 'from' => ['delegationFrom', 'departureDate'], 'to' => ['delegationTo', 'returnDate']],
            'foreign_secondment' => ['ledger_id' => 'foreign-ministry-secondment-ledger', 'from' => 'secondmentStartDate', 'to' => 'secondmentEndDate'],
        ];

        if ($category === 'teams') {
            $query = Personnel::whereHas('teams', function ($q) {
                $q->where('status', 'active');
            })->doesntHaveExternalTransfers();
            if ($defaultDeptId) {
                $query->where('department_id', $defaultDeptId);
            }
            return $query;
        }

        if ($category === 'rest') {
            $restQuery = Rest::query()->activeOn($today);
            if ($defaultDeptId) {
                $restQuery->where('department_id', $defaultDeptId);
            }

            return Personnel::whereIn('id', $restQuery->select('personnel_id'))
                ->doesntHaveExternalTransfers();
        }

        if ($category === 'hospital') {
            $hospitalQuery = Hospital::where('start_date', '<=', $today)
                ->where(function ($q) use ($today) {
                    $q->whereNull('end_date')
                        ->orWhere('end_date', '>=', $today);
                });
            if ($defaultDeptId) {
                $hospitalQuery->where('department_id', $defaultDeptId);
            }
            return Personnel::whereIn('id', $hospitalQuery->select('personnel_id'))
                ->doesntHaveExternalTransfers();
        }

        if ($category === 'absent') {
            $absenceQuery = Absence::where('date', $today);
            if ($defaultDeptId) {
                $absenceQuery->where('department_id', $defaultDeptId);
            }
            return Personnel::whereIn('id', $absenceQuery->select('personnel_id'))
                ->doesntHaveExternalTransfers();
        }



        if (isset($categoryToLedger[$category])) {
            $config = $categoryToLedger[$category];
            $ledgerId = $config['ledger_id'];

            $fromKeys = is_array($config['from']) ? $config['from'] : [$config['from']];
            $toKeys = is_array($config['to']) ? $config['to'] : [$config['to']];

            $fromFieldIds = LedgerField::where('ledger_id', $ledgerId)->whereIn('key', $fromKeys)->pluck('id');
            $toFieldIds = LedgerField::where('ledger_id', $ledgerId)->whereIn('key', $toKeys)->pluck('id');

            $baseQuery = Personnel::whereIn('id', function ($q) use ($ledgerId, $fromFieldIds, $toFieldIds, $today) {
                $isSecondment = in_array($ledgerId, ['internal-delegation-ledger', 'external-delegation-ledger', 'foreign-ministry-secondment-ledger']);
                $actualReturnFieldIds = LedgerField::where('ledger_id', $ledgerId)->whereIn('key', ['returnDate', 'returnToWorkDate', 'returnToWork'])->pluck('id');

                $q->select('person_id')
                    ->from('ledger_entries')
                    ->where('ledger_id', $ledgerId)
                    ->where('is_archived', false)
                    ->whereIn('id', function ($sq) use ($fromFieldIds, $today) {
                        $sq->select('entry_id')
                            ->from('ledger_entry_values')
                            ->whereIn('field_id', $fromFieldIds)
                            ->whereNotNull('value_date')
                            ->where('value_date', '<=', $today);
                    })
                    ->where(function ($qq) use ($toFieldIds, $today) {
                        $qq->whereIn('id', function ($sq) use ($toFieldIds, $today) {
                            $sq->select('entry_id')
                                ->from('ledger_entry_values')
                                ->whereIn('field_id', $toFieldIds)
                                ->where(function ($sub) use ($today) {
                                    $sub->where('value_date', '>=', $today)
                                        ->orWhereNull('value_date');
                                });
                        })
                            ->orWhereNotIn('id', function ($sq) use ($toFieldIds) {
                                $sq->select('entry_id')
                                    ->from('ledger_entry_values')
                                    ->whereIn('field_id', $toFieldIds);
                            });
                    });

                // Extra check for actual return date if it exists
                if (!$actualReturnFieldIds->isEmpty()) {
                    $q->whereNotIn('id', function ($sq) use ($actualReturnFieldIds, $today) {
                        $sq->select('entry_id')
                            ->from('ledger_entry_values')
                            ->whereIn('field_id', $actualReturnFieldIds)
                            ->whereNotNull('value_date')
                            ->where('value_date', '<=', $today);
                    });
                }
            })->doesntHaveExternalTransfers();

            if ($defaultDeptId) {
                $baseQuery->where('personnel.department_id', $defaultDeptId);
            }

            return $baseQuery;
        }

        if ($category === 'daily_mission') {
            $ledgerId = 'daily-mission-ledger';
            $fromField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'travelDate')->first();
            $toField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'returnDate')->first();

            if (!$fromField || !$toField)
                return null;

            $dmQuery = Personnel::whereIn('id', function ($q) use ($ledgerId, $fromField, $toField, $today) {
                $q->select('person_id')
                    ->from('ledger_entries')
                    ->where('ledger_id', $ledgerId)
                    ->whereIn('id', function ($subQ) use ($fromField, $today) {
                        $subQ->select('entry_id')
                            ->from('ledger_entry_values')
                            ->where('field_id', $fromField->id)
                            ->where('value_string', '<=', $today . 'T23:59:59');
                    })
                    ->where(function ($query) use ($toField, $today) {
                        $query->whereIn('id', function ($subQ) use ($toField, $today) {
                            $subQ->select('entry_id')
                                ->from('ledger_entry_values')
                                ->where('field_id', $toField->id)
                                ->where(function ($sub) use ($today) {
                                    $sub->where('value_string', '>=', $today . 'T00:00:00')
                                        ->orWhereNull('value_string');
                                });
                        })
                            ->orWhereNotIn('id', function ($subQ) use ($toField) {
                                $subQ->select('entry_id')
                                    ->from('ledger_entry_values')
                                    ->where('field_id', $toField->id);
                            });
                    });
            })->doesntHaveExternalTransfers();

            if ($defaultDeptId) {
                $dmQuery->where('department_id', $defaultDeptId);
            }
            return $dmQuery;
        }

        if ($category === 'suspension') {
            $ledgerId = 'suspended-personnel-ledger';
            $returnField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'returnToWorkDate')->first();

            if (!$returnField)
                return null;

            $susQuery = Personnel::whereIn('id', function ($q) use ($ledgerId, $returnField, $today) {
                $q->select('person_id')
                    ->from('ledger_entries')
                    ->where('ledger_id', $ledgerId)
                    ->whereNotIn('id', function ($subQ) use ($returnField, $today) {
                        $subQ->select('entry_id')
                            ->from('ledger_entry_values')
                            ->where('field_id', $returnField->id)
                            ->whereNotNull('value_date')
                            ->where('value_date', '<=', $today);
                    });
            })->doesntHaveExternalTransfers();

            if ($defaultDeptId) {
                $susQuery->where('department_id', $defaultDeptId);
            }
            return $susQuery;
        }

        if ($category === 'actual_present') {
            $allOutsideIds = collect();
            $categories = array_keys($categoryToLedger);
            $categories[] = 'suspension';
            $categories[] = 'teams';
            $categories[] = 'rest';

            foreach ($categories as $cat) {
                $query = $this->getPersonnelQueryForCategory($cat, $today, $defaultDeptId);
                if ($query) {
                    $allOutsideIds = $allOutsideIds->concat($query->pluck('id'));
                }
            }

            $pq = Personnel::whereNotIn('id', $allOutsideIds->unique()->values())
                ->doesntHaveExternalTransfers();
            if ($defaultDeptId) {
                $pq->where('department_id', $defaultDeptId);
            }
            return $pq;
        }

        return null;
    }

    public function distributionReport()
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        $tomorrow = date('Y-m-d', strtotime('+1 day'));
        $statistics = $this->calculateStatistics($tomorrow, $defaultDeptId);

        return Inertia::render('dashboard/DistributionReport', [
            'statistics' => $statistics,
            'tomorrow' => $tomorrow,
            'print_settings' => $defaultDept,
        ]);
    }

    public function evaluationData(Request $request)
    {
        // Get evaluation due personnel IDs
        $targetDate = \Illuminate\Support\Carbon::createFromDate(now()->year, 6, 30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'evaluations-ledger';

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $vetsPoolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');

        $vetsPool = $vetsPoolQuery->pluck('id');

        $decisionField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decision')
            ->first();

        $decisionDateField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decisionDate')
            ->first();

        $eligiblePersonnelIds = collect([]);
        if ($vetsPool->isNotEmpty()) {
            $latestEntries = LedgerEntry::select('id', 'person_id')
                ->where('ledger_id', $evaluationLedgerId)
                ->whereIn('person_id', $vetsPool)
                ->whereRaw('id = (SELECT MAX(id) FROM ledger_entries as le2 WHERE le2.person_id = ledger_entries.person_id AND le2.ledger_id = ledger_entries.ledger_id)')
                ->get();

            $entryIds = $latestEntries->pluck('id');

            $entryValues = collect([]);
            if ($entryIds->isNotEmpty()) {
                $entryValues = LedgerEntryValue::whereIn('entry_id', $entryIds)
                    ->whereIn('field_id', array_filter([$decisionField?->id, $decisionDateField?->id]))
                    ->get()
                    ->groupBy('entry_id');
            }

            $latestEntryByPerson = $latestEntries->keyBy('person_id');

            foreach ($vetsPool as $personId) {
                $latestEntry = $latestEntryByPerson->get($personId);

                if (!$latestEntry) {
                    $eligiblePersonnelIds->push($personId);
                } else {
                    $values = $entryValues->get($latestEntry->id) ?: collect();

                    $decisionVal = null;
                    if ($decisionField) {
                        $decisionValObj = $values->where('field_id', $decisionField->id)->first();
                        if ($decisionValObj) {
                            $decisionVal = trim($decisionValObj->value_string);
                        }
                    }

                    // If they are terminated ("إنهاء" or "انهاء"), they are NOT eligible (exclude them from list)
                    if ($decisionVal === 'إنهاء' || $decisionVal === 'انهاء') {
                        continue;
                    }

                    $decisionDateVal = null;
                    if ($decisionDateField) {
                        $decisionDateValObj = $values->where('field_id', $decisionDateField->id)->first();
                        if ($decisionDateValObj) {
                            $decisionDateVal = $decisionDateValObj->value_date ?? $decisionDateValObj->value_string;
                        }
                    }

                    if ($decisionDateVal) {
                        $decisionYear = \Illuminate\Support\Carbon::parse($decisionDateVal)->year;
                        $currentYear = now()->year;
                        if ($decisionYear < $currentYear) {
                            $eligiblePersonnelIds->push($personId);
                        }
                    } else {
                        $eligiblePersonnelIds->push($personId);
                    }
                }
            }
        }

        $currentYear = now()->year - 1;
        $lastThreeYears = range($currentYear, $currentYear - 2);

        // Main Query with joins for sorting
        $query = Personnel::query()
            ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
            ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
            ->leftJoin('sub_departments as parent_sub_depts', 'sub_departments.parent_id', '=', 'parent_sub_depts.id')
            ->select([
                'personnel.*',
                'ranks.title as rank_title',
                'departments.name as dept_name',
                'sub_departments.name as sub_dept_name',
                'parent_sub_depts.name as parent_sub_dept_name'
            ])
            ->whereIn('personnel.id', $eligiblePersonnelIds);

        if ($defaultDeptId) {
            $query->where('personnel.department_id', $defaultDeptId);
        }

        // Apply filters from request
        if ($request->has('rank_id') && !empty($request->rank_id)) {
            $query->where('personnel.rank_id', $request->rank_id);
        }
        if ($request->has('department_id') && !empty($request->department_id)) {
            $query->where('personnel.department_id', $request->department_id);
        }
        if ($request->has('sub_department_id') && !empty($request->sub_department_id)) {
            $query->where('personnel.sub_department_id', $request->sub_department_id);
        }

        // Add subqueries for evaluations from secret-reports-ledger
        $srLedgerId = 'secret-reports-ledger';
        $srFields = $this->getEvaluationSummaryLedgerFields($srLedgerId);
        $srYearField = $srFields['yearField'];
        $srScoreField = $srFields['scoreField'];
        $srEvaluationField = $srFields['evaluationField'];

        if ($srYearField && $srScoreField && $srEvaluationField) {
            $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
            $scoreFieldId = $srScoreField->id;
            $evaluationFieldId = $srEvaluationField->id;

            foreach ($lastThreeYears as $year) {
                $concatSql = $isSqlite
                    ? "COALESCE((SELECT COALESCE(lev_score.value_number, lev_score.value_string) FROM ledger_entry_values lev_score WHERE lev_score.entry_id = ledger_entries.id AND lev_score.field_id = ? LIMIT 1), '') || '|' || COALESCE((SELECT lev_eval.value_string FROM ledger_entry_values lev_eval WHERE lev_eval.entry_id = ledger_entries.id AND lev_eval.field_id = ? LIMIT 1), '')"
                    : "CONCAT(COALESCE((SELECT COALESCE(lev_score.value_number, lev_score.value_string) FROM ledger_entry_values lev_score WHERE lev_score.entry_id = ledger_entries.id AND lev_score.field_id = ? LIMIT 1), ''), '|', COALESCE((SELECT lev_eval.value_string FROM ledger_entry_values lev_eval WHERE lev_eval.entry_id = ledger_entries.id AND lev_eval.field_id = ? LIMIT 1), ''))";

                $query->addSelect([
                    'eval_' . $year => LedgerEntry::query()
                        ->selectRaw($concatSql, [$scoreFieldId, $evaluationFieldId])
                        ->where('ledger_entries.ledger_id', $srLedgerId)
                        ->whereColumn('ledger_entries.person_id', 'personnel.id')
                        ->whereExists(function ($q) use ($srYearField, $year) {
                            $q->select(DB::raw(1))
                                ->from('ledger_entry_values as y_val')
                                ->whereColumn('y_val.entry_id', 'ledger_entries.id')
                                ->where('y_val.field_id', $srYearField->id)
                                ->where('y_val.value_string', (string) $year);
                        })
                        ->orderByDesc('ledger_entries.id')
                        ->limit(1)
                ]);
            }
        }

        // Add subqueries for decision and notes to avoid N+1 rendering queries
        if ($decisionField) {
            $query->addSelect([
                'latest_decision' => LedgerEntryValue::select('value_string')
                    ->join('ledger_entries', 'ledger_entry_values.entry_id', '=', 'ledger_entries.id')
                    ->where('ledger_entries.ledger_id', $evaluationLedgerId)
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entry_values.field_id', $decisionField->id)
                    ->orderBy('ledger_entries.id', 'desc')
                    ->limit(1)
            ]);
        }

        $query->addSelect([
            'latest_notes' => LedgerEntry::select('notes')
                ->where('ledger_id', $evaluationLedgerId)
                ->whereColumn('person_id', 'personnel.id')
                ->orderBy('id', 'desc')
                ->limit(1)
        ]);

        $dataTable = DataTables::of($query)->addIndexColumn();

        foreach ($lastThreeYears as $year) {
            $dataTable->editColumn('eval_' . $year, function ($row) use ($year) {
                return $row->{'eval_' . $year} ?? '-';
            });

            if ($srYearField && $srScoreField) {
                $orderSql = "(
                    SELECT COALESCE(lev_score.value_number, 0)
                    FROM ledger_entries
                    JOIN ledger_entry_values lev_score ON lev_score.entry_id = ledger_entries.id AND lev_score.field_id = {$srScoreField->id}
                    JOIN ledger_entry_values lev_year ON lev_year.entry_id = ledger_entries.id AND lev_year.field_id = {$srYearField->id}
                    WHERE ledger_entries.ledger_id = '{$srLedgerId}'
                      AND ledger_entries.person_id = personnel.id
                      AND lev_year.value_string = '{$year}'
                    ORDER BY ledger_entries.id DESC
                    LIMIT 1
                ) $1";
                $dataTable->orderColumn('eval_' . $year, $orderSql);
            }
        }

        return $dataTable
            ->addColumn('rank', function ($row) {
                return $row->rank_title ?: 'غير محدد';
            })
            ->orderColumn('rank', 'ranks.title $1')
            ->addColumn('department', function ($row) {
                return $row->dept_name ?: 'غير محدد';
            })
            ->orderColumn('department', 'departments.name $1')
            ->addColumn('sub_department', function ($row) {
                if (!empty($row->parent_sub_dept_name)) {
                    return $row->parent_sub_dept_name . ' - ' . $row->sub_dept_name;
                }
                return $row->sub_dept_name ?: 'غير محدد';
            })
            ->orderColumn('sub_department', 'sub_departments.name $1')
            ->orderColumn('name', 'personnel.name $1')
            ->orderColumn('police_number', 'personnel.police_number $1')
            ->orderColumn('birth_date', 'personnel.birth_date $1')
            ->orderColumn('hire_date', 'personnel.hire_date $1')
            ->addColumn('actual_years_of_service', function ($row) {
                if (!$row->hire_date)
                    return 0;
                $diff = $row->hire_date->diff(now());
                return $diff->y . ' سنة و ' . $diff->m . ' شهر و ' . $diff->d . ' يوم';
            })
            ->addColumn('years_of_service_30_6', function ($row) use ($targetDate) {
                if (!$row->hire_date)
                    return 0;
                $diff = $row->hire_date->diff($targetDate);
                return $diff->y . ' سنة و ' . $diff->m . ' شهر و ' . $diff->d . ' يوم';
            })
            ->orderColumn('actual_years_of_service', 'personnel.hire_date $1')
            ->orderColumn('years_of_service_30_6', 'personnel.hire_date $1')
            ->addColumn('decision', function ($row) {
                return $row->latest_decision ?? null;
            })
            ->addColumn('notes', function ($row) {
                return $row->latest_notes ?? null;
            })
            ->filter(function ($q) use ($request) {
                $searchTerm = $request->input('search.value') ?? $request->input('search');
                if (is_array($searchTerm)) {
                    $searchTerm = $searchTerm['value'] ?? '';
                }
                if (!empty($searchTerm)) {
                    $q->where(function ($sub) use ($searchTerm) {
                        \App\Helpers\ArabicHelper::wrapSearchQuery($sub, 'personnel.name', $searchTerm);
                        $sub->orWhere('personnel.police_number', 'like', '%' . $searchTerm . '%');
                        $sub->orWhere('ranks.title', 'like', '%' . $searchTerm . '%');
                        $sub->orWhere('departments.name', 'like', '%' . $searchTerm . '%');
                        $sub->orWhere('sub_departments.name', 'like', '%' . $searchTerm . '%');
                    });
                }
            })
            ->make(true);
    }

    public function evaluationReport(Request $request)
    {
        // Get evaluation due personnel (same logic as evaluationData)
        $targetDate = \Illuminate\Support\Carbon::createFromDate(now()->year, 6, 30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'evaluations-ledger';

        // 1. Get all personnel with 20+ years service by 30-6 (The Pool)
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $vetsPoolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');

        $vetsPool = $vetsPoolQuery->pluck('id');

        // 2. Get the decision and decision date fields
        $decisionField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decision')
            ->first();
        $decisionDateField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decisionDate')
            ->first();

        // 3. Filter the Pool
        $eligiblePersonnelIds = collect([]);

        // Split pool into those with history and those without
        foreach ($vetsPool as $personId) {
            $latestEntry = LedgerEntry::where('ledger_id', $evaluationLedgerId)
                ->where('person_id', $personId)
                ->orderBy('id', 'desc')
                ->first();

            if (!$latestEntry) {
                // Case A: Never evaluated but reached 20 years
                $eligiblePersonnelIds->push($personId);
            } else {
                $decisionVal = null;
                if ($decisionField) {
                    $decisionValObj = LedgerEntryValue::where('entry_id', $latestEntry->id)
                        ->where('field_id', $decisionField->id)
                        ->first();
                    if ($decisionValObj) {
                        $decisionVal = trim($decisionValObj->value_string);
                    }
                }

                // If they are terminated ("إنهاء" or "انهاء"), they are NOT eligible (exclude them from list)
                if ($decisionVal === 'إنهاء' || $decisionVal === 'انهاء') {
                    continue;
                }

                $decisionDateVal = null;
                if ($decisionDateField) {
                    $decisionDateValObj = LedgerEntryValue::where('entry_id', $latestEntry->id)
                        ->where('field_id', $decisionDateField->id)
                        ->first();
                    if ($decisionDateValObj) {
                        $decisionDateVal = $decisionDateValObj->value_date ?? $decisionDateValObj->value_string;
                    }
                }

                if ($decisionDateVal) {
                    $decisionYear = \Illuminate\Support\Carbon::parse($decisionDateVal)->year;
                    $currentYear = now()->year;
                    if ($decisionYear < $currentYear) {
                        $eligiblePersonnelIds->push($personId);
                    }
                } else {
                    $eligiblePersonnelIds->push($personId);
                }
            }
        }

        $currentYear = now()->year - 1;
        $lastThreeYears = range($currentYear, $currentYear - 2);

        // Get detailed information for eligible personnel
        $query = Personnel::whereIn('personnel.id', $eligiblePersonnelIds)
            ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
            ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
            ->select('personnel.*')
            ->with(['rank', 'department', 'subDepartment'])
            ->whereNotNull('hire_date');

        // Apply filters
        if ($request->has('rank_id') && !empty($request->rank_id)) {
            $query->where('personnel.rank_id', $request->rank_id);
        }
        if ($request->has('department_id') && !empty($request->department_id)) {
            $query->where('personnel.department_id', $request->department_id);
        }
        if ($request->has('sub_department_id') && !empty($request->sub_department_id)) {
            $query->where('personnel.sub_department_id', $request->sub_department_id);
        }

        // Apply search
        if ($request->has('search') && !empty($request->search)) {
            $searchTerm = $request->search;
            $query->where(function ($q) use ($searchTerm) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'personnel.name', $searchTerm);
                $q->orWhere('personnel.police_number', 'like', '%' . $searchTerm . '%');
                $q->orWhere('ranks.title', 'like', '%' . $searchTerm . '%');
                $q->orWhere('departments.name', 'like', '%' . $searchTerm . '%');
                $q->orWhere('sub_departments.name', 'like', '%' . $searchTerm . '%');
            });
        }

        $personnel = $query->get()
            ->map(function ($person) use ($evaluationLedgerId, $lastThreeYears, $decisionField, $targetDate) {
                $latestEntry = LedgerEntry::where('ledger_id', $evaluationLedgerId)
                    ->where('person_id', $person->id)
                    ->orderBy('id', 'desc')
                    ->first();

                $decision = null;
                $notes = null;

                if ($latestEntry) {
                    if ($decisionField) {
                        $decisionValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                            ->where('field_id', $decisionField->id)
                            ->first();
                        $decision = $decisionValue ? $decisionValue->value_string : null;
                    }
                    $notes = $latestEntry->notes;
                }

                $evals = [];
                foreach ($lastThreeYears as $year) {
                    $evals['eval_' . $year] = $this->getEvaluationForYear($person->id, 'secret-reports-ledger', $year);
                }

                $actualDiff = $person->hire_date ? $person->hire_date->diff(now()) : null;
                $targetDiff = $person->hire_date ? $person->hire_date->diff($targetDate) : null;

                return array_merge([
                    'id' => $person->id,
                    'name' => $person->name,
                    'police_number' => $person->police_number,
                    'rank' => $person->rank ? $person->rank->title : 'غير محدد',
                    'department' => $person->department ? $person->department->name : 'غير محدد',
                    'sub_department' => $person->subDepartment ? $person->subDepartment->name : 'غير محدد',
                    'birth_date' => $person->birth_date ? $person->birth_date->format('Y-m-d') : null,
                    'hire_date' => $person->hire_date ? $person->hire_date->format('Y-m-d') : null,
                    'actual_years_of_service' => $actualDiff ? ($actualDiff->y . ' سنة و ' . $actualDiff->m . ' شهر و ' . $actualDiff->d . ' يوم') : '-',
                    'years_of_service_30_6' => $targetDiff ? ($targetDiff->y . ' سنة و ' . $targetDiff->m . ' شهر و ' . $targetDiff->d . ' يوم') : '-',
                    'decision' => $decision,
                    'notes' => $notes,
                ], $evals);
            });

        // If JSON format requested (for direct printing), return JSON response
        if ($request->get('format') === 'json' || $request->wantsJson()) {
            return response()->json([
                'personnel' => $personnel,
                'lastThreeYears' => $lastThreeYears,
            ]);
        }

        return Inertia::render('dashboard/EvaluationReport', [
            'personnel' => $personnel,
            'lastThreeYears' => $lastThreeYears,
            'print_settings' => $defaultDept,
        ]);
    }

    public function personEvaluationDetails($id)
    {
        $person = Personnel::with(['rank', 'department', 'subDepartment', 'governorate'])->findOrFail($id);

        $historyLedgerIds = [
            'service-termination-ledger',
            'service-termination-retirement-ledger',
            'service-termination-death-ledger',
            'service-termination-resignation-ledger',
            'service-termination-evaluation-ledger',
            'service-termination-absence-ledger',
            'external-departments-transfers-ledger',
        ];

        // Fetch active (non-archived) entries for regular ledgers
        $activeEntries = LedgerEntry::where('person_id', $id)
            ->where('is_archived', false)
            ->with(['values.field', 'person.department'])
            ->get();

        // Fetch ALL entries (including archived) for history ledgers so history is complete
        $historyEntries = LedgerEntry::where('person_id', $id)
            ->whereIn('ledger_id', $historyLedgerIds)
            ->with(['values.field', 'person.department'])
            ->get();

        // Merge: use history entries (all) + active entries for non-history ledgers
        $allEntries = $activeEntries->filter(fn($e) => !in_array($e->ledger_id, $historyLedgerIds))
            ->merge($historyEntries);

        // Parse and group by ledger_id
        $ledgerData = $allEntries->groupBy('ledger_id')->map(function ($ledgerEntries) {
            return $ledgerEntries->map(function ($entry) {
                $data = [
                    'id' => $entry->id,
                    'is_archived' => (bool) $entry->is_archived,
                    'notes' => $entry->notes,
                    'created_at' => $entry->created_at ? $entry->created_at->format('Y-m-d') : null,
                ];
                foreach ($entry->values as $val) {
                    if ($val->field) {
                        $type = $val->field->type;
                        $key = $val->field->key;
                        
                        if ($type === 'date') {
                            $data[$key] = $val->value_date ? $val->value_date->format('Y-m-d') : null;
                        } elseif ($type === 'number') {
                            if ($val->value_number !== null) {
                                $num = (float)$val->value_number;
                                $data[$key] = $num == (int)$num ? (int)$num : $num;
                            } else {
                                $data[$key] = null;
                            }
                        } elseif ($type === 'boolean') {
                            $data[$key] = (bool)$val->value_boolean;
                        } else {
                            $data[$key] = $val->value_string;
                        }

                        if ($key === 'workUnit') {
                            $isExternal = $entry->ledger_id === 'external-delegation-ledger' 
                                || $entry->ledger_id === 'foreign-ministry-secondment-ledger'
                                || $entry->ledger_id === 'external-departments-transfers-ledger';
                            if ($isExternal && $entry->person && $entry->person->department) {
                                $data[$key] = \App\Helpers\ArabicHelper::arabicDigits($entry->person->department->name);
                            }
                        }
                    }
                }
                return $data;
            });
        });

        // Calculate service duration as of 2026/06/30
        $serviceDuration = [
            'years' => 0,
            'months' => 0,
            'days' => 0,
        ];

        if ($person->hire_date) {
            $hireDate = \Carbon\Carbon::parse($person->hire_date);
            $targetDate = \Carbon\Carbon::create(2026, 6, 30);
            if ($hireDate->lessThan($targetDate)) {
                $diff = $hireDate->diff($targetDate);
                $serviceDuration = [
                    'years' => $diff->y,
                    'months' => $diff->m,
                    'days' => $diff->d,
                ];
            }
        }

        return Inertia::render('dashboard/PersonEvaluationDetails', [
            'person' => $person,
            'ledgerData' => $ledgerData,
            'serviceDuration' => $serviceDuration,
        ]);
    }

    private function getEvaluationForYear($personId, $ledgerId, $year)
    {
        if ($ledgerId === 'evaluations-ledger') {
            $decisionField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'decision')->first();
            $decisionDateField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'decisionDate')->first();

            if (!$decisionDateField || !$decisionField) {
                return '-';
            }

            $entry = LedgerEntry::where('ledger_id', $ledgerId)
                ->where('person_id', $personId)
                ->whereHas('values', function ($q) use ($decisionDateField, $year) {
                    $q->where('field_id', $decisionDateField->id)
                      ->whereYear('value_date', $year);
                })
                ->first();

            if (!$entry) {
                return '-';
            }

            $val = LedgerEntryValue::where('entry_id', $entry->id)
                ->where('field_id', $decisionField->id)
                ->first();

            return $val ? ($val->value_string ?? '-') : '-';
        }

        // Fallback/handling for secret-reports-ledger and others
        $yearField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'year')->first();
        if (!$yearField)
            return '-';

        $entry = LedgerEntry::where('ledger_id', $ledgerId)
            ->where('person_id', $personId)
            ->whereHas('values', function ($q) use ($yearField, $year) {
                $q->where('field_id', $yearField->id)
                    ->where('value_string', (string) $year);
            })
            ->first();

        if (!$entry)
            return '-';

        $scoreField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'score')->first();
        $evaluationField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'evaluation')->first();

        $score = null;
        if ($scoreField) {
            $val = LedgerEntryValue::where('entry_id', $entry->id)
                ->where('field_id', $scoreField->id)
                ->first();
            if ($val) {
                $rawNum = $val->value_number;
                if (is_numeric($rawNum)) {
                    $num = (float)$rawNum;
                    $score = $num == (int)$num ? (int)$num : $num;
                } else {
                    $score = $val->value_string;
                }
            }
        }

        $evaluation = null;
        if ($evaluationField) {
            $val = LedgerEntryValue::where('entry_id', $entry->id)
                ->where('field_id', $evaluationField->id)
                ->first();
            if ($val) {
                $evaluation = $val->value_string;
            }
        }

        if ($score !== null || $evaluation !== null) {
            return ($score ?? '') . '|' . ($evaluation ?? '');
        }
        return '-';
    }

    private function calculateStatistics($today, $departmentId = null)
    {
        $f = function ($l, $k) {
            return DB::table('ledger_fields')->where('ledger_id', $l)->where('key', $k)->value('id') ?? 0;
        };

        $fields = [
            'absF' => $f('absent-personnel-ledger', 'absenceDate'),
            'absT' => $f('absent-personnel-ledger', 'returnDate'),
            'susF' => $f('suspended-personnel-ledger', 'hireDate'),
            'susT' => $f('suspended-personnel-ledger', 'returnToWorkDate'),
            'intDegF' => $f('internal-delegation-ledger', 'delegationFrom'),
            'intDegT' => $f('internal-delegation-ledger', 'delegationTo'),
            'intDepF' => $f('internal-delegation-ledger', 'departureDate'),
            'intDepT' => $f('internal-delegation-ledger', 'returnDate'),
            'extDegF' => $f('external-delegation-ledger', 'delegationFrom'),
            'extDegT' => $f('external-delegation-ledger', 'delegationTo'),
            'extDepF' => $f('external-delegation-ledger', 'departureDate'),
            'extDepT' => $f('external-delegation-ledger', 'returnDate'),
            'forMinF' => $f('foreign-ministry-secondment-ledger', 'secondmentStartDate'),
            'forMinT' => $f('foreign-ministry-secondment-ledger', 'secondmentEndDate'),
            'annF' => $f('annual-leave-ledger', 'fromDate'),
            'annT' => $f('annual-leave-ledger', 'toDate'),
            'emgF' => $f('emergency-leave-ledger', 'fromDate'),
            'emgT' => $f('emergency-leave-ledger', 'toDate'),
            'sckF' => $f('sick-leave-ledger', 'fromDate'),
            'sckT' => $f('sick-leave-ledger', 'toDate'),
            'spcF' => $f('special-leave-ledger', 'durationFrom'),
            'spcT' => $f('special-leave-ledger', 'durationTo'),
            'hajjF' => $f('hajj-umrah-ledger', 'departureDate'),
            'hajjT' => $f('hajj-umrah-ledger', 'returnDate'),
            'hajjType' => $f('hajj-umrah-ledger', 'type'),
        ];

        $stats = [
            'total' => $this->activePersonnelQuery($departmentId)->count(),
            'annual_leave' => 0,
            'emergency_leave' => 0,
            'sick_leave' => 0,
            'special_leave' => 0,
            'hajj_leave' => 0,
            'rest' => 0,
            'absent' => 0,
            'hospital' => 0,
            'suspension' => 0,
            'internal_mission' => 0,
            'external_mission' => 0,
            'peacekeeping_mission' => 0,
            'internal_secondment' => 0,
            'external_secondment' => 0,
            'foreign_secondment' => 0,
            'teams' => 0,
            'abroad' => 0,
            'actual_present' => 0,
            'daily_mission' => 0,
        ];

        if ($stats['total'] === 0) {
            return $stats;
        }

        $activeTeamExistsSql = "
            (
                EXISTS (
                    SELECT 1 FROM team_personnel tp 
                    JOIN teams t ON tp.team_id = t.id 
                    WHERE tp.personnel_id = personnel.id 
                    AND (
                        t.status = 'active'
                        OR (
                            DATE(COALESCE(tp.start_date, t.start_date)) <= '{$today}'
                            AND (COALESCE(tp.end_date, t.end_date) IS NULL OR DATE(COALESCE(tp.end_date, t.end_date)) >= '{$today}')
                        )
                    )
                )
                OR
                EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom', 'travelDate', 'fromDate', 'departureDate'))
                    LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo', 'returnDate', 'toDate'))
                    WHERE le.person_id = personnel.id 
                    AND le.is_archived = false
                    AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%' OR le.ledger_id LIKE '%course%' OR le.ledger_id LIKE '%edu%' OR le.ledger_id LIKE '%acad%')
                    AND (DATE(v_from.value_date) <= '{$today}' OR v_from.value_date IS NULL)
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                )
            )
        ";
        
        $dailyMissionExistsSql = "EXISTS (
            SELECT 1 FROM ledger_entries d_le 
            JOIN ledger_fields d_lf_from ON d_le.ledger_id = d_lf_from.ledger_id AND d_lf_from.`key` = 'travelDate'
            JOIN ledger_entry_values d_v_from ON d_le.id = d_v_from.entry_id AND d_lf_from.id = d_v_from.field_id
            WHERE d_le.person_id = personnel.id 
            AND d_le.is_archived = false
            AND d_le.ledger_id = 'daily-mission-ledger'
            AND (DATE(d_v_from.value_date) = '{$today}' OR d_v_from.value_string LIKE '{$today}%')
        )";

        $missionSql = function($ledgerId) use ($today) {
            return "EXISTS (
                SELECT 1 FROM ledger_entries m_le 
                JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate')
                JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id
                LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate'
                LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id
                WHERE m_le.person_id = personnel.id 
                AND m_le.ledger_id = '{$ledgerId}'
                AND (DATE(m_v_from.value_date) <= '{$today}' OR (NULLIF(m_v_from.value_string, '') IS NOT NULL AND DATE(NULLIF(m_v_from.value_string, '')) <= '{$today}'))
                AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}')
            )";
        };

        $internalMissionExistsSql = $missionSql('internal-mission-ledger');
        $externalMissionExistsSql = $missionSql('external-mission-ledger');
        $peacekeepingMissionExistsSql = $missionSql('peacekeeping-mission-ledger');

        $internalSecondmentExistsSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND v1.field_id = {$fields['intDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['intDegT']} AND DATE(v2.value_date) < '{$today}'))";
        $externalSecondmentExistsSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND v1.field_id = {$fields['extDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['extDegT']} AND DATE(v2.value_date) < '{$today}'))";
        $foreignSecondmentExistsSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}'))";
        
        $suspensionExistsSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['susT']} AND DATE(v2.value_date) < '{$today}'))";
        $hospitalExistsSql = "EXISTS (SELECT 1 FROM hospitals WHERE hospitals.personnel_id = personnel.id AND DATE(hospitals.start_date) <= '{$today}' AND (hospitals.end_date IS NULL OR DATE(hospitals.end_date) >= '{$today}'))";
        
        $leaveSql = function($ledgerId, $fromField, $toField) use ($fields, $today) {
            return "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = '{$ledgerId}' AND v1.field_id = {$fields[$fromField]} AND v2.field_id = {$fields[$toField]} AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))";
        };

        $annualLeaveExistsSql = $leaveSql('annual-leave-ledger', 'annF', 'annT');
        $emergencyLeaveExistsSql = $leaveSql('emergency-leave-ledger', 'emgF', 'emgT');
        $sickLeaveExistsSql = $leaveSql('sick-leave-ledger', 'sckF', 'sckT');
        $specialLeaveExistsSql = $leaveSql('special-leave-ledger', 'spcF', 'spcT');
        $hajjLeaveExistsSql = "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id JOIN ledger_entry_values v_type ON le.id = v_type.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = 'hajj-umrah-ledger' AND v1.field_id = {$fields['hajjF']} AND v2.field_id = {$fields['hajjT']} AND v_type.field_id = {$fields['hajjType']} AND v_type.value_string = 'omrah' AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))";

        $absenceExistsSql = "EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}')";
        $restExistsSql = "EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}'))";

        $results = $this->activePersonnelQuery($departmentId)
            ->selectRaw("
                COUNT(CASE WHEN {$activeTeamExistsSql} THEN 1 END) as teams,
                COUNT(CASE WHEN {$dailyMissionExistsSql} THEN 1 END) as daily_mission,
                COUNT(CASE WHEN {$internalMissionExistsSql} THEN 1 END) as internal_mission,
                COUNT(CASE WHEN {$externalMissionExistsSql} THEN 1 END) as external_mission,
                COUNT(CASE WHEN {$peacekeepingMissionExistsSql} THEN 1 END) as peacekeeping_mission,
                COUNT(CASE WHEN {$internalSecondmentExistsSql} THEN 1 END) as internal_secondment,
                COUNT(CASE WHEN {$externalSecondmentExistsSql} THEN 1 END) as external_secondment,
                COUNT(CASE WHEN {$foreignSecondmentExistsSql} THEN 1 END) as foreign_secondment,
                COUNT(CASE WHEN {$suspensionExistsSql} THEN 1 END) as suspension,
                COUNT(CASE WHEN {$hospitalExistsSql} THEN 1 END) as hospital,
                COUNT(CASE WHEN {$annualLeaveExistsSql} THEN 1 END) as annual_leave,
                COUNT(CASE WHEN {$emergencyLeaveExistsSql} THEN 1 END) as emergency_leave,
                COUNT(CASE WHEN {$sickLeaveExistsSql} THEN 1 END) as sick_leave,
                COUNT(CASE WHEN {$specialLeaveExistsSql} THEN 1 END) as special_leave,
                COUNT(CASE WHEN {$hajjLeaveExistsSql} THEN 1 END) as hajj_leave,
                COUNT(CASE WHEN {$absenceExistsSql} THEN 1 END) as absent,
                COUNT(CASE WHEN {$restExistsSql} THEN 1 END) as rest
            ")
            ->first();

        if ($results) {
            foreach ($results->toArray() as $cat => $count) {
                $stats[$cat] = (int) $count;
            }
        }

        // Calculate "Actual Present" (At Work) - Total minus anyone who has ANY active status
        $allActiveSql = "(
            {$activeTeamExistsSql} OR {$dailyMissionExistsSql} OR {$internalMissionExistsSql} OR 
            {$externalMissionExistsSql} OR {$peacekeepingMissionExistsSql} OR {$internalSecondmentExistsSql} OR 
            {$externalSecondmentExistsSql} OR {$foreignSecondmentExistsSql} OR {$suspensionExistsSql} OR 
            {$hospitalExistsSql} OR {$annualLeaveExistsSql} OR {$emergencyLeaveExistsSql} OR 
            {$sickLeaveExistsSql} OR {$specialLeaveExistsSql} OR {$hajjLeaveExistsSql} OR 
            {$absenceExistsSql} OR {$restExistsSql}
        )";

        $anyActiveCount = $this->activePersonnelQuery($departmentId)
            ->whereRaw($allActiveSql)
            ->count();

        $stats['actual_present'] = max(0, $stats['total'] - $anyActiveCount);

        return $stats;
    }

    public function fullForce()
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::query()->doesntHaveExternalTransfers();
        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        return Inertia::render('dashboard/FullForce', [
            'ranks' => Rank::all(),
            'departments' => Department::orderByDesc('default')->get(),
            'subdepartments' => SubDepartment::with('parent')->get(),
            'governates' => Governate::all(),
            'personnel_count' => $query->wherePresent()->count(),
            'print_settings' => $defaultDept,
        ]);
    }

    public function drivers(Request $request)
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::doesntHaveExternalTransfers()
            ->where(function ($q) {
                $q->where('is_driver', true)
                    ->orWhereNotNull('license_expiry_date');
            });

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        return Inertia::render('dashboard/Drivers', [
            'ranks' => Rank::all(),
            'departments' => Department::orderByDesc('default')->get(),
            'subdepartments' => SubDepartment::with('parent')->get(),
            'governates' => Governate::all(),
            'personnel_count' => $query->count(),
            'print_settings' => $defaultDept,
            'search' => $request->search,
        ]);
    }

    public function penalties()
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $penaltyLedgers = [
            'minor-penalties-ledger' => 'دفتر الجزاءات الصغرى',
            'major-penalties-ledger' => 'دفتر الجزاءات الكبرى',
        ];

        $penaltiesByType = [];
        $totalPenaltiesCount = 0;

        foreach ($penaltyLedgers as $ledgerId => $ledgerName) {
            $query = LedgerEntry::where('ledger_id', $ledgerId);
            if ($defaultDeptId) {
                $query->whereHas('person', function ($q) use ($defaultDeptId) {
                    $q->where('department_id', $defaultDeptId);
                });
            }
            $count = $query->count();

            $penaltiesByType[] = [
                'ledger_id' => $ledgerId,
                'name' => $ledgerName,
                'count' => $count,
            ];

            $totalPenaltiesCount += $count;
        }

        return Inertia::render('dashboard/penalties/index', [
            'penalties_by_type' => $penaltiesByType,
            'penalties_count' => $totalPenaltiesCount,
            'print_settings' => $defaultDept,
        ]);
    }

    public function weaponsBan()
    {
        $weaponsBanLedgers = [
            'weapons-ban-medical-ledger' => 'ممنوعين من حمل السلاح (طبي)',
            'weapons-ban-criminal-ledger' => 'ممنوعين من حمل السلاح (جنائي)',
            'weapons-ban-political-ledger' => 'ممنوعين من حمل السلاح (سياسي)',
        ];

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $weaponsBanByType = [];
        $totalWeaponsBanCount = 0;
        $today = date('Y-m-d');

        foreach ($weaponsBanLedgers as $ledgerId => $ledgerName) {
            $ledger = LedgerDefinition::with('fields')->find($ledgerId);
            if (!$ledger) {
                $weaponsBanByType[] = ['ledger_id' => $ledgerId, 'name' => $ledgerName, 'count' => 0];
                continue;
            }

            $liftDateField = $ledger->fields->where('key', 'liftDate')->first();
            $today = date('Y-m-d');

            $countQuery = LedgerEntry::where('ledger_id', $ledgerId)
                ->whereIn('id', function ($q) use ($ledgerId) {
                    $q->select(DB::raw('MAX(id)'))
                        ->from('ledger_entries')
                        ->where('ledger_id', $ledgerId)
                        ->whereNotNull('person_id')
                        ->groupBy('person_id');
                });

            if ($defaultDeptId) {
                $countQuery->whereHas('person', function ($q) use ($defaultDeptId) {
                    $q->where('department_id', $defaultDeptId);
                });
            }

            if ($liftDateField) {
                $countQuery->where(function ($q) use ($liftDateField, $today) {
                    $q->whereDoesntHave('values', function ($sub) use ($liftDateField) {
                        $sub->where('field_id', $liftDateField->id);
                    })->orWhereHas('values', function ($sub) use ($liftDateField, $today) {
                        $sub->where('field_id', $liftDateField->id)
                            ->where(function ($val) use ($today) {
                                $val->where(function ($qNull) {
                                    $qNull->whereNull('value_date')
                                        ->where(function ($qStr) {
                                            $qStr->whereNull('value_string')
                                                ->orWhere('value_string', '');
                                        });
                                })
                                    ->orWhere('value_date', '>', $today);
                            });
                    });
                });
            }

            $count = $countQuery->count();

            $weaponsBanByType[] = [
                'ledger_id' => $ledgerId,
                'name' => $ledgerName,
                'count' => $count,
            ];

            $totalWeaponsBanCount += $count;
        }

        return Inertia::render('dashboard/weapons-ban/index', [
            'weapons_ban_by_type' => $weaponsBanByType,
            'weapons_ban_count' => (int) $totalWeaponsBanCount,
            'print_settings' => $defaultDept,
        ]);
    }
}

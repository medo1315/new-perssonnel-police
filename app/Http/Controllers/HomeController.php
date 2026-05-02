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
    public function home()
    {
        return Inertia::render('dashboard/Dashboard', $this->getDashboardProps());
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
        $drivers_total = (clone $personnelQuery)->where(function($q) {
            $q->where('is_driver', true)
              ->orWhereNotNull('license_expiry_date');
        })->count();

        // Count today's leaves by ledger type
        $today = now()->format('Y-m-d');
        $leaveLedgers = $this->leaveLedgerConfigs();
        
        $todayLeaves = [];
        $totalLeavesCount = 0;
        
        foreach ($leaveLedgers as $ledgerId => $ledgerConfig) {
            $count = $this->countActiveLeaveEntries(
                $ledgerId,
                $ledgerConfig['from'],
                $ledgerConfig['to'],
                $today,
                $defaultDeptId
            );

            $todayLeaves[] = [
                'ledger_id' => $ledgerId,
                'name' => $ledgerConfig['name'],
                'count' => $count,
            ];

            $totalLeavesCount += $count;
        }
        
        // Calculate comprehensive statistics
        $statistics = $this->calculateStatistics($today, $defaultDeptId);
        
        // Match only personnel with 20+ years of service by 30-6
        $targetDate = \Illuminate\Support\Carbon::now()->setMonth(6)->setDay(30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'secret-reports-ledger';

        // 1. Get all personnel with 20+ years service by 30-6 (The Pool)
        $vetsPoolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');
        $vetsPool = $vetsPoolQuery->pluck('id');

        // 2. Get the year field ID to check history
        $yearField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'year')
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
            } elseif ($yearField) {
                // Case B: Has history, check if latest is older than current year
                $yearValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                    ->where('field_id', $yearField->id)
                    ->first();

                $currentYear = now()->year;
                if (!$yearValue || (int)$yearValue->value_string < $currentYear) {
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
                ->withCount(['personnels' => function($q) {
                    $q->doesntHaveExternalTransfers();
                }])
                ->get();

            // Helper to get recursive IDs from the collection (much faster than DB calls)
            $getRecursiveIds = function($parentId, $collection) use (&$getRecursiveIds) {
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
                    'breakdown' => $allSubDepts->where('parent_id', $sub->id)->map(function($child) use ($allSubDepts, $getRecursiveIds) {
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

        // Fix for external transfers ledger count: Include people who HAVE external transfers
        $externalTransferLedgerId = 'external-departments-transfers-ledger';
        $externalTransfersCount = LedgerEntry::where('ledger_id', $externalTransferLedgerId)
            ->where('is_archived', 0)
            ->whereHas('person', function($q) use ($defaultDeptId) {
                if ($defaultDeptId) {
                    $q->where('department_id', $defaultDeptId);
                }
                // We DON'T call doesntHaveExternalTransfers() here
            })
            ->count();
            
        $ledgersCounts[$externalTransferLedgerId] = $externalTransfersCount;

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
            'hajj-umrah-ledger' => [
                'name' => 'دفتر الحج والعمرة',
                'from' => ['departureDate'],
                'to' => ['returnDate'],
                'statistics_key' => 'hajj_leave',
            ],
        ];
    }

    private function countActiveLeaveEntries(string $ledgerId, array $fromKeys, array $toKeys, string $today, $departmentId = null): int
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

        return LedgerEntry::where('ledger_id', $ledgerId)
            ->whereHas('person', function($q) use ($departmentId) {
                if ($departmentId) {
                    $q->where('department_id', $departmentId);
                }

                $q->doesntHaveExternalTransfers();
            })
            ->whereHas('values', function($q) use ($fromDateFieldIds, $today) {
                $q->whereIn('field_id', $fromDateFieldIds)
                  ->whereDate('value_date', '<=', $today);
            })
            ->whereHas('values', function($q) use ($toDateFieldIds, $today) {
                $q->whereIn('field_id', $toDateFieldIds)
                  ->where(function($sub) use ($today) {
                      $sub->whereDate('value_date', '>=', $today)
                          ->orWhereNull('value_date');
                  });
            })
            ->count();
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
        // Count today's leaves by ledger type (same logic as home method)
        $today = now()->format('Y-m-d');
        
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        
        $leaveLedgers = $this->leaveLedgerConfigs();
        
        $todayLeaves = [];
        $totalLeavesCount = 0;
        
        foreach ($leaveLedgers as $ledgerId => $ledgerConfig) {
            $count = $this->countActiveLeaveEntries(
                $ledgerId,
                $ledgerConfig['from'],
                $ledgerConfig['to'],
                $today,
                $defaultDeptId
            );

            $todayLeaves[] = [
                'ledger_id' => $ledgerId,
                'name' => $ledgerConfig['name'],
                'count' => $count,
            ];

            $totalLeavesCount += $count;
        }
        
        return Inertia::render('dashboard/leaves', [
            'today_leaves_count' => $totalLeavesCount,
            'today_leaves_by_type' => $todayLeaves,
        ]);
    }

    public function evaluation()
    {
        // Get evaluation due personnel (same logic as home method)
        $targetDate = \Illuminate\Support\Carbon::now()->setMonth(6)->setDay(30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'secret-reports-ledger';

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        // 1. Get all personnel with 20+ years service by 30-6 (The Pool)
        $poolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');
        $vetsPool = $poolQuery->pluck('id');

        // 2. Get the year field ID to check history
        $yearField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'year')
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
            } elseif ($yearField) {
                $yearValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                    ->where('field_id', $yearField->id)
                    ->first();

                $currentYear = now()->year;
                if (!$yearValue || (int)$yearValue->value_string < $currentYear) {
                    $eligiblePersonnelIds->push($personId);
                }
            }
        }
        
        return Inertia::render('dashboard/evaluation', [
            'evaluation_due_count' => $eligiblePersonnelIds->count(),
            'ranks' => Rank::all(['id', 'title']),
            'departments' => Department::all(['id', 'name']),
            'subdepartments' => SubDepartment::all(['id', 'name']),
        ]);
    }

    public function evaluationSummary()
    {
        return Inertia::render('dashboard/evaluation-summary', [
            'lastThreeYears' => $this->getEvaluationSummaryYears(),
            'ranks' => Rank::all(['id', 'title']),
            'departments' => Department::all(['id', 'name']),
            'subdepartments' => SubDepartment::all(['id', 'name']),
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
                return $row->sub_dept_name ?: 'غير محدد';
            })
            ->orderColumn('sub_department', 'sub_departments.name $1')
            ->editColumn('hire_date', function ($row) {
                return $row->hire_date ? $row->hire_date->format('Y-m-d') : null;
            })
            ->orderColumn('hire_date', 'personnel.hire_date $1')
            ->filter(function($q) use ($request) {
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

        $personnel = $query
            ->orderBy('personnel.name')
            ->get()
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
        $currentYear = now()->year-1;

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
            ->select([
                'personnel.*',
                'ranks.title as rank_title',
                'departments.name as dept_name',
                'sub_departments.name as sub_dept_name',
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
                        ->whereExists(function($q) use ($yearField, $year) {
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
        $query->where(function($sub) use ($searchTerm) {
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

    private function mapEvaluationSummaryRow($person, array $years): array
    {
        $row = [
            'id' => $person->id,
            'name' => $person->name,
            'police_number' => $person->police_number,
            'rank' => $person->rank_title ?: 'غير محدد',
            'department' => $person->dept_name ?: 'غير محدد',
            'sub_department' => $person->sub_dept_name ?: 'غير محدد',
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
            ->map(function($person) use ($category, $dateFields, $today) {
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
                        ->whereIn('id', function($q) use ($dateFields, $today) {
                            $q->select('entry_id')
                                ->from('ledger_entry_values')
                                ->where('field_id', $dateFields['fromField']->id)
                                ->whereNotNull('value_date')
                                ->where('value_date', '<=', $today);
                        })
                        ->where(function($query) use ($dateFields, $today) {
                            $query->whereIn('id', function($q) use ($dateFields, $today) {
                                $q->select('entry_id')
                                    ->from('ledger_entry_values')
                                    ->where('field_id', $dateFields['toField']->id)
                                    ->where(function($sub) use ($today) {
                                        $sub->where('value_date', '>=', $today)
                                            ->orWhereNull('value_date');
                                    });
                            })
                            ->orWhereNotIn('id', function($q) use ($dateFields) {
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
            $query = Personnel::whereHas('teams', function($q) {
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

            $baseQuery = Personnel::whereIn('id', function($q) use ($ledgerId, $fromFieldIds, $toFieldIds, $today) {
                 $isSecondment = in_array($ledgerId, ['internal-delegation-ledger', 'external-delegation-ledger', 'foreign-ministry-secondment-ledger']);
                 $actualReturnFieldIds = LedgerField::where('ledger_id', $ledgerId)->whereIn('key', ['returnDate', 'returnToWorkDate', 'returnToWork'])->pluck('id');

                 $q->select('person_id')
                     ->from('ledger_entries')
                     ->where('ledger_id', $ledgerId)
                     ->where('is_archived', false) // Priority 1: Not archived
                     ->where(function($qq) use ($fromFieldIds, $today, $isSecondment) {
                         if ($isSecondment) {
                            $qq->whereNotExists(function($sq) use ($fromFieldIds) {
                                $sq->select(DB::raw(1))
                                    ->from('ledger_entry_values')
                                    ->whereColumn('entry_id', 'ledger_entries.id')
                                    ->whereIn('field_id', $fromFieldIds);
                            })->orWhereExists(function($sq) use ($fromFieldIds, $today) {
                                $sq->select(DB::raw(1))
                                    ->from('ledger_entry_values')
                                    ->whereColumn('entry_id', 'ledger_entries.id')
                                    ->whereIn('field_id', $fromFieldIds)
                                    ->where('value_date', '<=', $today);
                            });
                         } else {
                            $qq->whereExists(function($sq) use ($fromFieldIds, $today) {
                                $sq->select(DB::raw(1))
                                    ->from('ledger_entry_values')
                                    ->whereColumn('entry_id', 'ledger_entries.id')
                                    ->whereIn('field_id', $fromFieldIds)
                                    ->where('value_date', '<=', $today);
                            });
                         }
                     });
                     
                 if ($isSecondment) {
                     // For secondments, we only exclude if they have an ACTUAL return date in the past
                     if (!$actualReturnFieldIds->isEmpty()) {
                        $q->where(function($qq) use ($actualReturnFieldIds, $today) {
                            $qq->whereNotExists(function($subq) use ($actualReturnFieldIds) {
                                $subq->select(DB::raw(1))
                                    ->from('ledger_entry_values')
                                    ->whereColumn('entry_id', 'ledger_entries.id')
                                    ->whereIn('field_id', $actualReturnFieldIds);
                            })->orWhereExists(function($subq) use ($actualReturnFieldIds, $today) {
                                $subq->select(DB::raw(1))
                                    ->from('ledger_entry_values')
                                    ->whereColumn('entry_id', 'ledger_entries.id')
                                    ->whereIn('field_id', $actualReturnFieldIds)
                                    ->where('value_date', '>', $today);
                            });
                        });
                     }
                 } else {
                     // Normal logic for leaves/missions
                     $q->where(function($query) use ($toFieldIds, $today) {
                        $query->whereIn('id', function($subQ) use ($toFieldIds, $today) {
                            $subQ->select('entry_id')
                                ->from('ledger_entry_values')
                                ->whereIn('field_id', $toFieldIds)
                                ->where(function($sub) use ($today) {
                                    $sub->where('value_date', '>=', $today)
                                        ->orWhereNull('value_date');
                                });
                        })
                        ->orWhereNotIn('id', function($subQ) use ($toFieldIds) {
                            $subQ->select('entry_id')
                                ->from('ledger_entry_values')
                                ->whereIn('field_id', $toFieldIds);
                        });
                    });
                 }
            })->doesntHaveExternalTransfers();

            if ($defaultDeptId) {
                $baseQuery->where('personnel.department_id', $defaultDeptId);
            }
 
            if ($category === 'internal_mission') {
                $extMission = $this->getPersonnelQueryForCategory('external_mission', $today, $defaultDeptId);
                $peaceMission = $this->getPersonnelQueryForCategory('peacekeeping_mission', $today, $defaultDeptId);
                $dailyMission = $this->getPersonnelQueryForCategory('daily_mission', $today, $defaultDeptId);
                
                $ids = $baseQuery->pluck('id')
                    ->concat($extMission ? $extMission->pluck('id') : [])
                    ->concat($peaceMission ? $peaceMission->pluck('id') : [])
                    ->concat($dailyMission ? $dailyMission->pluck('id') : [])
                    ->unique();
                
                $missionQuery = Personnel::whereIn('id', $ids)->doesntHaveExternalTransfers();
                if ($defaultDeptId) {
                    $missionQuery->where('department_id', $defaultDeptId);
                }
                return $missionQuery;
            }

            if ($category === 'internal_secondment') {
                $extSec = $this->getPersonnelQueryForCategory('external_secondment', $today, $defaultDeptId);
                $forSec = $this->getPersonnelQueryForCategory('foreign_secondment', $today, $defaultDeptId);
                
                $ids = $baseQuery->pluck('id')
                    ->concat($extSec ? $extSec->pluck('id') : [])
                    ->concat($forSec ? $forSec->pluck('id') : [])
                    ->unique();
                
                $sq = Personnel::whereIn('id', $ids)->doesntHaveExternalTransfers();
                if ($defaultDeptId) {
                    $sq->where('department_id', $defaultDeptId);
                }
                return $sq;
            }

            return $baseQuery;
        }

        if ($category === 'daily_mission') {
            $ledgerId = 'daily-mission-ledger';
            $fromField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'travelDate')->first();
            $toField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'returnDate')->first();

            if (!$fromField || !$toField) return null;

            $dmQuery = Personnel::whereIn('id', function($q) use ($ledgerId, $fromField, $toField, $today) {
                 $q->select('person_id')
                    ->from('ledger_entries')
                    ->where('ledger_id', $ledgerId)
                    ->whereIn('id', function($subQ) use ($fromField, $today) {
                        $subQ->select('entry_id')
                            ->from('ledger_entry_values')
                            ->where('field_id', $fromField->id)
                            ->where('value_string', '<=', $today . 'T23:59:59');
                    })
                    ->where(function($query) use ($toField, $today) {
                        $query->whereIn('id', function($subQ) use ($toField, $today) {
                            $subQ->select('entry_id')
                                ->from('ledger_entry_values')
                                ->where('field_id', $toField->id)
                                ->where(function($sub) use ($today) {
                                    $sub->where('value_string', '>=', $today . 'T00:00:00')
                                        ->orWhereNull('value_string');
                                });
                        })
                        ->orWhereNotIn('id', function($subQ) use ($toField) {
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
            
            if (!$returnField) return null;

            $susQuery = Personnel::whereIn('id', function($q) use ($ledgerId, $returnField, $today) {
                 $q->select('person_id')
                    ->from('ledger_entries')
                    ->where('ledger_id', $ledgerId)
                    ->whereNotIn('id', function($subQ) use ($returnField, $today) {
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
            $categories[] = 'daily_mission';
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
        $statistics = $this->calculateStatistics(date('Y-m-d'), $defaultDeptId);
        
        return Inertia::render('dashboard/DistributionReport', [
            'statistics' => $statistics,
            'print_settings' => $defaultDept,
        ]);
    }

    public function evaluationData(Request $request)
    {
        // Get evaluation due personnel IDs
        $targetDate = \Illuminate\Support\Carbon::now()->setMonth(6)->setDay(30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'secret-reports-ledger';

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $vetsPoolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');

        $vetsPool = $vetsPoolQuery->pluck('id');

        $yearField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'year')
            ->first();
        
        $scoreField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'score')
            ->first();

        $evaluationField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'evaluation')
            ->first();
        
        $notesField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'notes')
            ->first();

        $eligiblePersonnelIds = collect([]);
        foreach ($vetsPool as $personId) {
            $latestEntry = LedgerEntry::where('ledger_id', $evaluationLedgerId)
                ->where('person_id', $personId)
                ->orderBy('id', 'desc')
                ->first();

            if (!$latestEntry) {
                $eligiblePersonnelIds->push($personId);
            } elseif ($yearField) {
                $yearValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                    ->where('field_id', $yearField->id)
                    ->first();

                $currentYear = now()->year;
                if (!$yearValue || (int)$yearValue->value_string < $currentYear) {
                    $eligiblePersonnelIds->push($personId);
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
            ->select([
                'personnel.*',
                'ranks.title as rank_title',
                'departments.name as dept_name',
                'sub_departments.name as sub_dept_name'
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

        // Add subqueries for evaluations if the field exists
        if ($yearField && ($scoreField || $evaluationField)) {
            foreach ($lastThreeYears as $year) {
                $fieldToUse = $scoreField ?? $evaluationField;
                // We still use subqueries for the evaluations over years as they are many-to-one
                $query->addSelect([
                    'eval_' . $year => LedgerEntryValue::selectRaw("COALESCE(value_number, value_string)")
                        ->join('ledger_entries', 'ledger_entry_values.entry_id', '=', 'ledger_entries.id')
                        ->where('ledger_entries.ledger_id', $evaluationLedgerId)
                        ->whereColumn('ledger_entries.person_id', 'personnel.id')
                        ->where('ledger_entry_values.field_id', $fieldToUse->id)
                        ->whereExists(function($q) use ($yearField, $year) {
                            $q->select(DB::raw(1))
                              ->from('ledger_entry_values as y_val')
                              ->whereColumn('y_val.entry_id', 'ledger_entries.id')
                              ->where('y_val.field_id', $yearField->id)
                              ->where('y_val.value_string', (string)$year);
                        })
                        ->limit(1)
                ]);
            }
        }

        $dataTable = DataTables::of($query)->addIndexColumn();

        foreach ($lastThreeYears as $year) {
            if ($yearField && ($scoreField || $evaluationField)) {
                $dataTable->editColumn('eval_' . $year, function ($row) use ($year) {
                    $val = $row->{'eval_' . $year};
                    if (is_numeric($val)) {
                        return $val == (int)$val ? (int)$val : (float)$val;
                    }
                    return $val;
                });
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
                return $row->sub_dept_name ?: 'غير محدد';
            })
            ->orderColumn('sub_department', 'sub_departments.name $1')
            ->addColumn('actual_years_of_service', function ($row) {
                if (!$row->hire_date) return 0;
                $diff = $row->hire_date->diff(now());
                return $diff->y . ' سنة و ' . $diff->m . ' شهر و ' . $diff->d . ' يوم';
            })
            ->addColumn('years_of_service_30_6', function ($row) use ($targetDate) {
                if (!$row->hire_date) return 0;
                $diff = $row->hire_date->diff($targetDate);
                return $diff->y . ' سنة و ' . $diff->m . ' شهر و ' . $diff->d . ' يوم';
            })
            ->orderColumn('actual_years_of_service', 'personnel.hire_date $1')
            ->orderColumn('years_of_service_30_6', 'personnel.hire_date $1')
            ->addColumn('decision', function ($row) use ($evaluationLedgerId, $scoreField) {
                if (!$scoreField) return null;
                $latest = LedgerEntry::where('ledger_id', $evaluationLedgerId)->where('person_id', $row->id)->orderBy('id', 'desc')->first();
                if (!$latest) return null;
                $val = LedgerEntryValue::where('entry_id', $latest->id)->where('field_id', $scoreField->id)->first();
                
                if ($val) {
                    $rawNum = $val->value_number;
                    if (is_numeric($rawNum)) {
                        return $rawNum == (int)$rawNum ? (int)$rawNum : (float)$rawNum;
                    }
                    return $val->value_string;
                }
                return null;
            })
            ->addColumn('notes', function ($row) use ($evaluationLedgerId, $notesField) {
                if (!$notesField) return null;
                $latest = LedgerEntry::where('ledger_id', $evaluationLedgerId)->where('person_id', $row->id)->orderBy('id', 'desc')->first();
                if (!$latest) return null;
                $val = LedgerEntryValue::where('entry_id', $latest->id)->where('field_id', $notesField->id)->first();
                return $val ? ($val->value_string ?? ((float)$val->value_number ?: null)) : null;
            })
            ->filter(function($q) use ($request) {
                if ($request->has('search.value') && !empty($request->input('search.value'))) {
                    $searchTerm = $request->input('search.value');
                    $q->where(function($sub) use ($searchTerm) {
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
        $targetDate = \Illuminate\Support\Carbon::now()->setMonth(6)->setDay(30)->startOfDay();
        $twentyYearsAgo = $targetDate->copy()->subYears(20);
        $evaluationLedgerId = 'secret-reports-ledger';

        // 1. Get all personnel with 20+ years service by 30-6 (The Pool)
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $vetsPoolQuery = $this->activePersonnelQuery($defaultDeptId)
            ->where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date');

        $vetsPool = $vetsPoolQuery->pluck('id');

        // 2. Get the year field ID to check history
        $yearField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'year')
            ->first();
        $scoreField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'score')
            ->first();
        $evaluationField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'evaluation')
            ->first();
        $notesField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'notes')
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
            } elseif ($yearField) {
                $yearValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                    ->where('field_id', $yearField->id)
                    ->first();

                $currentYear = now()->year;
                if (!$yearValue || (int)$yearValue->value_string < $currentYear) {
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
            $query->where(function($q) use ($searchTerm) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'personnel.name', $searchTerm);
                $q->orWhere('personnel.police_number', 'like', '%' . $searchTerm . '%');
                $q->orWhere('ranks.title', 'like', '%' . $searchTerm . '%');
                $q->orWhere('departments.name', 'like', '%' . $searchTerm . '%');
                $q->orWhere('sub_departments.name', 'like', '%' . $searchTerm . '%');
            });
        }

        $personnel = $query->get()
            ->map(function ($person) use ($evaluationLedgerId, $lastThreeYears, $scoreField, $evaluationField, $notesField, $yearField, $targetDate) {
                $latestEntry = LedgerEntry::where('ledger_id', $evaluationLedgerId)
                    ->where('person_id', $person->id)
                    ->orderBy('id', 'desc')
                    ->first();
                
                $decision = null;
                $notes = null;

                if ($latestEntry) {
                    if ($scoreField) {
                        $decisionValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                            ->where('field_id', $scoreField->id)
                            ->first();
                        if ($decisionValue) {
                            $rawNum = $decisionValue->value_number;
                            if (is_numeric($rawNum)) {
                                $decision = $rawNum == (int)$rawNum ? (int)$rawNum : (float)$rawNum;
                            } else {
                                $decision = $decisionValue->value_string;
                            }
                        }
                    }
                    if ($notesField) {
                        $notesValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                            ->where('field_id', $notesField->id)
                            ->first();
                        $notes = $notesValue ? ($notesValue->value_string ?? ((float)$notesValue->value_number ?: null)) : null;
                    }
                }

                $evals = [];
                foreach ($lastThreeYears as $year) {
                    $evals['eval_' . $year] = $this->getEvaluationForYear($person->id, $evaluationLedgerId, $year);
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

    private function getEvaluationForYear($personId, $ledgerId, $year) {
        $yearField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'year')->first();
        if (!$yearField) return '-';

        $entry = LedgerEntry::where('ledger_id', $ledgerId)
            ->where('person_id', $personId)
            ->whereHas('values', function($q) use ($yearField, $year) {
                $q->where('field_id', $yearField->id)
                  ->where('value_string', (string)$year);
            })
            ->first();

        if (!$entry) return '-';

        $scoreField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'score')->first();
        if (!$scoreField) {
            $scoreField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'evaluation')->first();
            if (!$scoreField) return 'موجود';
        }

        $val = LedgerEntryValue::where('entry_id', $entry->id)
            ->where('field_id', $scoreField->id)
            ->first();

        if ($val) {
            $rawNum = $val->value_number;
            if (is_numeric($rawNum)) {
                return $rawNum == (int)$rawNum ? (int)$rawNum : (float)$rawNum;
            }
            return $val->value_string ?? '-';
        }
        return '-';
    }

    private function calculateStatistics($today, $departmentId = null)
    {
        // Get personnel IDs for the department scope
        $stats = [
            'total' => $this->activePersonnelQuery($departmentId)->count(),
            'annual_leave' => 0,           // اجازات دورية
            'emergency_leave' => 0,        // اجازات طارئة
            'sick_leave' => 0,             // مرضى
            'special_leave' => 0,          // اجازات خاصة
            'hajj_leave' => 0,             // حج وعمرة
            'rest' => 0,                   // راحات
            'absent' => 0,                 // غياب
            'hospital' => 0,               // مستشفى
            'suspension' => 0,             // ايقاف
            'internal_mission' => 0,       // مأمورية داخلية
            'external_mission' => 0,       // مأمورية خارجية
            'peacekeeping_mission' => 0,   // حفظ السلام
            'internal_secondment' => 0,    // انتداب داخلي
            'external_secondment' => 0,    // انتداب خارجي
            'foreign_secondment' => 0,     // انتداب وزارة خارجية
            'teams' => 0,                  // فرق
            'abroad' => 0,                 // الخارج
            'actual_present' => 0,         // الموجود الفعلي
            'daily_mission' => 0,          // مأمورية يومية
        ];

        // Helper function to count active entries (scoped to department)
        $countActiveEntries = function($ledgerId, $fromKey, $toKey, $isSecondment = false) use ($today, $departmentId) {
            $fromKeys = is_array($fromKey) ? $fromKey : [$fromKey];
            $toKeys = is_array($toKey) ? $toKey : [$toKey];

            $fromFieldIds = LedgerField::where('ledger_id', $ledgerId)->whereIn('key', $fromKeys)->pluck('id');
            $toFieldIds = LedgerField::where('ledger_id', $ledgerId)->whereIn('key', $toKeys)->pluck('id');
            
            if ($fromFieldIds->isEmpty()) return 0;
            
            $query = LedgerEntry::where('ledger_id', $ledgerId)
                ->where('is_archived', false)
                ->whereIn('person_id', $this->activePersonnelIdsQuery($departmentId));
            
            $query->where(function($q) use ($fromFieldIds, $today, $isSecondment) {
                if ($isSecondment) {
                    // For secondments, all non-archived entries are active by definition
                    $q->whereRaw('1=1'); 
                } else {
                    $q->whereHas('values', function($sq) use ($fromFieldIds, $today) {
                        $sq->whereIn('field_id', $fromFieldIds)
                          ->whereNotNull('value_date')
                          ->where('value_date', '<=', $today);
                    });
                }
            });

            // For leaves/missions, we check the toDate. For secondments, we ignore it unless it's an actual return.
            if ($isSecondment) {
                $actualReturnFieldIds = LedgerField::where('ledger_id', $ledgerId)->whereIn('key', ['returnDate', 'returnToWorkDate', 'returnToWork'])->pluck('id');
                
                if (!$actualReturnFieldIds->isEmpty()) {
                    $query->where(function($q) use ($actualReturnFieldIds, $today) {
                        $q->whereDoesntHave('values', function($sq) use ($actualReturnFieldIds) {
                            $sq->whereIn('field_id', $actualReturnFieldIds);
                        })->orWhereHas('values', function($sq) use ($actualReturnFieldIds, $today) {
                            $sq->whereIn('field_id', $actualReturnFieldIds)
                              ->where('value_date', '>', $today);
                        });
                    });
                }
            } else {
                // Normal logic for leaves/missions: check toKey
                $query->where(function($query) use ($toFieldIds, $today) {
                    $query->whereHas('values', function($q) use ($toFieldIds, $today) {
                        $q->whereIn('field_id', $toFieldIds)
                          ->where(function($sub) use ($today) {
                              $sub->where('value_date', '>=', $today)
                                  ->orWhereNull('value_date');
                          });
                    })
                    ->orWhereDoesntHave('values', function($q) use ($toFieldIds) {
                        $q->whereIn('field_id', $toFieldIds);
                    });
                });
            }

            return $query->distinct('person_id')->count('person_id');
        };

        // 1. الاجازات
        foreach ($this->leaveLedgerConfigs() as $ledgerId => $ledgerConfig) {
            $stats[$ledgerConfig['statistics_key']] = $this->countActiveLeaveEntries(
                $ledgerId,
                $ledgerConfig['from'],
                $ledgerConfig['to'],
                $today,
                $departmentId
            );
        }

        // 3. راحات
        $restQuery = Rest::query()->activeOn($today);
        $restQuery->whereIn('personnel_id', $this->activePersonnelIdsQuery($departmentId));
        if ($departmentId) {
            $restQuery->where('department_id', $departmentId);
        }
        $stats['rest'] = $restQuery->distinct('personnel_id')->count('personnel_id');

        // 5. غياب (Today)
        $absenceQuery = Absence::where('date', $today);
        $absenceQuery->whereIn('personnel_id', $this->activePersonnelIdsQuery($departmentId));
        if ($departmentId) {
            $absenceQuery->where('department_id', $departmentId);
        }
        $stats['absent'] = $absenceQuery->distinct('personnel_id')->count('personnel_id');

        // 6. مستشفى (Ongoing)
        $hospitalQuery = Hospital::where('start_date', '<=', $today)
            ->where(function ($q) use ($today) {
                $q->whereNull('end_date')
                    ->orWhere('end_date', '>=', $today);
            });
        $hospitalQuery->whereIn('personnel_id', $this->activePersonnelIdsQuery($departmentId));
        if ($departmentId) {
            $hospitalQuery->where('department_id', $departmentId);
        }
        $stats['hospital'] = $hospitalQuery->distinct('personnel_id')->count('personnel_id');

        // 6. ايقاف
        $returnField = LedgerField::where('ledger_id', 'suspended-personnel-ledger')->where('key', 'returnToWorkDate')->first();
        if ($returnField) {
            $suspQuery = LedgerEntry::where('ledger_id', 'suspended-personnel-ledger')
                ->whereIn('person_id', $this->activePersonnelIdsQuery($departmentId));
            $stats['suspension'] = $suspQuery
                ->whereDoesntHave('values', function($q) use ($returnField, $today) {
                    $q->where('field_id', $returnField->id)
                      ->whereNotNull('value_date')
                      ->where('value_date', '<=', $today);
                })
                ->distinct('person_id')
                ->count('person_id');
        }

        $stats['internal_mission'] = $countActiveEntries('internal-mission-ledger', 'travelDate', 'returnDate');
        $stats['external_mission'] = $countActiveEntries('external-mission-ledger', 'travelDate', 'returnDate');
        $stats['peacekeeping_mission'] = $countActiveEntries('peacekeeping-mission-ledger', 'travelDate', 'returnDate');
        
        // Count daily missions (stored in value_string since they are datetime)
        $dailyLedgerId = 'daily-mission-ledger';
        $dailyFromField = LedgerField::where('ledger_id', $dailyLedgerId)->where('key', 'travelDate')->first();
        $dailyToField = LedgerField::where('ledger_id', $dailyLedgerId)->where('key', 'returnDate')->first();

        if ($dailyFromField && $dailyToField) {
            $dailyQuery = LedgerEntry::where('ledger_id', $dailyLedgerId)
                ->whereIn('person_id', $this->activePersonnelIdsQuery($departmentId));
            $stats['daily_mission'] = $dailyQuery
                ->whereHas('values', function($q) use ($dailyFromField, $today) {
                    $q->where('field_id', $dailyFromField->id)
                      ->where('value_string', '<=', $today . 'T23:59:59');
                })
                ->where(function($query) use ($dailyToField, $today) {
                    $query->whereHas('values', function($q) use ($dailyToField, $today) {
                        $q->where('field_id', $dailyToField->id)
                          ->where(function($sub) use ($today) {
                              $sub->where('value_string', '>=', $today . 'T00:00:00')
                                  ->orWhereNull('value_string');
                          });
                    })
                    ->orWhereDoesntHave('values', function($q) use ($dailyToField) {
                        $q->where('field_id', $dailyToField->id);
                    });
                })
                ->distinct('person_id')
                ->count('person_id');
        }



        // 8. انتداب
        $stats['internal_secondment'] = $countActiveEntries('internal-delegation-ledger', ['delegationFrom', 'departureDate'], ['delegationTo', 'returnDate'], false);
        $stats['external_secondment'] = $countActiveEntries('external-delegation-ledger', ['delegationFrom', 'departureDate'], ['delegationTo', 'returnDate'], false);
        $stats['foreign_secondment'] = $countActiveEntries('foreign-ministry-secondment-ledger', ['secondmentStartDate', 'departureDate'], ['secondmentEndDate', 'returnDate'], false);

        // 9. فرق (الفرق النشطة من موديول الفرق)
        $teamsCount = $this->activePersonnelQuery($departmentId)
            ->whereHas('teams', function($q) {
                $q->where('status', 'active');
            });
        
        $stats['teams'] = $teamsCount->distinct()->count();

        // 10. الخارج
        $stats['abroad'] = 0;

        // 11. الموجود الفعلي (Total minus everything else)
        $stats['actual_present'] = $stats['total'] 
                                  - $stats['annual_leave']
                                  - $stats['emergency_leave']
                                  - $stats['sick_leave']
                                  - $stats['special_leave']
                                  - $stats['hajj_leave']
                                  - $stats['rest']
                                  - $stats['absent']
                                  - $stats['hospital']
                                  - $stats['suspension']
                                  - $stats['internal_mission']
                                  - $stats['external_mission']
                                  - $stats['peacekeeping_mission']
                                  - $stats['daily_mission']
                                  - $stats['internal_secondment']
                                  - $stats['external_secondment']
                                  - $stats['foreign_secondment']
                                  - $stats['teams']

                                  - $stats['abroad'];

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
            'subdepartments' => SubDepartment::all(),
            'governates' => Governate::all(),
            'personnel_count' => $query->count(),
            'print_settings' => $defaultDept,
        ]);
    }

    public function drivers()
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::doesntHaveExternalTransfers()
            ->where(function($q) {
                $q->where('is_driver', true)
                  ->orWhereNotNull('license_expiry_date');
            });

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        return Inertia::render('dashboard/Drivers', [
            'ranks' => Rank::all(),
            'departments' => Department::orderByDesc('default')->get(),
            'subdepartments' => SubDepartment::all(),
            'governates' => Governate::all(),
            'personnel_count' => $query->count(),
            'print_settings' => $defaultDept,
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
                $query->whereHas('person', function($q) use ($defaultDeptId) {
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
            'weapons-ban-political-ledger' => 'ممنوعين من حمل السلاح (احترازي)',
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
                ->whereIn('id', function($q) use ($ledgerId) {
                    $q->select(DB::raw('MAX(id)'))
                        ->from('ledger_entries')
                        ->where('ledger_id', $ledgerId)
                        ->whereNotNull('person_id')
                        ->groupBy('person_id');
                });
            
            if ($defaultDeptId) {
                $countQuery->whereHas('person', function($q) use ($defaultDeptId) {
                    $q->where('department_id', $defaultDeptId);
                });
            }

            if ($liftDateField) {
                $countQuery->where(function($q) use ($liftDateField, $today) {
                    $q->whereDoesntHave('values', function($sub) use ($liftDateField) {
                        $sub->where('field_id', $liftDateField->id);
                    })->orWhereHas('values', function($sub) use ($liftDateField, $today) {
                        $sub->where('field_id', $liftDateField->id)
                           ->where(function($val) use ($today) {
                               $val->where(function($qNull) {
                                   $qNull->whereNull('value_date')
                                         ->where(function($qStr) {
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
            'weapons_ban_count' => (int)$totalWeaponsBanCount,
            'print_settings' => $defaultDept,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use App\Models\Personnel;
use App\Models\Department;
use App\Models\SubDepartment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Yajra\DataTables\Facades\DataTables;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Events\LedgerEntryDeleted;
use App\Support\DashboardTestPermissions;

use App\Traits\HasReminders;

class LedgersController extends Controller
{
    use HasReminders;

    public function index(Request $request)
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        $visibleLedgerIds = $this->getVisibleLedgerIds();

        // Determine filter mode and parameters
        $mode = $request->input('mode', 'year');
        $currentYear = (int) date('Y');
        $year = (int) $request->input('year', $currentYear);
        $from = $request->input('from');
        $to = $request->input('to');
        $fromYear = $request->input('from_year');
        $toYear = $request->input('to_year');

        $ledgers = LedgerDefinition::with(['fields'])->withCount([
            'entries' => function ($q) use ($defaultDeptId, $mode, $year, $from, $to, $fromYear, $toYear) {
                if ($defaultDeptId) {
                    $q->where(function ($sq) use ($defaultDeptId) {
                        $sq->whereHas('person', function ($pq) use ($defaultDeptId) {
                            $pq->where('department_id', $defaultDeptId);

                            // Exclude transferred personnel unless counting for the transfer ledger itself
                            $pq->where(function ($eq) {
                                $eq->whereIn('ledger_entries.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                    ->orWhere(fn($sq2) => $sq2->doesntHaveExternalTransfers());
                            });
                        });
                    });
                }

                // Status precedence filter for vacations
                $today = date('Y-m-d');
                $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($today);
                $q->where(function($sq) use ($higherPrioritySql) {
                    $sq->whereNotExists(function($sq2) use ($higherPrioritySql) {
                        $sq2->selectRaw('1')->from('personnel')
                            ->whereColumn('personnel.id', 'ledger_entries.person_id')
                            ->whereRaw($higherPrioritySql);
                    })->orWhereRaw("ledger_entries.ledger_id NOT IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger', 'hajj-umrah-ledger')");
                });

                // Apply date filtering
                $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
                if ($mode === 'year') {
                    if ($isSqlite) {
                        $q->whereRaw("strftime('%Y', ledger_entries.created_at) = ?", [(string)$year]);
                    } else {
                        $q->whereYear('ledger_entries.created_at', $year);
                    }
                } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                    if ($isSqlite) {
                        $q->whereRaw("strftime('%Y', ledger_entries.created_at) >= ?", [(string)$fromYear])
                          ->whereRaw("strftime('%Y', ledger_entries.created_at) <= ?", [(string)$toYear]);
                    } else {
                        $q->whereRaw('YEAR(ledger_entries.created_at) >= ?', [(int)$fromYear])
                          ->whereRaw('YEAR(ledger_entries.created_at) <= ?', [(int)$toYear]);
                    }
                } elseif ($mode === 'range' && $from && $to) {
                    $q->whereDate('ledger_entries.created_at', '>=', $from)
                      ->whereDate('ledger_entries.created_at', '<=', $to);
                }
            }
        ])
            ->when(
                $visibleLedgerIds !== [],
                fn($query) => $query->whereIn('id', $visibleLedgerIds),
                fn($query) => $query->whereRaw('1 = 0'),
            )
            ->get();

        $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
        $yearExpr = $isSqlite ? "strftime('%Y', created_at)" : "YEAR(created_at)";
        $dbYears = LedgerEntry::selectRaw("DISTINCT {$yearExpr} as year")
            ->pluck('year')
            ->map(fn($y) => (int) $y)
            ->filter(fn($y) => $y > 0)
            ->toArray();

        $availableYears = range(2000, $currentYear);
        foreach ($dbYears as $y) {
            if (!in_array($y, $availableYears)) {
                $availableYears[] = $y;
            }
        }
        rsort($availableYears);

        return Inertia::render('dashboard/ledgers/grid', [
            'ledgers' => $ledgers,
            'filters' => [
                'mode' => $mode,
                'year' => $year,
                'from' => $from,
                'to' => $to,
                'from_year' => $fromYear,
                'to_year' => $toYear,
            ],
            'available_years' => $availableYears,
        ]);
    }

    public function all(Request $request)
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        $visibleLedgerIds = $this->getVisibleLedgerIds();

        if ($visibleLedgerIds === []) {
            return DataTables::of(collect())->make(true);
        }

        $query = LedgerDefinition::with([
            'fields' => function ($q) {
                $q->orderBy('sort_order');
            }
        ])->withCount([
                    'entries' => function ($q) use ($defaultDeptId) {
                        if ($defaultDeptId) {
                            $q->where(function ($sq) use ($defaultDeptId) {
                                $sq->whereHas('person', function ($pq) use ($defaultDeptId) {
                                    $pq->where('department_id', $defaultDeptId);

                                    // Exclude transferred personnel unless counting for the transfer ledger itself
                                    $pq->where(function ($eq) {
                                        $eq->whereIn('ledger_entries.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                            ->orWhere(fn($sq2) => $sq2->doesntHaveExternalTransfers());
                                    });
                                });
                            });
                        }

                        // Status precedence filter for vacations
                        $today = date('Y-m-d');
                        $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($today);
                        $q->where(function($sq) use ($higherPrioritySql) {
                            $sq->whereNotExists(function($sq2) use ($higherPrioritySql) {
                                $sq2->selectRaw('1')->from('personnel')
                                    ->whereColumn('personnel.id', 'ledger_entries.person_id')
                                    ->whereRaw($higherPrioritySql);
                            })->orWhereRaw("ledger_entries.ledger_id NOT IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger', 'hajj-umrah-ledger')");
                        });
                    }
                ])->whereIn('id', $visibleLedgerIds);

        // Apply search filter
        if ($request->has('search.value') && !empty($request->input('search.value'))) {
            $searchTerm = $request->input('search.value');
            $query->where(function ($q) use ($searchTerm) {
                $q->where('name', 'LIKE', '%' . $searchTerm . '%')
                    ->orWhere('id', 'LIKE', '%' . $searchTerm . '%')
                    ->orWhere('description', 'LIKE', '%' . $searchTerm . '%')
                    ->orWhere('category', 'LIKE', '%' . $searchTerm . '%');
            });
        }

        return DataTables::of($query)->make(true);
    }

    public function viewLedger(Request $request, $id)
    {
        $this->authorizeDashboardLedgerPageAccess((string) $id);

        if ($id === 'cultural-parade-ledger') {
            return redirect()->route('cultural-parade.index', request()->query());
        }

        if ($id === 'complaints-ledger' && !request()->routeIs('reports.complaints')) {
            return redirect()->route('reports.complaints', request()->query());
        }

        if ($id === 'judicial-follow-up-ledger' && !request()->routeIs('reports.judicial')) {
            return redirect()->route('reports.judicial', request()->query());
        }

        $ledger = LedgerDefinition::with([
            'fields' => function ($q) {
                $q->orderBy('sort_order');
            }
        ])->findOrFail($id);

        $mode = $request->input('mode', 'year');
        $currentYear = (int) date('Y');
        $year = (int) $request->input('year', $currentYear);
        $from = $request->input('from');
        $to = $request->input('to');
        $fromYear = $request->input('from_year');
        $toYear = $request->input('to_year');

        $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
        $yearExpr = $isSqlite ? "strftime('%Y', created_at)" : "YEAR(created_at)";
        $dbYears = LedgerEntry::where('ledger_id', $id)
            ->selectRaw("DISTINCT {$yearExpr} as year")
            ->pluck('year')
            ->map(fn($y) => (int) $y)
            ->filter(fn($y) => $y > 0)
            ->toArray();

        $availableYears = range(2000, $currentYear);
        foreach ($dbYears as $y) {
            if (!in_array($y, $availableYears)) {
                $availableYears[] = $y;
            }
        }
        rsort($availableYears);

        return Inertia::render('dashboard/ledgers/view', [
            'ledger' => $ledger,
            'bannedLedgerIds' => \App\Models\Personnel::BANNED_LEDGER_IDS,
            'filters' => [
                'mode' => $mode,
                'year' => $year,
                'from' => $from,
                'to' => $to,
                'from_year' => $fromYear,
                'to_year' => $toYear,
            ],
            'available_years' => $availableYears,
        ]);
    }

    public function categoryView(Request $request, $category)
    {
        $category = urldecode($category);
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        $visibleLedgerIds = $this->getVisibleLedgerIds();

        // Determine filter mode and parameters
        $mode = $request->input('mode', 'year');
        $currentYear = (int) date('Y');
        $year = (int) $request->input('year', $currentYear);
        $from = $request->input('from');
        $to = $request->input('to');
        $fromYear = $request->input('from_year');
        $toYear = $request->input('to_year');

        // Get ledgers in this category
        $ledgers = LedgerDefinition::with(['fields'])
            ->withCount([
                'entries' => function ($q) use ($defaultDeptId, $mode, $year, $from, $to, $fromYear, $toYear) {
                    if ($defaultDeptId) {
                        $q->where(function ($sq) use ($defaultDeptId) {
                            $sq->whereHas('person', function ($pq) use ($defaultDeptId) {
                                $pq->where('department_id', $defaultDeptId);

                                // Exclude transferred personnel unless counting for the transfer ledger itself
                                $pq->where(function ($eq) {
                                    $eq->whereIn('ledger_entries.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                        ->orWhere(fn($sq2) => $sq2->doesntHaveExternalTransfers());
                                });
                            });
                        });
                    }

                    // Status precedence filter for vacations
                    $today = date('Y-m-d');
                    $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($today);
                    $q->where(function($sq) use ($higherPrioritySql) {
                        $sq->whereNotExists(function($sq2) use ($higherPrioritySql) {
                            $sq2->selectRaw('1')->from('personnel')
                                ->whereColumn('personnel.id', 'ledger_entries.person_id')
                                ->whereRaw($higherPrioritySql);
                        })->orWhereRaw("ledger_entries.ledger_id NOT IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger', 'hajj-umrah-ledger')");
                    });

                    // Apply date filtering
                    $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
                    if ($mode === 'year') {
                        if ($isSqlite) {
                            $q->whereRaw("strftime('%Y', ledger_entries.created_at) = ?", [(string)$year]);
                        } else {
                            $q->whereYear('ledger_entries.created_at', $year);
                        }
                    } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                        if ($isSqlite) {
                            $q->whereRaw("strftime('%Y', ledger_entries.created_at) >= ?", [(string)$fromYear])
                              ->whereRaw("strftime('%Y', ledger_entries.created_at) <= ?", [(string)$toYear]);
                        } else {
                            $q->whereRaw('YEAR(ledger_entries.created_at) >= ?', [(int)$fromYear])
                              ->whereRaw('YEAR(ledger_entries.created_at) <= ?', [(int)$toYear]);
                        }
                    } elseif ($mode === 'range' && $from && $to) {
                        $q->whereDate('ledger_entries.created_at', '>=', $from)
                          ->whereDate('ledger_entries.created_at', '<=', $to);
                    }
                }
            ])
            ->when(
                $visibleLedgerIds !== [],
                fn($query) => $query->whereIn('id', $visibleLedgerIds),
                fn($query) => $query->whereRaw('1 = 0'),
            )
            ->where(function ($q) use ($category) {
                $q->where('category', $category);

                if ($category === 'عام') {
                    $q->orWhereNull('category')->orWhere('category', '');
                }
            })
            ->get();

        abort_if($ledgers->isEmpty(), 403);

        // Get all categories for navigation
        $allLedgers = LedgerDefinition::withCount([
            'entries' => function ($q) use ($defaultDeptId, $mode, $year, $from, $to, $fromYear, $toYear) {
                if ($defaultDeptId) {
                    $q->where(function ($sq) use ($defaultDeptId) {
                        $sq->whereHas('person', function ($pq) use ($defaultDeptId) {
                            $pq->where('department_id', $defaultDeptId);

                            // Exclude transferred personnel unless counting for the transfer ledger itself
                            $pq->where(function ($eq) {
                                $eq->whereIn('ledger_entries.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                    ->orWhere(fn($sq2) => $sq2->doesntHaveExternalTransfers());
                            });
                        });
                    });
                }

                // Apply date filtering to navigation counts too
                $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
                if ($mode === 'year') {
                    if ($isSqlite) {
                        $q->whereRaw("strftime('%Y', ledger_entries.created_at) = ?", [(string)$year]);
                    } else {
                        $q->whereYear('ledger_entries.created_at', $year);
                    }
                } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                    if ($isSqlite) {
                        $q->whereRaw("strftime('%Y', ledger_entries.created_at) >= ?", [(string)$fromYear])
                          ->whereRaw("strftime('%Y', ledger_entries.created_at) <= ?", [(string)$toYear]);
                    } else {
                        $q->whereRaw('YEAR(ledger_entries.created_at) >= ?', [(int)$fromYear])
                          ->whereRaw('YEAR(ledger_entries.created_at) <= ?', [(int)$toYear]);
                    }
                } elseif ($mode === 'range' && $from && $to) {
                    $q->whereDate('ledger_entries.created_at', '>=', $from)
                      ->whereDate('ledger_entries.created_at', '<=', $to);
                }
            }
        ])
            ->when(
                $visibleLedgerIds !== [],
                fn($query) => $query->whereIn('id', $visibleLedgerIds),
                fn($query) => $query->whereRaw('1 = 0'),
            )
            ->get();
        $categories = $allLedgers->groupBy(function ($ledger) {
            return $ledger->category ?: 'عام';
        })->map(function ($group, $catName) {
            return [
                'name' => $catName,
                'count' => $group->count(),
                'entries' => $group->sum('entries_count'),
            ];
        })->values();

        $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
        $yearExpr = $isSqlite ? "strftime('%Y', created_at)" : "YEAR(created_at)";
        $dbYears = LedgerEntry::selectRaw("DISTINCT {$yearExpr} as year")
            ->pluck('year')
            ->map(fn($y) => (int) $y)
            ->filter(fn($y) => $y > 0)
            ->toArray();

        $availableYears = range(2000, $currentYear);
        foreach ($dbYears as $y) {
            if (!in_array($y, $availableYears)) {
                $availableYears[] = $y;
            }
        }
        rsort($availableYears);

        return Inertia::render('dashboard/ledgers/category', [
            'ledgers' => $ledgers,
            'category' => $category,
            'categories' => $categories,
            'filters' => [
                'mode' => $mode,
                'year' => $year,
                'from' => $from,
                'to' => $to,
                'from_year' => $fromYear,
                'to_year' => $toYear,
            ],
            'available_years' => $availableYears,
        ]);
    }

    public function getLedgerStatusCounts(Request $request, $id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $today = date('Y-m-d');

            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;

            // Active Query
            $activeQuery = LedgerEntry::where('ledger_id', $id);
            // Archive Query
            $archiveQuery = LedgerEntry::where('ledger_id', $id);

            // Special handling for Weapons Ban ledgers to match HomeController logic
            if (in_array($id, ['weapons-ban-medical-ledger', 'weapons-ban-criminal-ledger', 'weapons-ban-political-ledger'])) {
                $liftDateField = $ledger->fields->where('key', 'liftDate')->first();
                $countQuery = LedgerEntry::where('ledger_id', $id)
                    ->whereIn('id', function ($q) use ($id) {
                        $q->select(DB::raw('MAX(id)'))
                            ->from('ledger_entries')
                            ->where('ledger_id', $id)
                            ->whereNotNull('person_id')
                            ->groupBy('person_id');
                    });

                if ($request->has('person_id') && !empty($request->input('person_id'))) {
                    $countQuery->where('person_id', $request->input('person_id'));
                }
                    
                $rankCategoryId = $request->input('rank_category_id');

            if ($defaultDeptId && !$request->has('department_id') && !$request->has('sub_department_id')) {
                $countQuery->where(function ($q) use ($defaultDeptId) {
                    $q->whereHas('person', function ($pq) use ($defaultDeptId) {
                        $pq->where('department_id', $defaultDeptId);
                    })->orWhereNull('person_id');
                });
            }

            if ($request->has('department_id') && !empty($request->input('department_id'))) {
                $deptId = (int) $request->input('department_id');
                $countQuery->whereHas('person', function($q) use ($deptId) {
                    $q->where('department_id', $deptId);
                });
            } else if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
                $subDeptId = (int) $request->input('sub_department_id');
                $subDeptIds = SubDepartment::getRecursiveIds($subDeptId);
                $countQuery->whereHas('person', function($q) use ($subDeptIds) {
                    $q->whereIn('sub_department_id', $subDeptIds);
                });
            }

            if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
                $rankId = (int) $request->input('rank_id');
                $countQuery->whereHas('person', function($q) use ($rankId) {
                    $q->where('rank_id', $rankId);
                });
            }

            if ($request->has('governorate_id') && !empty($request->input('governorate_id'))) {
                $govId = (int) $request->input('governorate_id');
                $countQuery->whereHas('person', function($q) use ($govId) {
                    $q->where('governorate_id', $govId);
                });
            }

            if (!in_array($id, Personnel::BANNED_LEDGER_IDS) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                $countQuery->where(function ($q) {
                    $q->whereNull('person_id')
                        ->orWhereNotExists(function ($sub) {
                            $sub->selectRaw('1')
                                ->from('ledger_entries as ext_trans')
                                ->whereColumn('ext_trans.person_id', 'ledger_entries.person_id')
                                ->whereIn('ext_trans.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                ->where('ext_trans.is_archived', false);
                        });
                });
            }

            if (!empty($rankCategoryId)) {
                $countQuery->whereHas('person', function($q) use ($rankCategoryId) {
                    $q->whereHas('rank', function($rq) use ($rankCategoryId) {
                        $rq->where('rank_category_id', $rankCategoryId);
                    });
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
                
                $activeCount = $countQuery->count();
                $totalCount = LedgerEntry::where('ledger_id', $id)->count();
                
                return response()->json([
                    'success' => true,
                    'active' => $activeCount,
                    'archive' => $totalCount - $activeCount,
                    'total' => $totalCount
                ]);
            }

            $rankCategoryId = $request->input('rank_category_id');

            // Apply default department filter only if no specific department/sub-department is requested
            if ($defaultDeptId && !$request->has('department_id') && !$request->has('sub_department_id')) {
                $activeQuery->where(function ($q) use ($defaultDeptId) {
                    $q->whereHas('person', function ($pq) use ($defaultDeptId) {
                        $pq->where('department_id', $defaultDeptId);
                    })->orWhereNull('person_id');
                });
                $archiveQuery->where(function ($q) use ($defaultDeptId) {
                    $q->whereHas('person', function ($pq) use ($defaultDeptId) {
                        $pq->where('department_id', $defaultDeptId);
                    })->orWhereNull('person_id');
                });
            }

            // Apply personnel-related filters using whereHas for perfect consistency with stats
            if ($request->has('department_id') && !empty($request->input('department_id'))) {
                $deptId = (int) $request->input('department_id');
                $activeQuery->whereHas('person', function($q) use ($deptId) {
                    $q->where('department_id', $deptId);
                });
                $archiveQuery->whereHas('person', function($q) use ($deptId) {
                    $q->where('department_id', $deptId);
                });
            } else if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
                $subDeptId = (int) $request->input('sub_department_id');
                $subDeptIds = SubDepartment::getRecursiveIds($subDeptId);
                $activeQuery->whereHas('person', function($q) use ($subDeptIds) {
                    $q->whereIn('sub_department_id', $subDeptIds);
                });
                $archiveQuery->whereHas('person', function($q) use ($subDeptIds) {
                    $q->whereIn('sub_department_id', $subDeptIds);
                });
            }

            if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
                $rankId = (int) $request->input('rank_id');
                $activeQuery->whereHas('person', function($q) use ($rankId) {
                    $q->where('rank_id', $rankId);
                });
                $archiveQuery->whereHas('person', function($q) use ($rankId) {
                    $q->where('rank_id', $rankId);
                });
            }

            if ($request->has('governorate_id') && !empty($request->input('governorate_id'))) {
                $govId = (int) $request->input('governorate_id');
                $activeQuery->whereHas('person', function($q) use ($govId) {
                    $q->where('governorate_id', $govId);
                });
                $archiveQuery->whereHas('person', function($q) use ($govId) {
                    $q->where('governorate_id', $govId);
                });
            }

            // Apply external transfer filter unless specifically viewing one person
            // OR if we are currently viewing the external transfers ledger itself
            if (!in_array($id, Personnel::BANNED_LEDGER_IDS) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                $activeQuery->where(function ($q) {
                    $q->whereNull('person_id')
                        ->orWhereNotExists(function ($sub) {
                            $sub->selectRaw('1')
                                ->from('ledger_entries as ext_trans')
                                ->whereColumn('ext_trans.person_id', 'ledger_entries.person_id')
                                ->whereIn('ext_trans.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                ->where('ext_trans.is_archived', false);
                        });
                });
                $archiveQuery->where(function ($q) {
                    $q->whereNull('person_id')
                        ->orWhereNotExists(function ($sub) {
                            $sub->selectRaw('1')
                                ->from('ledger_entries as ext_trans')
                                ->whereColumn('ext_trans.person_id', 'ledger_entries.person_id')
                                ->whereIn('ext_trans.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                ->where('ext_trans.is_archived', false);
                        });
                });
            }

            if (!empty($rankCategoryId)) {
                $activeQuery->whereHas('person', function($q) use ($rankCategoryId) {
                    $q->whereHas('rank', function($rq) use ($rankCategoryId) {
                        $rq->where('rank_category_id', $rankCategoryId);
                    });
                });
                $archiveQuery->whereHas('person', function($q) use ($rankCategoryId) {
                    $q->whereHas('rank', function($rq) use ($rankCategoryId) {
                        $rq->where('rank_category_id', $rankCategoryId);
                    });
                });
            }

            // Exclude personnel with higher priority statuses for vacation ledgers
            if (\App\Helpers\PersonnelHelper::isVacationLedger($id)) {
                $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($today);
                $activeQuery->whereNotExists(function($sq) use ($higherPrioritySql) {
                    $sq->selectRaw('1')
                       ->from('personnel')
                       ->whereColumn('personnel.id', 'ledger_entries.person_id')
                       ->whereRaw($higherPrioritySql);
                });
                $archiveQuery->whereNotExists(function($sq) use ($higherPrioritySql) {
                    $sq->selectRaw('1')
                       ->from('personnel')
                       ->whereColumn('personnel.id', 'ledger_entries.person_id')
                       ->whereRaw($higherPrioritySql);
                });
            }

            // Active vs Archive Logic
            $activeQuery->where('is_archived', false);
            if ($this->usesDateDrivenArchiveLedger($ledger)) {
                $autoArchiveExistsSql = $this->getDateDrivenArchiveExistsSql($ledger, $today);
                if ($autoArchiveExistsSql) {
                    $activeQuery->whereRaw("NOT {$autoArchiveExistsSql}");
                    
                    $archiveQuery->where(function ($q) use ($autoArchiveExistsSql) {
                        $q->where('is_archived', true)
                            ->orWhereRaw($autoArchiveExistsSql);
                    });
                } else {
                    $archiveQuery->where('is_archived', true);
                }
            } else {
                $archiveQuery->where('is_archived', true);
            }

            return response()->json([
                'success' => true,
                'active' => $activeQuery->count(),
                'archive' => $archiveQuery->count(),
                'total' => $activeQuery->count() + $archiveQuery->count()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function getEntriesCount(Request $request, $id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $query = LedgerEntry::query()->where('ledger_id', $id);
            $today = date('Y-m-d');

            // Apply date filters
            $mode = $request->input('mode', 'all');
            $year = (int) $request->input('year');
            $from = $request->input('from');
            $to = $request->input('to');
            $fromYear = $request->input('from_year');
            $toYear = $request->input('to_year');

            $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
            if ($mode === 'year' && $year) {
                if ($isSqlite) {
                    $query->whereRaw("strftime('%Y', ledger_entries.created_at) = ?", [(string)$year]);
                } else {
                    $query->whereYear('ledger_entries.created_at', $year);
                }
            } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                if ($isSqlite) {
                    $query->whereRaw("strftime('%Y', ledger_entries.created_at) >= ?", [(string)$fromYear])
                          ->whereRaw("strftime('%Y', ledger_entries.created_at) <= ?", [(string)$toYear]);
                } else {
                    $query->whereRaw('YEAR(ledger_entries.created_at) >= ?', [(int)$fromYear])
                          ->whereRaw('YEAR(ledger_entries.created_at) <= ?', [(int)$toYear]);
                }
            } elseif ($mode === 'range' && $from && $to) {
                $query->whereDate('ledger_entries.created_at', '>=', $from)
                      ->whereDate('ledger_entries.created_at', '<=', $to);
            }

            // Exclude personnel with higher priority statuses for vacation ledgers
            if (\App\Helpers\PersonnelHelper::isVacationLedger($id)) {
                $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($today);
                $query->whereNotExists(function($sq) use ($higherPrioritySql) {
                    $sq->selectRaw('1')
                       ->from('personnel')
                       ->whereColumn('personnel.id', 'ledger_entries.person_id')
                       ->whereRaw($higherPrioritySql);
                });
            }

            if ($request->has('person_id') && !empty($request->input('person_id'))) {
                $pid = $request->input('person_id');
                if ($id === 'cultural-parade-ledger') {
                    $participantsFieldId = DB::table('ledger_fields')->where('ledger_id', 'cultural-parade-ledger')->where('key', 'participants')->value('id');
                    if ($participantsFieldId) {
                        $query->where(function ($q) use ($pid, $participantsFieldId) {
                            $q->where('person_id', $pid)
                                ->orWhereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$participantsFieldId} AND (JSON_CONTAINS(v.value_json, '{\"value\": " . (int) $pid . "}') OR JSON_CONTAINS(v.value_json, '{\"value\": \"" . $pid . "\"}'))");
                        });
                    } else {
                        $query->where('person_id', $pid);
                    }
                } else {
                    $query->where('person_id', $pid);
                }
            }

            $status = $request->input('status');
            if ($this->usesDateDrivenArchiveLedger($ledger)) {
                $today = date('Y-m-d');
                $autoArchiveExistsSql = $this->getDateDrivenArchiveExistsSql($ledger, $today);

                if ($status === 'archive') {
                    if ($autoArchiveExistsSql) {
                        $query->where(function ($q) use ($autoArchiveExistsSql) {
                            $q->where('is_archived', true)
                                ->orWhereRaw($autoArchiveExistsSql);
                        });
                    } else {
                        $query->where('is_archived', true);
                    }
                } elseif ($status !== 'all') {
                    $query->where('is_archived', false);

                    if ($autoArchiveExistsSql) {
                        $query->whereRaw("NOT {$autoArchiveExistsSql}");
                    }
                }
            } else {
                if ($status === 'archive') {
                    $query->where('is_archived', true);
                } elseif ($status !== 'all') {
                    $query->where('is_archived', false);
                }
            }

            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;
            $rankCategoryId = $request->input('rank_category_id');

            // Apply default department filter only if no specific department/sub-department is requested
            if ($defaultDeptId && !$request->has('department_id') && !$request->has('sub_department_id')) {
                $query->where(function ($q) use ($defaultDeptId) {
                    $q->whereHas('person', function ($pq) use ($defaultDeptId) {
                        $pq->where('department_id', $defaultDeptId);
                    })->orWhereNull('person_id');
                });
            }

            // Apply personnel-related filters using whereHas for perfect consistency with stats
            if ($request->has('department_id') && !empty($request->input('department_id'))) {
                $deptId = (int) $request->input('department_id');
                $query->whereHas('person', function($q) use ($deptId) {
                    $q->where('department_id', $deptId);
                });
            } else if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
                $subDeptId = (int) $request->input('sub_department_id');
                $subDeptIds = SubDepartment::getRecursiveIds($subDeptId);
                $query->whereHas('person', function($q) use ($subDeptIds) {
                    $q->whereIn('sub_department_id', $subDeptIds);
                });
            }

            if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
                $rankId = (int) $request->input('rank_id');
                $query->whereHas('person', function($q) use ($rankId) {
                    $q->where('rank_id', $rankId);
                });
            }

            if ($request->has('governorate_id') && !empty($request->input('governorate_id'))) {
                $govId = (int) $request->input('governorate_id');
                $query->whereHas('person', function($q) use ($govId) {
                    $q->where('governorate_id', $govId);
                });
            }

            // Apply external transfer filter unless specifically viewing one person
            // OR if we are currently viewing the external transfers ledger itself
            if (!in_array($id, Personnel::BANNED_LEDGER_IDS) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                $query->where(function ($q) {
                    $q->whereNull('person_id')
                        ->orWhereNotExists(function ($sub) {
                            $sub->selectRaw('1')
                                ->from('ledger_entries as ext_trans')
                                ->whereColumn('ext_trans.person_id', 'ledger_entries.person_id')
                                ->whereIn('ext_trans.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                ->where('ext_trans.is_archived', false);
                        });
                });
            }

            if (!empty($rankCategoryId)) {
                $query->whereHas('person', function($q) use ($rankCategoryId) {
                    $q->whereHas('rank', function($rq) use ($rankCategoryId) {
                        $rq->where('rank_category_id', $rankCategoryId);
                    });
                });
            }

            // Apply field filters (Optimized with subqueries)
            if ($request->has('field_filters')) {
                $fieldFilters = $request->input('field_filters');
                if (is_string($fieldFilters))
                    $fieldFilters = json_decode($fieldFilters, true);

                if (is_array($fieldFilters)) {
                    foreach ($fieldFilters as $fieldKey => $value) {
                        if ($value === null || $value === '')
                            continue;
                        $field = $ledger->fields->where('key', $fieldKey)->first();
                        if (!$field)
                            continue;

                        $column = match (strtolower((string) $field->type)) {
                            'number', 'currency', 'float', 'integer' => 'value_number',
                            'date' => 'value_date',
                            'boolean' => 'value_boolean',
                            'attachment' => 'value_json',
                            default => 'value_string',
                        };

                        if (in_array($field->type, ['date', 'datetime']) && is_string($value)) {
                            $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$field->id} AND v.{$column} LIKE ?)", [$value . '%']);
                        } else {
                            $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$field->id} AND v.{$column} = ?)", [$value]);
                        }
                    }
                }
            }

            // Filter by active_today
            if ($request->has('active_today') && $request->input('active_today') == 'true') {
                $todayDate = date('Y-m-d');

                // Special handling for daily missions: show only entries where travelDate = today
                if ($id === 'daily-mission-ledger') {
                    $travelDateField = $ledger->fields->where('key', 'travelDate')->first();
                    if ($travelDateField) {
                        $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$travelDateField->id} AND (v.value_date = '{$todayDate}' OR (v.value_string IS NOT NULL AND v.value_string != '' AND v.value_string LIKE '{$todayDate}%')))");
                    }
                } else {
                    $fieldPairs = [
                        ['delegationFrom', 'delegationTo'],
                        ['secondmentStartDate', 'secondmentEndDate'],
                        ['fromDate', 'toDate'],
                        ['durationFrom', 'durationTo'],
                        ['absenceDate', 'returnDate'],
                        ['diseaseReportingDate', 'returnToWorkDate'],
                        ['travelDate', 'returnDate'],
                        ['startDate', 'endDate'],
                        ['basicTrainingFrom', 'basicTrainingTo'],
                    ];

                    foreach ($fieldPairs as [$fromKey, $toKey]) {
                        $f = $ledger->fields->where('key', $fromKey)->first();
                        $t = $ledger->fields->where('key', $toKey)->first();
                        if ($f) {
                            $fromFieldId = $f->id;
                            $toFieldId = $t ? $t->id : null;

                            // 1. Check Start Date (From)
                            $query->where(function($q) use ($fromFieldId, $todayDate) {
                                $q->whereNotExists(function($sq) use ($fromFieldId) {
                                    $sq->selectRaw('1')
                                      ->from('ledger_entry_values')
                                      ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                      ->where('ledger_entry_values.field_id', $fromFieldId);
                                })->orWhereExists(function($sq) use ($fromFieldId, $todayDate) {
                                    $sq->selectRaw('1')
                                      ->from('ledger_entry_values')
                                      ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                      ->where('ledger_entry_values.field_id', $fromFieldId)
                                      ->where(function($ssq) use ($todayDate) {
                                          $ssq->whereNotNull('value_date')->where('value_date', '<=', $todayDate)
                                             ->orWhere(function($sssq) use ($todayDate) {
                                                 $sssq->whereNotNull('value_string')->where('value_string', '!=', '')->where('value_string', '<=', $todayDate . 'T23:59:59');
                                             });
                                      });
                                });
                            });

                            // 2. Check End Date (To) if exists
                            if ($toFieldId) {
                                $query->where(function($q) use ($toFieldId, $todayDate) {
                                    $q->whereNotExists(function($sq) use ($toFieldId) {
                                        $sq->selectRaw('1')
                                          ->from('ledger_entry_values')
                                          ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                          ->where('ledger_entry_values.field_id', $toFieldId);
                                    })->orWhereExists(function($sq) use ($toFieldId, $todayDate) {
                                        $sq->selectRaw('1')
                                          ->from('ledger_entry_values')
                                          ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                          ->where('ledger_entry_values.field_id', $toFieldId)
                                          ->where(function($ssq) use ($todayDate) {
                                              $ssq->whereNull('value_date')
                                                 ->orWhere('value_date', '>=', $todayDate)
                                                 ->orWhere(function($sssq) use ($todayDate) {
                                                     $sssq->whereNotNull('value_string')->where('value_string', '!=', '')->where('value_string', '>=', $todayDate . 'T00:00:00');
                                                 });
                                          });
                                    });
                                });
                            }
                            break;
                        }
                    }
                }
            }

            // Special handling for Weapons Ban ledgers — only for ACTIVE tab
            if ($status !== 'archive' && $status !== 'all' && in_array($id, ['weapons-ban-medical-ledger', 'weapons-ban-criminal-ledger', 'weapons-ban-political-ledger'])) {
                $liftDateField = $ledger->fields->where('key', 'liftDate')->first();
                $countQuery = LedgerEntry::where('ledger_id', $id)
                    ->whereIn('id', function ($q) use ($id) {
                        $q->select(DB::raw('MAX(id)'))
                            ->from('ledger_entries')
                            ->where('ledger_id', $id)
                            ->whereNotNull('person_id')
                            ->groupBy('person_id');
                    });

                if ($request->has('person_id') && !empty($request->input('person_id'))) {
                    $countQuery->where('person_id', $request->input('person_id'));
                }

                $rankCategoryId = $request->input('rank_category_id');

                if ($defaultDeptId && !$request->has('department_id') && !$request->has('sub_department_id')) {
                    $countQuery->where(function ($q) use ($defaultDeptId) {
                        $q->whereHas('person', function ($pq) use ($defaultDeptId) {
                            $pq->where('department_id', $defaultDeptId);
                        })->orWhereNull('person_id');
                    });
                }

                if ($request->has('department_id') && !empty($request->input('department_id'))) {
                    $deptId = (int) $request->input('department_id');
                    $countQuery->whereHas('person', function($q) use ($deptId) {
                        $q->where('department_id', $deptId);
                    });
                } else if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
                    $subDeptId = (int) $request->input('sub_department_id');
                    $subDeptIds = SubDepartment::getRecursiveIds($subDeptId);
                    $countQuery->whereHas('person', function($q) use ($subDeptIds) {
                        $q->whereIn('sub_department_id', $subDeptIds);
                    });
                }

                if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
                    $rankId = (int) $request->input('rank_id');
                    $countQuery->whereHas('person', function($q) use ($rankId) {
                        $q->where('rank_id', $rankId);
                    });
                }

                if ($request->has('governorate_id') && !empty($request->input('governorate_id'))) {
                    $govId = (int) $request->input('governorate_id');
                    $countQuery->whereHas('person', function($q) use ($govId) {
                        $q->where('governorate_id', $govId);
                    });
                }

                if (!in_array($id, Personnel::BANNED_LEDGER_IDS) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                    $countQuery->where(function ($q) {
                        $q->whereNull('person_id')
                            ->orWhereNotExists(function ($sub) {
                                $sub->selectRaw('1')
                                    ->from('ledger_entries as ext_trans')
                                    ->whereColumn('ext_trans.person_id', 'ledger_entries.person_id')
                                    ->whereIn('ext_trans.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                    ->where('ext_trans.is_archived', false);
                            });
                    });
                }

                if (!empty($rankCategoryId)) {
                    $countQuery->whereHas('person', function($q) use ($rankCategoryId) {
                        $q->whereHas('rank', function($rq) use ($rankCategoryId) {
                            $rq->where('rank_category_id', $rankCategoryId);
                        });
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
            } else {
                $count = $query->count();
            }

            $maxSerialQuery = LedgerEntry::where('ledger_id', $id);
            if ($defaultDeptId) {
                $maxSerialQuery->where(function ($q) use ($defaultDeptId) {
                    $q->whereHas('person', function ($pq) use ($defaultDeptId) {
                        $pq->where('department_id', $defaultDeptId);
                    })->orWhereNull('person_id');
                });
            }
            $maxSerial = $maxSerialQuery->max('serial_number') ?? 0;

            $evaluationStats = null;
            if ($id === 'secret-reports-ledger' && $request->has('person_id') && !empty($request->input('person_id'))) {
                $pid = $request->input('person_id');
                $evaluationField = DB::table('ledger_fields')->where('ledger_id', 'secret-reports-ledger')->where('key', 'evaluation')->first();
                if ($evaluationField) {
                    $evalVals = DB::table('ledger_entries')
                        ->join('ledger_entry_values', 'ledger_entries.id', '=', 'ledger_entry_values.entry_id')
                        ->where('ledger_entries.ledger_id', 'secret-reports-ledger')
                        ->where('ledger_entries.person_id', $pid)
                        ->where('ledger_entry_values.field_id', $evaluationField->id)
                        ->pluck('ledger_entry_values.value_string');

                    $stats = [
                        'excellent' => 0,
                        'good' => 0,
                        'average' => 0,
                        'belowAverage' => 0,
                        'weak' => 0,
                        'total' => 0
                    ];
                    foreach ($evalVals as $val) {
                        $val = (string)$val;
                        if (str_contains($val, 'ممتاز')) {
                            $stats['excellent']++;
                        } elseif (str_contains($val, 'جيد جداً') || str_contains($val, 'جيد')) {
                            $stats['good']++;
                        } elseif (str_contains($val, 'دون المتوسط')) {
                            $stats['belowAverage']++;
                        } elseif (str_contains($val, 'متوسط')) {
                            $stats['average']++;
                        } elseif (str_contains($val, 'ضعيف')) {
                            $stats['weak']++;
                        }
                    }
                    $stats['total'] = count($evalVals);
                    $evaluationStats = $stats;
                }
            }

            $response = [
                'success' => true,
                'count' => $count,
                'nextSerialNumber' => $maxSerial + 1,
            ];
            if ($evaluationStats !== null) {
                $response['evaluation_stats'] = $evaluationStats;
            }

            return response()->json($response);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'count' => 0
            ], 500);
        }
    }

    public function getMultipleLedgersCounts(Request $request)
    {
        try {
            $ledgerIds = $request->input('ledger_ids', []);
            if (is_string($ledgerIds)) $ledgerIds = json_decode($ledgerIds, true);
            
            if (empty($ledgerIds)) {
                return response()->json(['success' => true, 'counts' => []]);
            }

            $counts = [];
            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;
            $todayDate = date('Y-m-d');

            foreach ($ledgerIds as $id) {
                // Check access for each ledger
                if (!$this->checkDashboardLedgerReadAccess((string) $id)) {
                    $counts[$id] = 0;
                    continue;
                }

                $ledger = LedgerDefinition::with('fields')->find($id);
                if (!$ledger) {
                    $counts[$id] = 0;
                    continue;
                }

                $query = LedgerEntry::query()->where('ledger_id', $id);

                // Exclude personnel with higher priority statuses for vacation ledgers
                if (\App\Helpers\PersonnelHelper::isVacationLedger($id)) {
                    $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($todayDate);
                    $query->whereNotExists(function($sq) use ($higherPrioritySql) {
                        $sq->selectRaw('1')
                           ->from('personnel')
                           ->whereColumn('personnel.id', 'ledger_entries.person_id')
                           ->whereRaw($higherPrioritySql);
                    });
                }

                // Apply Archive filter (active by default if not specified)
                $status = $request->input('status', 'active');
                if ($this->usesDateDrivenArchiveLedger($ledger)) {
                    $autoArchiveExistsSql = $this->getDateDrivenArchiveExistsSql($ledger, $todayDate);
                    if ($status === 'archive') {
                        if ($autoArchiveExistsSql) {
                            $query->where(function ($q) use ($autoArchiveExistsSql) {
                                $q->where('is_archived', true)->orWhereRaw($autoArchiveExistsSql);
                            });
                        } else {
                            $query->where('is_archived', true);
                        }
                    } elseif ($status !== 'all') {
                        $query->where('is_archived', false);
                        if ($autoArchiveExistsSql) {
                            $query->whereRaw("NOT {$autoArchiveExistsSql}");
                        }
                    }
                } else {
                    if ($status === 'archive') {
                        $query->where('is_archived', true);
                    } elseif ($status !== 'all') {
                        $query->where('is_archived', false);
                    }
                }

                // Apply filters (department, sub-department, rank, governorate)
                if ($request->has('department_id') && !empty($request->input('department_id'))) {
                    $deptId = (int) $request->input('department_id');
                    $query->whereHas('person', function($q) use ($deptId) {
                        $q->where('department_id', $deptId);
                    });
                } else if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
                    $subDeptId = (int) $request->input('sub_department_id');
                    $subDeptIds = SubDepartment::getRecursiveIds($subDeptId);
                    $query->whereHas('person', function($q) use ($subDeptIds) {
                        $q->whereIn('sub_department_id', $subDeptIds);
                    });
                } else if ($defaultDeptId) {
                    $query->where(function ($q) use ($defaultDeptId, $request, $id) {
                        $q->whereHas('person', function ($pq) use ($defaultDeptId, $request, $id) {
                            $pq->where('department_id', $defaultDeptId);
                            if (!in_array($id, Personnel::BANNED_LEDGER_IDS) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                                $pq->doesntHaveExternalTransfers();
                            }
                        });
                    });
                }

                if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
                    $rankId = (int) $request->input('rank_id');
                    $query->whereHas('person', function($q) use ($rankId) {
                        $q->where('rank_id', $rankId);
                    });
                }

                if ($request->has('governorate_id') && !empty($request->input('governorate_id'))) {
                    $govId = (int) $request->input('governorate_id');
                    $query->whereHas('person', function($q) use ($govId) {
                        $q->where('governorate_id', $govId);
                    });
                }

                // Apply active_today filter
                if ($request->has('active_today') && $request->input('active_today') == 'true') {
                    if ($id === 'daily-mission-ledger') {
                        $travelDateField = $ledger->fields->where('key', 'travelDate')->first();
                        if ($travelDateField) {
                            $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$travelDateField->id} AND (v.value_date = '{$todayDate}' OR (v.value_string IS NOT NULL AND v.value_string != '' AND v.value_string LIKE '{$todayDate}%')))");
                        }
                    } else {
                        $fieldPairs = [
                            ['delegationFrom', 'delegationTo'], ['secondmentStartDate', 'secondmentEndDate'],
                            ['fromDate', 'toDate'], ['durationFrom', 'durationTo'],
                            ['absenceDate', 'returnDate'], ['diseaseReportingDate', 'returnToWorkDate'],
                            ['travelDate', 'returnDate'], ['startDate', 'endDate'],
                            ['basicTrainingFrom', 'basicTrainingTo'],
                        ];
                        foreach ($fieldPairs as [$fromKey, $toKey]) {
                            $f = $ledger->fields->where('key', $fromKey)->first();
                            $t = $ledger->fields->where('key', $toKey)->first();
                            if ($f) {
                                $fromFieldId = $f->id;
                                $toFieldId = $t ? $t->id : null;
                                $query->where(function($q) use ($fromFieldId, $todayDate) {
                                    $q->whereNotExists(function($sq) use ($fromFieldId) {
                                        $sq->selectRaw('1')->from('ledger_entry_values')->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')->where('ledger_entry_values.field_id', $fromFieldId);
                                    })->orWhereExists(function($sq) use ($fromFieldId, $todayDate) {
                                        $sq->selectRaw('1')->from('ledger_entry_values')->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')->where('ledger_entry_values.field_id', $fromFieldId)->where(function($ssq) use ($todayDate) {
                                            $ssq->whereNotNull('value_date')->where('value_date', '<=', $todayDate)->orWhere(function($sssq) use ($todayDate) {
                                                $sssq->whereNotNull('value_string')->where('value_string', '!=', '')->where('value_string', '<=', $todayDate . 'T23:59:59');
                                            });
                                        });
                                    });
                                });
                                if ($toFieldId) {
                                    $query->where(function($q) use ($toFieldId, $todayDate) {
                                        $q->whereNotExists(function($sq) use ($toFieldId) {
                                            $sq->selectRaw('1')->from('ledger_entry_values')->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')->where('ledger_entry_values.field_id', $toFieldId);
                                        })->orWhereExists(function($sq) use ($toFieldId, $todayDate) {
                                            $sq->selectRaw('1')->from('ledger_entry_values')->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')->where('ledger_entry_values.field_id', $toFieldId)->where(function($ssq) use ($todayDate) {
                                                $ssq->whereNull('value_date')->orWhere('value_date', '>=', $todayDate)->orWhere(function($sssq) use ($todayDate) {
                                                    $sssq->whereNotNull('value_string')->where('value_string', '!=', '')->where('value_string', '>=', $todayDate . 'T00:00:00');
                                                });
                                            });
                                        });
                                    });
                                }
                                break;
                            }
                        }
                    }
                }

                $counts[$id] = $query->count();
            }

            return response()->json([
                'success' => true,
                'counts' => $counts
            ]);
        } catch (\Exception $e) {
            \Log::error($e);
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Check if user can read ledger data.
     */
    private function checkDashboardLedgerReadAccess($id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }

    public function getEntries(Request $request, $id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with(['fields' => function ($q) {
                $q->orderBy('sort_order'); }])->findOrFail($id);
            $today = date('Y-m-d');

            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;
            $rankCategoryId = $request->input('rank_category_id');

            // Build Base Query with Joins for Speed (Person data often needed for sorting/searching)
            $secondaryStatusSql = \App\Helpers\PersonnelHelper::secondaryStatusSql($today, true);
            $query = LedgerEntry::query()
                ->where('ledger_id', $id)
                ->with(['reminder' => function($q) {
                    $q->where('user_id', auth()->id());
                }])
                ->leftJoin('personnel', 'ledger_entries.person_id', '=', 'personnel.id')
                ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
                ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
                ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
                ->leftJoin('sub_departments as parent_sub_departments', 'sub_departments.parent_id', '=', 'parent_sub_departments.id')
                ->select(
                    'ledger_entries.*', 
                    'personnel.name as person_name', 
                    'personnel.police_number as person_police_number', 
                    'ranks.title as person_rank_title', 
                    'departments.name as person_department_name', 
                    'sub_departments.name as person_sub_department_name',
                    'parent_sub_departments.name as person_parent_sub_department_name',
                    'personnel.id as person_id_main',
                    DB::raw("{$secondaryStatusSql} as person_secondary_status"),
                    DB::raw("(" . \App\Helpers\PersonnelHelper::secondaryStatusUrlSql($today) . ") as person_secondary_status_url")
                );

            // Apply date filters
            $mode = $request->input('mode', 'all');
            $year = (int) $request->input('year');
            $from = $request->input('from');
            $to = $request->input('to');
            $fromYear = $request->input('from_year');
            $toYear = $request->input('to_year');

            $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
            if ($mode === 'year' && $year) {
                if ($isSqlite) {
                    $query->whereRaw("strftime('%Y', ledger_entries.created_at) = ?", [(string)$year]);
                } else {
                    $query->whereYear('ledger_entries.created_at', $year);
                }
            } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                if ($isSqlite) {
                    $query->whereRaw("strftime('%Y', ledger_entries.created_at) >= ?", [(string)$fromYear])
                          ->whereRaw("strftime('%Y', ledger_entries.created_at) <= ?", [(string)$toYear]);
                } else {
                    $query->whereRaw('YEAR(ledger_entries.created_at) >= ?', [(int)$fromYear])
                          ->whereRaw('YEAR(ledger_entries.created_at) <= ?', [(int)$toYear]);
                }
            } elseif ($mode === 'range' && $from && $to) {
                $query->whereDate('ledger_entries.created_at', '>=', $from)
                      ->whereDate('ledger_entries.created_at', '<=', $to);
            }

            // Exclude personnel with higher priority statuses for vacation ledgers - REMOVED per user request
            /*
            if (\App\Helpers\PersonnelHelper::isVacationLedger($id) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($today);
                // Replace 'personnel.id' with 'p_hp.id' to match the subquery alias
                $higherPrioritySqlForSubquery = str_replace('personnel.id', 'p_hp.id', $higherPrioritySql);
                $query->whereNotExists(function($sq) use ($higherPrioritySqlForSubquery) {
                    $sq->selectRaw('1')
                       ->from('personnel as p_hp')
                       ->whereColumn('p_hp.id', 'ledger_entries.person_id')
                       ->whereRaw($higherPrioritySqlForSubquery);
                });
            }
            */

            // Apply default department filter only if no specific department/sub-department is requested
            if ($defaultDeptId && !$request->has('department_id') && !$request->has('sub_department_id')) {
                $query->where(function ($q) use ($defaultDeptId) {
                    $q->where('personnel.department_id', $defaultDeptId)
                        ->orWhereNull('ledger_entries.person_id');
                });
            }

            // Apply personnel-related filters using whereHas for perfect consistency with stats
            if ($request->has('department_id') && !empty($request->input('department_id'))) {
                $deptId = (int) $request->input('department_id');
                $query->whereHas('person', function($q) use ($deptId) {
                    $q->where('department_id', $deptId);
                });
            } else if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
                $subDeptId = (int) $request->input('sub_department_id');
                $subDeptIds = SubDepartment::getRecursiveIds($subDeptId);
                $query->whereHas('person', function($q) use ($subDeptIds) {
                    $q->whereIn('sub_department_id', $subDeptIds);
                });
            }



            if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
                $rankId = (int) $request->input('rank_id');
                $query->whereHas('person', function($q) use ($rankId) {
                    $q->where('rank_id', $rankId);
                });
            }

            if ($request->has('governorate_id') && !empty($request->input('governorate_id'))) {
                $govId = (int) $request->input('governorate_id');
                $query->whereHas('person', function($q) use ($govId) {
                    $q->where('governorate_id', $govId);
                });
            }

            // Apply external transfer filter unless specifically viewing one person
            // OR if we are currently viewing the external transfers ledger itself
            if (!in_array($id, Personnel::BANNED_LEDGER_IDS) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                $query->where(function ($q) {
                    $q->whereNull('ledger_entries.person_id')
                        ->orWhereNotExists(function ($sub) {
                            $sub->selectRaw('1')
                                ->from('ledger_entries as ext_trans')
                                ->whereColumn('ext_trans.person_id', 'ledger_entries.person_id')
                                ->whereIn('ext_trans.ledger_id', Personnel::BANNED_LEDGER_IDS)
                                ->where('ext_trans.is_archived', false);
                        });
                });
            }

            if (!empty($rankCategoryId)) {
                $query->where('ranks.rank_category_id', $rankCategoryId);
            }

            // Filter by highlight ID if provided
            if ($request->has('highlight') && !empty($request->input('highlight'))) {
                $query->where('ledger_entries.id', $request->input('highlight'));
            }

            // 1. Removed Dynamic Column Subqueries (N+1) to improve performance
            // We will fetch these values in bulk after the initial query


            $status = $request->input('status');
            $today = date('Y-m-d');

            if ($this->usesDateDrivenArchiveLedger($ledger)) {
                $autoArchiveExistsSql = $this->getDateDrivenArchiveExistsSql($ledger, $today);

                if ($status === 'archive') {
                    if ($autoArchiveExistsSql) {
                        $query->where(function ($q) use ($autoArchiveExistsSql) {
                            $q->where('ledger_entries.is_archived', true)
                                ->orWhereRaw($autoArchiveExistsSql);
                        });
                    } else {
                        $query->where('ledger_entries.is_archived', true);
                    }
                } elseif ($status !== 'all') {
                    $query->where('ledger_entries.is_archived', false);

                    if ($autoArchiveExistsSql) {
                        $query->whereRaw("NOT {$autoArchiveExistsSql}");
                    }
                }
            } else {
                if ($status === 'archive') {
                    $query->where('ledger_entries.is_archived', true);
                } elseif ($status !== 'all') {
                    $query->where('ledger_entries.is_archived', false);
                }
            }

            // Filter by active_today (Robust version)
            if ($request->has('active_today') && $request->input('active_today') == 'true') {
                if ($id === 'daily-mission-ledger') {
                    $travelDateField = $ledger->fields->where('key', 'travelDate')->first();
                    if ($travelDateField) {
                        $query->whereExists(function($q) use ($travelDateField, $today) {
                            $q->selectRaw('1')
                              ->from('ledger_entry_values')
                              ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                              ->where('ledger_entry_values.field_id', $travelDateField->id)
                              ->where(function($sq) use ($today) {
                                  $sq->where('value_date', $today)
                                     ->orWhere('value_string', 'like', $today . '%');
                              });
                        });
                    }
                } else {
                    $fieldPairs = [
                        ['delegationFrom', 'delegationTo'],
                        ['secondmentStartDate', 'secondmentEndDate'],
                        ['fromDate', 'toDate'],
                        ['durationFrom', 'durationTo'],
                        ['absenceDate', 'returnDate'],
                        ['diseaseReportingDate', 'returnToWorkDate'],
                        ['travelDate', 'returnDate'],
                        ['startDate', 'endDate'],
                        ['basicTrainingFrom', 'basicTrainingTo'],
                    ];

                    $foundPair = false;
                    foreach ($fieldPairs as [$fromKey, $toKey]) {
                        $f = $ledger->fields->where('key', $fromKey)->first();
                        $t = $ledger->fields->where('key', $toKey)->first();

                        if ($f) {
                            $fromFieldId = $f->id;
                            $toFieldId = $t ? $t->id : null;
                            $foundPair = true;

                            // 1. Check Start Date (From)
                            $query->where(function($q) use ($fromFieldId, $today) {
                                // Either has no start date OR start date is <= today
                                $q->whereNotExists(function($sq) use ($fromFieldId) {
                                    $sq->selectRaw('1')
                                      ->from('ledger_entry_values')
                                      ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                      ->where('ledger_entry_values.field_id', $fromFieldId);
                                })->orWhereExists(function($sq) use ($fromFieldId, $today) {
                                    $sq->selectRaw('1')
                                      ->from('ledger_entry_values')
                                      ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                      ->where('ledger_entry_values.field_id', $fromFieldId)
                                      ->where(function($ssq) use ($today) {
                                          $ssq->whereNotNull('value_date')->where('value_date', '<=', $today)
                                             ->orWhere(function($sssq) use ($today) {
                                                 $sssq->whereNotNull('value_string')->where('value_string', '!=', '')->where('value_string', '<=', $today . 'Z');
                                             });
                                      });
                                });
                            });

                            // 2. Check End Date (To) if exists
                            if ($toFieldId) {
                                $query->where(function($q) use ($toFieldId, $today) {
                                    // Either has no end date OR end date is >= today
                                    $q->whereNotExists(function($sq) use ($toFieldId) {
                                        $sq->selectRaw('1')
                                          ->from('ledger_entry_values')
                                          ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                          ->where('ledger_entry_values.field_id', $toFieldId);
                                    })->orWhereExists(function($sq) use ($toFieldId, $today) {
                                        $sq->selectRaw('1')
                                          ->from('ledger_entry_values')
                                          ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                          ->where('ledger_entry_values.field_id', $toFieldId)
                                          ->where(function($ssq) use ($today) {
                                              $ssq->whereNull('value_date')
                                                 ->orWhere('value_date', '>=', $today)
                                                 ->orWhere(function($sssq) use ($today) {
                                                     $sssq->whereNotNull('value_string')->where('value_string', '!=', '')->where('value_string', '>=', $today);
                                                 });
                                          });
                                    });
                                });
                            }
                            
                            // 3. Special check for training/teams: result must be empty
                            if (str_contains($id, 'training') || str_contains($id, 'teams')) {
                                $resField = $ledger->fields->where('key', 'result')->first();
                                if ($resField) {
                                    $query->whereNotExists(function($sq) use ($resField) {
                                        $sq->selectRaw('1')
                                          ->from('ledger_entry_values')
                                          ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                          ->where('ledger_entry_values.field_id', $resField->id)
                                          ->whereNotNull('value_string')
                                          ->where('value_string', '!=', '');
                                    });
                                }
                            }
                            break;
                        }
                    }
                }
            }

            // Filter by person_id
            if ($request->has('person_id') && !empty($request->input('person_id'))) {
                $pid = $request->input('person_id');
                if ($id === 'cultural-parade-ledger') {
                    $participantsFieldId = DB::table('ledger_fields')->where('ledger_id', 'cultural-parade-ledger')->where('key', 'participants')->value('id');
                    if ($participantsFieldId) {
                        $query->where(function ($q) use ($pid, $participantsFieldId) {
                            $q->where('ledger_entries.person_id', $pid)
                                ->orWhereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$participantsFieldId} AND (JSON_CONTAINS(v.value_json, '{\"value\": " . (int) $pid . "}') OR JSON_CONTAINS(v.value_json, '{\"value\": \"" . $pid . "\"}')))");
                        });
                    } else {
                        $query->where('ledger_entries.person_id', $pid);
                    }
                } elseif ($id === 'incentive-bonuses-ledger') {
                    // For incentive bonuses + person filter
                    $query->where('ledger_entries.person_id', $pid);

                    // If show_all is requested (e.g. for history popup), don't aggregate
                    if (!$request->has('show_all')) {
                        $bonusDateField = $ledger->fields->where('key', 'bonusGrantDate')->first();
                        if ($bonusDateField) {
                            $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
                            $yearFn = $isSqlite ? "strftime('%Y', v2.value_date)" : "YEAR(v2.value_date)";
                            $concatFn = $isSqlite ? "GROUP_CONCAT({$yearFn}, ' - ')" : "GROUP_CONCAT({$yearFn} ORDER BY v2.value_date ASC SEPARATOR ' - ')";

                            $query->selectRaw("(SELECT {$concatFn} 
                                                FROM ledger_entries le2 
                                                JOIN ledger_entry_values v2 ON le2.id = v2.entry_id 
                                                WHERE le2.ledger_id = 'incentive-bonuses-ledger' 
                                                AND le2.person_id = {$pid}
                                                AND v2.field_id = {$bonusDateField->id}) as bonus_history");

                            $query->selectRaw("(SELECT COUNT(*) 
                                                FROM ledger_entries le2 
                                                JOIN ledger_entry_values v2 ON le2.id = v2.entry_id 
                                                WHERE le2.ledger_id = 'incentive-bonuses-ledger' 
                                                AND le2.person_id = {$pid}
                                                AND v2.field_id = {$bonusDateField->id}) as bonus_count");

                            // Show ONLY the latest entry (one row per person) when grouping
                            $query->whereIn('ledger_entries.id', function ($sub) use ($id, $pid) {
                                $sub->selectRaw('MAX(id)')
                                    ->from('ledger_entries')
                                    ->where('ledger_id', $id)
                                    ->where('person_id', $pid);
                            });
                        }
                    }
                } else {
                    $query->where('ledger_entries.person_id', $pid);
                }
            } elseif ($id === 'incentive-bonuses-ledger' && !$request->has('active_today')) {
                // SPECIAL GROUPING: Show only one row per person with aggregated history
                $bonusDateField = $ledger->fields->where('key', 'bonusGrantDate')->first();
                if ($bonusDateField) {
                    $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
                    $yearFn = $isSqlite ? "strftime('%Y', v2.value_date)" : "YEAR(v2.value_date)";
                    $concatFn = $isSqlite ? "GROUP_CONCAT({$yearFn}, ' - ')" : "GROUP_CONCAT({$yearFn} ORDER BY v2.value_date ASC SEPARATOR ' - ')";

                    // Subquery to get consolidated history
                    $query->selectRaw("(SELECT {$concatFn} 
                                        FROM ledger_entries le2 
                                        JOIN ledger_entry_values v2 ON le2.id = v2.entry_id 
                                        WHERE le2.ledger_id = 'incentive-bonuses-ledger' 
                                        AND (le2.person_id = ledger_entries.person_id OR (le2.person_id IS NULL AND le2.id = ledger_entries.id))
                                        AND v2.field_id = {$bonusDateField->id}) as bonus_history");

                    $query->selectRaw("(SELECT COUNT(*) 
                                        FROM ledger_entries le2 
                                        JOIN ledger_entry_values v2 ON le2.id = v2.entry_id 
                                        WHERE le2.ledger_id = 'incentive-bonuses-ledger' 
                                        AND (le2.person_id = ledger_entries.person_id OR (le2.person_id IS NULL AND le2.id = ledger_entries.id))
                                        AND v2.field_id = {$bonusDateField->id}) as bonus_count");

                    // Filter to show ONLY the latest entry for each distinct person/individual
                    $query->whereIn('ledger_entries.id', function ($sub) use ($id) {
                        $sub->selectRaw('MAX(id)')
                            ->from('ledger_entries')
                            ->where('ledger_id', $id)
                            ->groupBy(DB::raw('COALESCE(person_id, id)'));
                    });
                }
            }

            // Apply dynamic field filters (Using subqueries for WHERE to avoid alias issues in DataTables count)
            if ($request->has('field_filters')) {
                $fieldFilters = $request->input('field_filters');
                if (is_string($fieldFilters))
                    $fieldFilters = json_decode($fieldFilters, true);

                if (is_array($fieldFilters)) {
                    foreach ($fieldFilters as $fieldKey => $value) {
                        if ($value === null || $value === '')
                            continue;
                        $field = $ledger->fields->where('key', $fieldKey)->first();
                        if (!$field)
                            continue;

                        $valCol = match (strtolower((string) $field->type)) {
                            'number', 'currency', 'float', 'integer' => 'value_number',
                            'date' => 'value_date',
                            'boolean' => 'value_boolean',
                            'attachment' => 'value_json',
                            default => 'value_string',
                        };

                        $subQuery = "(SELECT {$valCol} FROM ledger_entry_values WHERE entry_id = ledger_entries.id AND field_id = {$field->id} LIMIT 1)";

                        if ($value === 'IS_EMPTY') {
                            if ($valCol === 'value_string') {
                                $query->whereRaw("({$subQuery} IS NULL OR {$subQuery} = '')");
                            } else {
                                $query->whereRaw("({$subQuery} IS NULL)");
                            }
                        } elseif ($value === 'IS_NOT_EMPTY') {
                            if ($valCol === 'value_string') {
                                $query->whereRaw("({$subQuery} IS NOT NULL AND {$subQuery} != '')");
                            } else {
                                $query->whereRaw("({$subQuery} IS NOT NULL)");
                            }
                        } else {
                            if (in_array($field->type, ['string', 'text', 'select'])) {
                                \App\Helpers\ArabicHelper::wrapSearchQuery($query, DB::raw($subQuery), $value);
                            } elseif (in_array($field->type, ['date', 'datetime']) && is_string($value)) {
                                $query->whereRaw("{$subQuery} LIKE ?", [$value . '%']);
                            } else {
                                $query->whereRaw("{$subQuery} = ?", [$value]);
                            }
                        }
                    }
                }
            }

            // Search Logic - Standardized with PersonController@all
            $searchTerm = $request->input('q') ?? $request->input('search.value');
            if (is_array($searchTerm))
                $searchTerm = $searchTerm['value'] ?? null;

            if (!empty($searchTerm)) {
                $pattern = \App\Helpers\ArabicHelper::getRegexPattern($searchTerm);
                $query->where(function ($q) use ($searchTerm, $pattern, $ledger) {
                    $q->where('personnel.name', 'REGEXP', $pattern)
                        ->orWhere('personnel.police_number', 'LIKE', "%{$searchTerm}%")
                        ->orWhere('ledger_entries.serial_number', 'LIKE', "%{$searchTerm}%")
                        ->orWhere('ranks.title', 'REGEXP', $pattern)
                        ->orWhere('sub_departments.name', 'REGEXP', $pattern);

                    // Search dynamic string fields via EXISTS query
                    foreach ($ledger->fields as $field) {
                        if (in_array($field->type, ['string', 'text', 'select'])) {
                            $q->orWhereExists(function ($sub) use ($field, $pattern) {
                                $sub->select(DB::raw(1))
                                    ->from('ledger_entry_values')
                                    ->whereColumn('entry_id', 'ledger_entries.id')
                                    ->where('field_id', $field->id)
                                    ->where('value_string', 'REGEXP', $pattern);
                            });
                        }
                    }
                });
            }

            $dataTable = DataTables::of($query)
                ->filter(function () {}, true)  // Search handled manually above; suppress DataTables auto-filter
                ->addIndexColumn()
                ->addColumn('serialNumber', fn($entry) => $entry->serial_number)
                ->addColumn('notes', fn($entry) => $entry->notes)
                ->addColumn('personId', fn($entry) => $entry->person_id)
                ->addColumn('fullName', function($entry) {
                    return $entry->person_name ?? '-';
                })
                ->addColumn('rank', function($entry) {
                    return $entry->person_rank_title ?? '-';
                })
                ->addColumn('policeNumber', function($entry) {
                    return $entry->person_police_number ?? '-';
                })
                ->addColumn('workUnit', function($entry) use ($id) {
                    $isExternal = $id === 'external-delegation-ledger' 
                        || $id === 'foreign-ministry-secondment-ledger'
                        || $id === 'external-departments-transfers-ledger';

                    if ($isExternal) {
                        return $entry->person_department_name ? \App\Helpers\ArabicHelper::arabicDigits($entry->person_department_name) : '-';
                    }

                    $subDeptName = $entry->person_sub_department_name;
                    $parentSubDeptName = $entry->person_parent_sub_department_name;
                    if (!empty($subDeptName)) {
                        $fullName = !empty($parentSubDeptName)
                            ? "{$parentSubDeptName} - {$subDeptName}"
                            : $subDeptName;
                        return \App\Helpers\ArabicHelper::arabicDigits($fullName);
                    }
                    return $entry->person_department_name ? \App\Helpers\ArabicHelper::arabicDigits($entry->person_department_name) : '-';
                })
                ->addColumn('person_name_full', function($entry) {
                    if (!$entry->person_name) return '-';
                    return $entry->person_rank_title . ' / ' . $entry->person_name;
                })
                ->addColumn('person_department_name', fn($entry) => $entry->person_department_name ?? '-')
                ->addColumn('person_sub_department_name', fn($entry) => $entry->person_sub_department_name ?? '-')
                ->addColumn('bonus_history', fn($entry) => $entry->bonus_history ?? '-')
                ->addColumn('bonus_count', fn($entry) => $entry->bonus_count ?? 0)
                ->filterColumn('fullName', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("personnel.name REGEXP ?", [$pattern]);
                })
                ->filterColumn('person_name_full', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("personnel.name REGEXP ?", [$pattern]);
                })
                ->filterColumn('rank', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("ranks.id REGEXP ?", [$pattern]);
                })
                ->filterColumn('policeNumber', function($query, $keyword) {
                    $query->where('personnel.police_number', 'LIKE', "%{$keyword}%");
                })
                ->filterColumn('workUnit', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("(sub_departments.name REGEXP ? OR departments.name REGEXP ?)", [$pattern, $pattern]);
                })
                ->filterColumn('person_name', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("personnel.name REGEXP ?", [$pattern]);
                })
                ->filterColumn('person_police_number', function($query, $keyword) {
                    $query->where('personnel.police_number', 'LIKE', "%{$keyword}%");
                })
                ->filterColumn('person_rank_title', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("ranks.title REGEXP ?", [$pattern]);
                })
                ->filterColumn('person_sub_department_name', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("sub_departments.name REGEXP ?", [$pattern]);
                })
                ->filterColumn('person_department_name', function($query, $keyword) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->whereRaw("departments.name REGEXP ?", [$pattern]);
                });

            // Dynamically handle all other ledger fields to prevent "Unknown column" errors
            foreach ($ledger->fields as $field) {
                $dataTable->filterColumn($field->key, function($query, $keyword) {
                    // Do nothing here because global search is already handled manually above
                    // This just prevents Yajra from trying to search on ledger_entries.FIELD_NAME
                });
            }

            $dataTable->order(function ($query) use ($request, $ledger, $id) {
                    if ($request->has('order')) {
                        $order = $request->input('order')[0];
                        $columnIndex = $order['column'];
                        $direction = $order['dir'];
                        $columnName = $request->input('columns')[$columnIndex]['data'];

                        if ($columnName === 'serialNumber')
                            $query->orderBy('ledger_entries.serial_number', $direction);
                        elseif (in_array($columnName, ['fullName', 'person_name_full', 'person_name']))
                            $query->orderBy('personnel.name', $direction);
                        elseif (in_array($columnName, ['rank', 'person_rank_title'])) {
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
                            $query->orderBy(DB::raw($rankOrderSql), $direction)->orderBy('personnel.name', 'asc');
                        }
                        elseif (in_array($columnName, ['policeNumber', 'person_police_number']))
                            $query->orderBy('personnel.police_number', $direction);
                        elseif (in_array($columnName, ['workUnit', 'person_sub_department_name']))
                            $query->orderBy('sub_departments.name', $direction);
                        elseif ($columnName === 'person_department_name')
                            $query->orderBy('departments.name', $direction);
                        elseif ($columnName === 'personId')
                            $query->orderBy('ledger_entries.person_id', $direction);
                        elseif ($columnName === 'id')
                            $query->orderBy('ledger_entries.id', $direction);
                        elseif ($ledger->fields->where('key', $columnName)->first()) {
                            $field = $ledger->fields->where('key', $columnName)->first();
                            $valCol = match (strtolower((string) $field->type)) {
                                'number', 'currency', 'float', 'integer' => 'value_number',
                                'date' => 'value_date',
                                'boolean' => 'value_boolean',
                                default => 'value_string',
                            };
                            $query->orderBy(
                                DB::table('ledger_entry_values')
                                    ->select($valCol)
                                    ->whereColumn('entry_id', 'ledger_entries.id')
                                    ->where('field_id', $field->id)
                                    ->limit(1),
                                $direction
                            );
                        }
                    } else {
                        if ($id === 'promotions-ledger') {
                            $rankField = $ledger->fields->where('key', 'new_rank')->first();
                            if ($rankField) {
                                $rankOrderSql = "CASE 
                                    WHEN r2.title LIKE '%امين ممتاز اول%' THEN 1
                                    WHEN r2.title LIKE '%امين ممتاز ثان%' OR r2.title LIKE '%امين ممتاز ثاني%' THEN 2
                                    WHEN r2.title LIKE '%امين ممتاز%' THEN 3
                                    WHEN r2.title LIKE '%امين شرطة اول%' THEN 4
                                    WHEN r2.title LIKE '%امين شرطة ثان%' OR r2.title LIKE '%امين شرطة ثاني%' OR r2.title LIKE '%امين شرطة تاني%' THEN 5
                                    WHEN r2.title LIKE '%امين شرطة ثالث%' OR r2.title LIKE '%امين شرطة تالت%' THEN 6
                                    WHEN r2.title LIKE '%مساعد شرطة اول%' OR r2.title LIKE '%مساعد اول%' THEN 7
                                    WHEN r2.title LIKE '%مساعد شرطة ثان%' OR r2.title LIKE '%مساعد ثان%' THEN 8
                                    WHEN r2.title LIKE '%مساعد شرطة ثالث%' OR r2.title LIKE '%مساعد ثالث%' THEN 9
                                    WHEN r2.title LIKE '%معاون امن ثالث%' THEN 10
                                    WHEN r2.title LIKE '%رقيب اول%' THEN 11
                                    WHEN r2.title LIKE '%رقيب%' THEN 12
                                    WHEN r2.title LIKE '%عريف%' THEN 13
                                    WHEN r2.title LIKE '%جندي اول%' THEN 14
                                    WHEN r2.title LIKE '%جندي%' THEN 15
                                    ELSE 99
                                END";

                                $query->orderBy(
                                    DB::table('ledger_entry_values')
                                        ->join('ranks as r2', 'ledger_entry_values.value_string', '=', 'r2.id')
                                        ->select(DB::raw($rankOrderSql))
                                        ->whereColumn('ledger_entry_values.entry_id', 'ledger_entries.id')
                                        ->where('ledger_entry_values.field_id', $rankField->id)
                                        ->limit(1),
                                    'asc'
                                )->orderBy('personnel.name', 'asc');
                            } else {
                                $query->orderBy('ledger_entries.serial_number', 'asc');
                            }
                        } else {
                            $query->orderBy('ledger_entries.serial_number', 'asc');
                        }
                    }
                });

            // 2. FETCH DATA WITH BATCH LOADING OF VALUES (Optimization #1)
            $results = $dataTable->toArray();
            $entryIds = collect($results['data'])->pluck('id')->toArray();
            
            // Bulk fetch all values for the visible entries
            $allValues = [];
            if (!empty($entryIds)) {
                $allValues = DB::table('ledger_entry_values')
                    ->whereIn('entry_id', $entryIds)
                    ->get()
                    ->groupBy('entry_id');
            }

            // Map values back to entries manually
            foreach ($results['data'] as &$entry) {
                $entryId = $entry['id'];
                $entryValues = $allValues->get($entryId, collect());
                
                foreach ($ledger->fields as $field) {
                    if ($field->key === 'serialNumber') continue;
                    
                    $valueObj = $entryValues->where('field_id', $field->id)->first();
                    $valCol = match (strtolower((string) $field->type)) {
                        'number', 'currency', 'float', 'integer' => 'value_number',
                        'date' => 'value_date',
                        'boolean' => 'value_boolean',
                        'json', 'multi-select', 'personnel-multi-select', 'attachment' => 'value_json',
                        default => 'value_string',
                    };
                    
                    $rawVal = $valueObj ? $valueObj->{$valCol} : null;
                    
                    // Format for frontend
                    if (in_array($field->type, ['multi-select', 'personnel-multi-select', 'attachment'])) {
                        $entry[$field->key] = is_string($rawVal) ? json_decode($rawVal, true) : $rawVal;
                    } elseif ($field->type === 'select' && $field->options && is_array($field->options)) {
                        $label = $rawVal;
                        foreach ($field->options as $opt) {
                            if (is_array($opt) && isset($opt['value']) && (string) $opt['value'] === (string) $rawVal) {
                                $label = $opt['label'] ?? $rawVal;
                                break;
                            }
                        }
                        $entry[$field->key] = $label;
                    } else {
                        $entry[$field->key] = $rawVal;
                    }

                    // Force workUnit to be the main department for external ledgers, regardless of what is stored in the database
                    if ($field->key === 'workUnit') {
                        $isExternal = $id === 'external-delegation-ledger' 
                            || $id === 'foreign-ministry-secondment-ledger'
                            || $id === 'external-departments-transfers-ledger';
                        if ($isExternal && !empty($entry['person_department_name'])) {
                            $entry[$field->key] = \App\Helpers\ArabicHelper::arabicDigits($entry['person_department_name']);
                        }
                    }
                }
            }

            // Only calculate counts if specifically requested (Optimization #2)
            if ($request->has('include_counts')) {
                $results['counts'] = $this->calculateLedgerCounts($ledger, $request);
            }

            return response()->json($results);

        } catch (\Exception $e) {
            \Log::error("Error in getEntries: " . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Helper to calculate ledger counts separately (Optimization #2)
     */
    private function calculateLedgerCounts($ledger, $request)
    {
        $id = $ledger->id;
        $today = date('Y-m-d');
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;
        $rankCategoryId = $request->input('rank_category_id');

        // OPTIMIZATION #4: Use static status field if available
        $hasStaticStatus = LedgerEntry::where('ledger_id', $id)->whereNotNull('current_status')->exists();

        if ($hasStaticStatus) {
            $activeCountQuery = LedgerEntry::where('ledger_id', $id)->where('current_status', 'active');
            $archiveCountQuery = LedgerEntry::where('ledger_id', $id)->where('current_status', 'archive');
        } else {
            // Fallback to legacy logic for old records
            if ($this->usesDateDrivenArchiveLedger($ledger)) {
                $autoArchiveExistsSql = $this->getDateDrivenArchiveExistsSql($ledger, $today);
                $activeCountQuery = LedgerEntry::where('ledger_id', $id)->where('is_archived', false);
                $archiveCountQuery = LedgerEntry::where('ledger_id', $id);

                if ($autoArchiveExistsSql) {
                    $activeCountQuery->whereRaw("NOT {$autoArchiveExistsSql}");
                    $archiveCountQuery->where(function ($q) use ($autoArchiveExistsSql) {
                        $q->where('is_archived', true)->orWhereRaw($autoArchiveExistsSql);
                    });
                } else {
                    $archiveCountQuery->where('is_archived', true);
                }
            } else {
                $activeCountQuery = LedgerEntry::where('ledger_id', $id)->where('is_archived', false);
                $archiveCountQuery = LedgerEntry::where('ledger_id', $id)->where('is_archived', true);
            }
        }

        if ($defaultDeptId) {
            foreach ([$activeCountQuery, $archiveCountQuery] as $q) {
                $q->where(function ($sq) use ($defaultDeptId, $request, $id) {
                    $sq->whereHas('person', function ($pq) use ($defaultDeptId, $request, $id) {
                        $pq->where('department_id', $defaultDeptId);
                        if (!in_array($id, Personnel::BANNED_LEDGER_IDS) && (!$request->has('person_id') || empty($request->input('person_id')))) {
                            $pq->doesntHaveExternalTransfers();
                        }
                    });
                });
            }
        }

        if ($request->has('person_id') && !empty($request->input('person_id'))) {
            $pid = $request->input('person_id');
            $activeCountQuery->where('person_id', $pid);
            $archiveCountQuery->where('person_id', $pid);
        }

        if (!empty($rankCategoryId)) {
            $activeCountQuery->whereHas('person.rank', function ($q) use ($rankCategoryId) { $q->where('rank_category_id', $rankCategoryId); });
            $archiveCountQuery->whereHas('person.rank', function ($q) use ($rankCategoryId) { $q->where('rank_category_id', $rankCategoryId); });
        }

        if ($request->has('department_id') && !empty($request->input('department_id'))) {
            $deptId = (int) $request->input('department_id');
            $subDeptIds = SubDepartment::getRecursiveIds($deptId);
            $activeCountQuery->whereHas('person', function($q) use ($subDeptIds) {
                $q->whereIn('sub_department_id', $subDeptIds);
            });
            $archiveCountQuery->whereHas('person', function($q) use ($subDeptIds) {
                $q->whereIn('sub_department_id', $subDeptIds);
            });
        }

        if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
            $subDeptId = $request->input('sub_department_id');
            $activeCountQuery->whereHas('person', function($q) use ($subDeptId) {
                $q->where('sub_department_id', $subDeptId);
            });
            $archiveCountQuery->whereHas('person', function($q) use ($subDeptId) {
                $q->where('sub_department_id', $subDeptId);
            });
        }

        if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
            $rankId = $request->input('rank_id');
            $activeCountQuery->whereHas('person', function($q) use ($rankId) { $q->where('rank_id', $rankId); });
            $archiveCountQuery->whereHas('person', function($q) use ($rankId) { $q->where('rank_id', $rankId); });
        }

        $active = $activeCountQuery->count();
        $archive = $archiveCountQuery->count();

        return [
            'active' => $active,
            'archive' => $archive,
            'total' => $active + $archive
        ];
    }

    public function getEntry($id, $entryId)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $entry = LedgerEntry::where('ledger_id', $id)
                ->where('id', $entryId)
                ->with(['person', 'values.field', 'reminder' => function($q) {
                    $q->where('user_id', auth()->id());
                }])
                ->firstOrFail();

            // Format the entry data for the frontend
            $formattedEntry = [
                'id' => $entry->id,
                'serialNumber' => $entry->serial_number,
                'personId' => $entry->person_id,
                'person' => $entry->person,
                'createdAt' => $entry->created_at,
                'notes' => $entry->notes,
                'reminder' => $entry->reminder,
                'values' => [],
            ];

            // Map values to field keys
            foreach ($ledger->fields as $field) {
                $value = $entry->values->firstWhere('field_id', $field->id);
                if ($value) {
                    $formattedEntry['values'][] = [
                        'field_id' => $field->id,
                        'field_key' => $field->key,
                        'value' => $this->getFieldValue($value, $field),
                    ];
                    // Also add key-value pairs for easier access
                    $formattedEntry[$field->key] = $this->getFieldValue($value, $field);
                }
            }

            return response()->json($formattedEntry);
        } catch (\Exception $e) {
            Log::error($e);
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب بيانات القيد: ' . $e->getMessage(),
            ], 404);
        }
    }

    private function getFieldValue($value, $field)
    {
        $type = $field->type;
        switch ($type) {
            case 'number':
                return $value->value_number !== null ? (float) $value->value_number : ($value->value_string ?: null);
            case 'date':
                return $value->value_date ? $value->value_date->format('Y-m-d') : ($value->value_string ?: null);
            case 'datetime':
                return $value->value_string;
            case 'boolean':
                return (bool) $value->value_boolean;
            case 'select':
                $val = $value->value_string;
                if ($field->options && is_array($field->options)) {
                    foreach ($field->options as $option) {
                        if (is_array($option) && isset($option['value']) && (string) $option['value'] === (string) $val) {
                            return $option['label'] ?? $val;
                        }
                    }
                }
                return $val;
            case 'multi-select':
            case 'personnel-multi-select':
                return $value->value_json ? $value->value_json : ($value->value_string ?: '');
            case 'attachment':
                return $value->value_json ?: ($value->value_string ?: null);
            default:
                return $value->value_string;
        }
    }

    private function normalizeLedgerEntryRequestData(Request $request, LedgerDefinition $ledger): array
    {
        $data = array_merge($request->all(), $request->allFiles());

        foreach ($ledger->fields as $field) {
            if (!array_key_exists($field->key, $data)) {
                continue;
            }

            $value = $data[$field->key];

            if ($value instanceof UploadedFile) {
                continue;
            }

            if (in_array($field->type, ['multi-select', 'personnel-multi-select', 'attachment'], true) && is_string($value)) {
                $trimmedValue = trim($value);

                if ($trimmedValue === '') {
                    $data[$field->key] = in_array($field->type, ['multi-select', 'personnel-multi-select'], true)
                        ? []
                        : '';
                    continue;
                }

                $decodedValue = json_decode($trimmedValue, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $data[$field->key] = $decodedValue;
                }
            }
        }

        return $data;
    }

    private function storeLedgerAttachment(UploadedFile $file, string $ledgerId, int $entryId, string $fieldKey): array
    {
        $originalName = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        $baseName = pathinfo($originalName, PATHINFO_FILENAME);
        $safeBaseName = Str::slug($baseName);
        $finalName = ($safeBaseName !== '' ? $safeBaseName : 'attachment')
            . '-'
            . Str::uuid()->toString()
            . ($extension ? ".{$extension}" : '');

        $path = $file->storeAs(
            "ledger-attachments/{$ledgerId}/{$entryId}/{$fieldKey}",
            $finalName,
            'local',
        );

        return [
            'path' => $path,
            'original_name' => $originalName,
            'stored_name' => $finalName,
            'mime_type' => $file->getClientMimeType(),
            'size' => $file->getSize(),
            'uploaded_at' => now()->toIso8601String(),
        ];
    }

    private function deleteStoredLedgerAttachment(?LedgerEntryValue $entryValue): void
    {
        if (!$entryValue || !is_array($entryValue->value_json)) {
            return;
        }

        $storagePath = $entryValue->value_json['path'] ?? null;
        if ($storagePath && Storage::disk('local')->exists($storagePath)) {
            Storage::disk('local')->delete($storagePath);
        }
    }

    public function viewEntryAttachment($id, $entryId, $fieldKey)
    {
        $this->authorizeDashboardLedgerReadAccess((string) $id);

        $ledger = LedgerDefinition::with('fields')->findOrFail($id);
        $field = $ledger->fields->firstWhere('key', $fieldKey);

        abort_unless($field && $field->type === 'attachment', 404);

        $entry = LedgerEntry::where('ledger_id', $id)
            ->where('id', $entryId)
            ->firstOrFail();

        $entryValue = LedgerEntryValue::where('entry_id', $entry->id)
            ->where('field_id', $field->id)
            ->firstOrFail();

        $metadata = $entryValue->value_json;
        $storagePath = is_array($metadata) ? ($metadata['path'] ?? null) : null;

        abort_unless($storagePath && Storage::disk('local')->exists($storagePath), 404);

        $fileName = $metadata['original_name'] ?? basename($storagePath);
        $mimeType = $metadata['mime_type'] ?? 'application/octet-stream';

        return response()->file(Storage::disk('local')->path($storagePath), [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline; filename="' . addslashes($fileName) . '"',
        ]);
    }

    private function normalizeSecretReportYear($year): ?string
    {
        if ($year === null || is_array($year) || is_object($year)) {
            return null;
        }

        $year = trim((string) $year);
        if ($year === '') {
            return null;
        }

        $year = strtr($year, [
            '٠' => '0',
            '١' => '1',
            '٢' => '2',
            '٣' => '3',
            '٤' => '4',
            '٥' => '5',
            '٦' => '6',
            '٧' => '7',
            '٨' => '8',
            '٩' => '9',
            '۰' => '0',
            '۱' => '1',
            '۲' => '2',
            '۳' => '3',
            '۴' => '4',
            '۵' => '5',
            '۶' => '6',
            '۷' => '7',
            '۸' => '8',
            '۹' => '9',
        ]);

        $year = preg_replace('/[\s\x{200E}\x{200F}]+/u', '', $year);

        return $year !== '' ? $year : null;
    }

    private function getSecretReportYearFromEntry(LedgerField $yearField, LedgerEntry $entry): ?string
    {
        $value = LedgerEntryValue::where('entry_id', $entry->id)
            ->where('field_id', $yearField->id)
            ->first();

        if (!$value) {
            return null;
        }

        return $this->normalizeSecretReportYear($value->value_string ?? $value->value_number ?? $value->value_date);
    }

    private function resolveSecretReportPersonId(array $data, ?LedgerEntry $entry = null): ?int
    {
        if (!empty($data['personId'])) {
            return (int) $data['personId'];
        }

        if ($entry && !empty($entry->person_id)) {
            return (int) $entry->person_id;
        }

        $policeNumber = $this->normalizeSecretReportYear($data['policeNumber'] ?? null);
        if ($policeNumber !== null) {
            $person = Personnel::where('police_number', $policeNumber)->first();
            if ($person) {
                return (int) $person->id;
            }
        }

        $fullName = trim((string) ($data['fullName'] ?? ''));
        if ($fullName !== '') {
            $person = Personnel::where('name', $fullName)->first();
            if ($person) {
                return (int) $person->id;
            }
        }

        return null;
    }

    private function hasSecretReportDuplicate(LedgerField $yearField, $personId, ?string $year, ?int $excludeEntryId = null): bool
    {
        if (empty($personId) || $year === null) {
            return false;
        }

        // Uniqueness in secret reports is enforced across the whole ledger:
        // same person + same year is blocked whether the older entry is active or archived.
        $query = LedgerEntry::where('ledger_id', 'secret-reports-ledger')
            ->where('person_id', $personId)
            ->with([
                'values' => function ($q) use ($yearField) {
                    $q->where('field_id', $yearField->id);
                }
            ]);

        if ($excludeEntryId !== null) {
            $query->where('id', '!=', $excludeEntryId);
        }

        return $query->get()->contains(function (LedgerEntry $entry) use ($year) {
            $value = $entry->values->first();
            if (!$value) {
                return false;
            }

            $existingYear = $this->normalizeSecretReportYear($value->value_string ?? $value->value_number ?? $value->value_date);

            return $existingYear !== null && $existingYear === $year;
        });
    }

    private function normalizeLedgerDateValue($value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        $timestamp = strtotime((string) $value);

        return $timestamp === false ? null : date('Y-m-d', $timestamp);
    }

    private function getDateDrivenArchiveConfig(LedgerDefinition|string $ledger): ?array
    {
        $ledgerId = $ledger instanceof LedgerDefinition ? $ledger->id : $ledger;

        return match ($ledgerId) {
            'work-injuries-ledger', 'disease-reporting-ledger' => [
                'field_keys' => $ledgerId === 'disease-reporting-ledger' ? ['returnToWorkDate'] : ['returnDate'],
                'comparison' => 'lte',
            ],
            'annual-leave-ledger', 'sick-leave-ledger', 'emergency-leave-ledger' => [
                'field_key' => 'toDate',
                'comparison' => 'lt',
            ],
            'special-leave-ledger' => [
                'field_key' => 'durationTo',
                'comparison' => 'lt',
            ],
            'hajj-umrah-ledger', 'absent-personnel-ledger' => [
                'field_key' => 'returnDate',
                'comparison' => 'lt',
            ],
            'external-departments-transfers-ledger',
            'service-termination-ledger',
            'service-termination-retirement-ledger',
            'service-termination-death-ledger',
            'service-termination-resignation-ledger',
            'service-termination-evaluation-ledger',
            'service-termination-absence-ledger' => [
                'field_key' => 'returnDate',
                'comparison' => 'lte',
            ],
            default => null,
        };
    }

    private function usesDateDrivenArchiveLedger(LedgerDefinition|string $ledger): bool
    {
        return $this->getDateDrivenArchiveConfig($ledger) !== null;
    }

    private function skipsWorkStatusValidationForLedger(LedgerDefinition|string $ledger): bool
    {
        $ledgerId = $ledger instanceof LedgerDefinition ? $ledger->id : $ledger;

        return in_array($ledgerId, [
            'judicial-follow-up-ledger',
            'memorandum-census-ledger',
            'external-departments-transfers-ledger',
            'external_departments_transfers_ledger',
            'penalties-clearance-ledger',
            'minor-penalties-ledger',
            'major-penalties-ledger',
            'disciplinary-cases-register-ledger'
        ], true);
    }

    private function getDateDrivenArchiveFields(LedgerDefinition $ledger): \Illuminate\Support\Collection
    {
        $config = $this->getDateDrivenArchiveConfig($ledger);
        if (!$config) {
            return collect();
        }

        $keys = $config['field_keys'] ?? [$config['field_key']];
        /** @var \Illuminate\Support\Collection $fields */
        $fields = $ledger->fields;
        return $fields->whereIn('key', $keys)->values();
    }

    private function getDateDrivenArchiveField(LedgerDefinition $ledger): ?LedgerField
    {
        return $this->getDateDrivenArchiveFields($ledger)->first();
    }

    private function getDateDrivenArchiveValue(LedgerDefinition $ledger, LedgerEntry $entry, array $data = []): ?string
    {
        $config = $this->getDateDrivenArchiveConfig($ledger);
        if (!$config) {
            return null;
        }

        $fields = $this->getDateDrivenArchiveFields($ledger);
        if ($fields->isEmpty()) {
            return null;
        }

        $dates = [];
        foreach ($fields as $field) {
            $val = null;
            if (array_key_exists($field->key, $data)) {
                $val = $this->normalizeLedgerDateValue($data[$field->key]);
            } else {
                $value = $entry->relationLoaded('values')
                    ? $entry->values->firstWhere('field_id', $field->id)
                    : LedgerEntryValue::where('entry_id', $entry->id)->where('field_id', $field->id)->first();

                if ($value) {
                    $val = $this->normalizeLedgerDateValue($value->value_date ?? $value->value_string);
                }
            }
            if ($val) {
                $dates[] = $val;
            }
        }

        return !empty($dates) ? min($dates) : null;
    }

    private function shouldAutoArchiveByDate(LedgerDefinition|string $ledger, ?string $archiveDate, ?string $today = null): bool
    {
        if ($archiveDate === null) {
            return false;
        }

        $config = $this->getDateDrivenArchiveConfig($ledger);
        if (!$config) {
            return false;
        }

        $today = $today ?: date('Y-m-d');

        return $config['comparison'] === 'lt'
            ? $archiveDate < $today
            : $archiveDate <= $today;
    }

    private function getDateDrivenArchiveExistsSql(LedgerDefinition|string $ledger, string $today): ?string
    {
        $config = $this->getDateDrivenArchiveConfig($ledger);
        if (!$config) {
            return null;
        }

        if (is_string($ledger)) {
            $ledger = LedgerDefinition::with('fields')->findOrFail($ledger);
        }

        $fields = $this->getDateDrivenArchiveFields($ledger);
        if ($fields->isEmpty()) {
            return null;
        }

        $dateOperator = $config['comparison'] === 'lt' ? '<' : '<=';
        $stringCutoff = $config['comparison'] === 'lt' ? $today : "{$today}T23:59:59";
        $stringOperator = $config['comparison'] === 'lt' ? '<' : '<=';

        $fieldSqls = [];
        foreach ($fields as $field) {
            $fieldSqls[] = "EXISTS (
                SELECT 1
                FROM ledger_entry_values v
                WHERE v.entry_id = ledger_entries.id
                  AND v.field_id = {$field->id}
                  AND (
                        (v.value_date IS NOT NULL AND v.value_date {$dateOperator} '{$today}')
                     OR (v.value_string IS NOT NULL AND v.value_string != '' AND v.value_string {$stringOperator} '{$stringCutoff}')
                  )
            )";
        }

        return "(" . implode(" OR ", $fieldSqls) . ")";
    }

    private function syncDateDrivenArchiveState(LedgerDefinition $ledger, LedgerEntry $entry, array $data = []): void
    {
        $isArchived = (bool)$entry->is_archived;
        
        if ($this->usesDateDrivenArchiveLedger($ledger)) {
            $archiveDate = $this->getDateDrivenArchiveValue($ledger, $entry, $data);
            if ($this->shouldAutoArchiveByDate($ledger, $archiveDate)) {
                $isArchived = true;
            }
        }
        
        $status = $isArchived ? 'archive' : 'active';
        
        if ($entry->current_status !== $status || $entry->is_archived !== $isArchived) {
            $entry->current_status = $status;
            $entry->is_archived = $isArchived;
            $entry->save();
        }
    }

    /**
     * When a hajj-umrah-ledger entry is created/updated, automatically sync
     * it to the correct target ledger:
     *   - hajj  → external-mission-ledger
     *   - omrah → annual-leave-ledger
     */
    private function syncHajjUmrahToTargetLedger(LedgerEntry $entry, array $data): void
    {
        if ($entry->ledger_id !== 'hajj-umrah-ledger' || empty($entry->person_id)) {
            return;
        }

        // 1. Read the "type" field value from the entry
        $typeField = LedgerField::where('ledger_id', 'hajj-umrah-ledger')->where('key', 'type')->first();
        if (!$typeField) {
            return;
        }

        $typeValue = LedgerEntryValue::where('entry_id', $entry->id)
            ->where('field_id', $typeField->id)
            ->value('value_string');

        // Fallback: if value_string is empty, check value_json (for legacy entries)
        if (!$typeValue) {
            $typeJson = LedgerEntryValue::where('entry_id', $entry->id)
                ->where('field_id', $typeField->id)
                ->value('value_json');
            if (is_array($typeJson) && isset($typeJson['value'])) {
                $typeValue = $typeJson['value'];
            } elseif (is_string($typeJson)) {
                $typeValue = $typeJson;
            }
        }

        if (!$typeValue) {
            return;
        }

        $isHajj = $typeValue === 'hajj';
        $targetLedgerId = $isHajj ? 'external-mission-ledger' : 'annual-leave-ledger';

        // 2. Load target ledger fields
        $targetLedger = LedgerDefinition::with('fields')->find($targetLedgerId);
        if (!$targetLedger) {
            return;
        }

        $targetFieldMap = $targetLedger->fields->keyBy('key');

        // 3. Prepare mapped data for target ledger
        $sourceFieldMap = collect($entry->values)->keyBy(fn($v) => $v->field->key ?? null);

        $mappedData = [];

        // Map common fields
        $commonMappings = [
            'rank' => 'rank',
            'fullName' => 'fullName',
            'workUnit' => 'workUnit',
            'policeNumber' => 'policeNumber',
        ];
        foreach ($commonMappings as $sourceKey => $targetKey) {
            if ($targetFieldMap->has($targetKey)) {
                $val = $sourceFieldMap->get($sourceKey);
                $mappedData[$targetKey] = $val?->value_string ?? $val?->value_number ?? $val?->value_date ?? null;
            }
        }

        // Map date fields
        $dateMappings = $isHajj
            ? ['departureDate' => 'travelDate', 'returnDate' => 'returnDate']
            : ['departureDate' => 'fromDate', 'returnDate' => 'toDate'];

        foreach ($dateMappings as $sourceKey => $targetKey) {
            if ($targetFieldMap->has($targetKey)) {
                $val = $sourceFieldMap->get($sourceKey);
                $mappedData[$targetKey] = $val?->value_date?->format('Y-m-d')
                    ?? $val?->value_string
                    ?? ($data[$sourceKey] ?? null);
            }
        }

        // personId
        $mappedData['personId'] = $entry->person_id;

        // 4. Find existing linked entry by person + matching date
        $dateKey = $isHajj ? 'travelDate' : 'fromDate';
        $dateValue = $mappedData[$dateKey] ?? null;

        $existingEntry = null;
        if ($dateValue && $targetFieldMap->has($dateKey)) {
            $dateFieldId = $targetFieldMap[$dateKey]->id;
            $existingEntry = LedgerEntry::where('ledger_id', $targetLedgerId)
                ->where('person_id', $entry->person_id)
                ->whereHas('values', function ($q) use ($dateFieldId, $dateValue) {
                    $q->where('field_id', $dateFieldId)
                        ->where('value_string', $dateValue);
                })
                ->first();
        }

        // 5. Create or update
        if ($existingEntry) {
            // Update existing entry values
            foreach ($mappedData as $key => $value) {
                if ($key === 'personId' || !isset($targetFieldMap[$key])) {
                    continue;
                }
                $field = $targetFieldMap[$key];
                LedgerEntryValue::updateOrCreate(
                    ['entry_id' => $existingEntry->id, 'field_id' => $field->id],
                    ['value_string' => $value, 'value_date' => $field->type === 'date' ? $value : null]
                );
            }
            $this->syncDateDrivenArchiveState($targetLedger, $existingEntry, $mappedData);
        } else {
            // Create new entry
            $lastSerial = LedgerEntry::where('ledger_id', $targetLedgerId)->max('serial_number');
            $newEntry = LedgerEntry::create([
                'ledger_id' => $targetLedgerId,
                'person_id' => $entry->person_id,
                'serial_number' => ($lastSerial ?? 0) + 1,
            ]);

            foreach ($mappedData as $key => $value) {
                if ($key === 'personId' || !isset($targetFieldMap[$key])) {
                    continue;
                }
                $field = $targetFieldMap[$key];
                $entryValue = [
                    'entry_id' => $newEntry->id,
                    'field_id' => $field->id,
                ];
                if ($field->type === 'date') {
                    $entryValue['value_date'] = $value;
                    $entryValue['value_string'] = $value;
                } else {
                    $entryValue['value_string'] = $value ?? '';
                }
                LedgerEntryValue::create($entryValue);
            }

            $this->syncDateDrivenArchiveState($targetLedger, $newEntry, $mappedData);
        }
    }

    private function abortUnlessUserHasAnyPermission(array $permissions): void
    {
        abort_unless(DashboardTestPermissions::userHasAnyPermission(auth()->user(), $permissions), 403);
    }

    private function userCanSeeLedgerInArchive(string $ledgerId): bool
    {
        return DashboardTestPermissions::userHasVisibilityPermission(
            auth()->user(),
            'view-ledgers',
            DashboardTestPermissions::dashboardPermissionForLedger($ledgerId),
        );
    }

    private function getVisibleLedgerIds(): array
    {
        return LedgerDefinition::query()
            ->pluck('id')
            ->filter(fn($ledgerId) => $this->userCanSeeLedgerInArchive((string) $ledgerId))
            ->values()
            ->all();
    }

    private function authorizeDashboardLedgerPageAccess(string $ledgerId): void
    {
        $this->abortUnlessUserHasAnyPermission(
            DashboardTestPermissions::compatPermissions(
                'view-ledgers',
                DashboardTestPermissions::dashboardPermissionForLedger($ledgerId),
            ),
        );
    }

    private function authorizeDashboardLedgerReadAccess(string $ledgerId): void
    {
        $this->abortUnlessUserHasAnyPermission(
            DashboardTestPermissions::compatPermissions(
                'view-ledger-entries',
                DashboardTestPermissions::dashboardPermissionForLedger($ledgerId),
            ),
        );
    }

    private function authorizeDashboardFixedRouteAccess(string $legacyPermission, string $dashboardPermission): void
    {
        $this->abortUnlessUserHasAnyPermission(
            DashboardTestPermissions::compatPermissions($legacyPermission, $dashboardPermission),
        );
    }

    public function storeEntry(Request $request, $id)
    {
        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $data = $this->normalizeLedgerEntryRequestData($request, $ledger);
            
            $personIds = $request->input('personIds');
            if (!$personIds && !empty($data['personId'])) {
                $personIds = [$data['personId']];
            }

            if (empty($personIds) || !is_array($personIds)) {
                $personIds = [null]; // Allow entries without person link if ledger permits
            }

            $createdEntries = [];
            
            DB::beginTransaction();

            foreach ($personIds as $pId) {
                $individualData = $data;
                $individualData['personId'] = $pId;

                if ($id == 'secret-reports-ledger') {
                    $resolvedPersonId = $this->resolveSecretReportPersonId($individualData);
                    if ($resolvedPersonId !== null) {
                        $individualData['personId'] = $resolvedPersonId;
                        $pId = $resolvedPersonId;
                    }
                }

                // Guess the target date from common "from" fields in data
                $targetDate = null;
                $possibleDateKeys = [
                    'fromDate', 'from_date', 'startDate', 'start_date', 'durationFrom', 'duration_from',
                    'travelDate', 'travel_date', 'absenceDate', 'absence_date', 'secondmentStartDate',
                    'secondment_start_date', 'delegationFrom', 'delegation_from', 'diseaseReportingDate',
                    'disease_reporting_date', 'hireDate', 'hire_date', 'courseStartDate', 'course_start_date',
                    'penaltyDate', 'penalty_date', 'decisionDate', 'decision_date', 'date'
                ];
                foreach ($possibleDateKeys as $dKey) {
                    if (!empty($individualData[$dKey])) {
                        $targetDate = $individualData[$dKey];
                        break;
                    }
                }

                // Validate personnel work status or vacation conflicts before creating entry
                $isVacationLedger = \App\Helpers\PersonnelHelper::isVacationLedger($id);
                if ($isVacationLedger && !empty($pId)) {
                    // Check if person is currently on vacation (block new vacation while on leave)
                    $statusError = \App\Helpers\PersonnelHelper::validateWorkStatus($pId, $targetDate, $id);
                    if ($statusError) {
                        DB::rollBack();
                        return $statusError;
                    }

                    $fromDate = null;
                    $toDate = null;
                    switch ($id) {
                        case 'annual-leave-ledger':
                        case 'sick-leave-ledger':
                        case 'emergency-leave-ledger':
                            $fromDate = $individualData['fromDate'] ?? null;
                            $toDate = $individualData['toDate'] ?? null;
                            break;
                        case 'special-leave-ledger':
                            $fromDate = $individualData['durationFrom'] ?? null;
                            $toDate = $individualData['durationTo'] ?? null;
                            break;
                        case 'hajj-umrah-ledger':
                            $fromDate = $individualData['departureDate'] ?? null;
                            $toDate = $individualData['returnDate'] ?? null;
                            break;
                    }

                    $statusError = \App\Helpers\PersonnelHelper::validateVacationConflict($pId, $fromDate, $toDate);
                    if ($statusError) {
                        DB::rollBack();
                        return $statusError;
                    }
                } else if (!empty($pId) && !$this->skipsWorkStatusValidationForLedger($id)) {
                    $statusError = \App\Helpers\PersonnelHelper::validateWorkStatus($pId, $targetDate, $id);
                    if ($statusError) {
                        DB::rollBack();
                        return $statusError;
                    }
                }

                // Validate no existing active record covers the target date
                if (!empty($pId) && !empty($targetDate)) {
                    $dateConflictError = \App\Helpers\PersonnelHelper::validateDateConflict($pId, $targetDate, $id);
                    if ($dateConflictError) {
                        DB::rollBack();
                        return $dateConflictError;
                    }
                }

                if ($id === 'secret-reports-ledger' && !empty($pId)) {
                    $yearField = $ledger->fields->firstWhere('key', 'year');
                    $secretReportYear = $yearField
                        ? $this->normalizeSecretReportYear($individualData['year'] ?? null)
                        : null;

                    if ($yearField && $secretReportYear !== null && $this->hasSecretReportDuplicate($yearField, $pId, $secretReportYear)) {
                        DB::rollBack();
                        return response()->json([
                            'success' => false,
                            'message' => "عفواً: يوجد بالفعل تقرير سري للفرد (ID: {$pId}) عن سنة {$secretReportYear}.",
                        ], 422);
                    }
                }

                // Custom duplicate check for Daily Missions
                if ($id === 'daily-mission-ledger' && !empty($pId) && !empty($targetDate)) {
                    $dateOnly = date('Y-m-d', strtotime($targetDate));
                    $travelDateField = $ledger->fields->where('key', 'travelDate')->first();
                    if ($travelDateField) {
                        $exists = LedgerEntry::where('ledger_id', $id)
                            ->where('person_id', $pId)
                            ->whereHas('values', function ($q) use ($travelDateField, $dateOnly) {
                                $q->where('field_id', $travelDateField->id)
                                    ->where('value_string', 'LIKE', $dateOnly . '%');
                            })
                            ->exists();

                        if ($exists) {
                            DB::rollBack();
                            return response()->json([
                                'success' => false,
                                'message' => "عفواً: تم تسجيل مأمورية للفرد (ID: {$pId}) بالفعل في هذا التاريخ.",
                            ], 422);
                        }
                    }
                }

                // Always auto-generate serial number
                $lastSerialNumber = LedgerEntry::where('ledger_id', $id)->lockForUpdate()->max('serial_number');
                $serialNumber = ($lastSerialNumber ?? 0) + 1;

                // Create the ledger entry
                $entry = LedgerEntry::create([
                    'ledger_id' => $id,
                    'person_id' => $pId,
                    'serial_number' => $serialNumber,
                    'notes' => $individualData['notes'] ?? null,
                ]);

                // Create a map of field keys to field IDs
                $fieldMap = $ledger->fields->keyBy('key')->toArray();

                // Auto-populate person-specific fields if not provided or in bulk mode
                if (!empty($pId)) {
                    $person = Personnel::with(['subDepartment', 'department', 'rank'])->find($pId);
                    if ($person) {
                        // Full Name autofill
                        if (isset($fieldMap['fullName']) && (empty($individualData['fullName']) || is_array($individualData['fullName']) || strpos($individualData['fullName'], '[object') !== false)) {
                            $individualData['fullName'] = $person->name ?? '';
                        }
                        // Work Unit autofill
                        if (isset($fieldMap['workUnit']) && empty($individualData['workUnit'])) {
                            $individualData['workUnit'] = $person->subDepartment?->name ?? $person->department?->name ?? $person->assigned_work ?? '';
                        }
                        // Workplace autofill
                        if (isset($fieldMap['workplace']) && empty($individualData['workplace'])) {
                            $individualData['workplace'] = $person->subDepartment?->name ?? $person->department?->name ?? $person->assigned_work ?? '';
                        }
                        // Rank autofill
                        if (isset($fieldMap['rank']) && empty($individualData['rank'])) {
                            $individualData['rank'] = $person->rank?->title ?? '';
                        }
                        // Police Number autofill
                        if (isset($fieldMap['policeNumber']) && empty($individualData['policeNumber'])) {
                            $individualData['policeNumber'] = $person->police_number ?? '';
                        }
                        // Appointment Date autofill
                        if (isset($fieldMap['appointmentDate']) && empty($individualData['appointmentDate'])) {
                            $individualData['appointmentDate'] = $person->hire_date ? (\Illuminate\Support\Carbon::parse($person->hire_date)->format('Y-m-d')) : null;
                        }
                        // Birth Date autofill
                        if (isset($fieldMap['birthDate']) && empty($individualData['birthDate'])) {
                            $individualData['birthDate'] = $person->birth_date ? (\Illuminate\Support\Carbon::parse($person->birth_date)->format('Y-m-d')) : null;
                        }
                        // Actual Service Years autofill
                        if (isset($fieldMap['actualServiceYears']) && empty($individualData['actualServiceYears']) && $person->hire_date) {
                            $individualData['actualServiceYears'] = \Illuminate\Support\Carbon::parse($person->hire_date)->diffInYears($targetDate ?? now());
                        }
                    }
                }

                // Store each field value
                foreach ($individualData as $key => $value) {
                    if ($key !== 'serialNumber' && $key !== 'entryId' && $key !== 'createdAt' && isset($fieldMap[$key])) {
                        $field = $fieldMap[$key];
                        $entryValue = [
                            'entry_id' => $entry->id,
                            'field_id' => $field['id'],
                        ];

                        switch ($field['type']) {
                            case 'number':
                                $entryValue['value_number'] = $value ? (float) $value : null;
                                break;
                            case 'date':
                                $entryValue['value_date'] = $value ? $value : null;
                                break;
                            case 'boolean':
                                $entryValue['value_boolean'] = ($value !== null && $value !== '') ? filter_var($value, FILTER_VALIDATE_BOOLEAN) : null;
                                break;
                            case 'multi-select':
                            case 'personnel-multi-select':
                                if (is_array($value)) {
                                    $entryValue['value_json'] = $value;
                                } else {
                                    $entryValue['value_string'] = $value ?? '';
                                }
                                break;
                            case 'select':
                                if (is_array($value) && isset($value['value'])) {
                                    $entryValue['value_string'] = $value['value'];
                                } elseif (is_array($value)) {
                                    $entryValue['value_json'] = $value;
                                } else {
                                    $entryValue['value_string'] = $value ?? '';
                                }
                                break;
                            case 'attachment':
                                if ($value instanceof UploadedFile) {
                                    $entryValue['value_json'] = $this->storeLedgerAttachment($value, $id, $entry->id, $key);
                                } elseif (is_array($value) && !empty($value['path'])) {
                                    $entryValue['value_json'] = $value;
                                } elseif ($value === null || $value === '') {
                                    continue 2;
                                } else {
                                    $entryValue['value_string'] = $value ?? '';
                                }
                                break;
                            default:
                                if (is_array($value)) {
                                    $entryValue['value_json'] = $value;
                                } else {
                                    $entryValue['value_string'] = $value ?? '';
                                }
                        }

                        LedgerEntryValue::create($entryValue);
                    }
                }

                // If this is evaluations-ledger and the decision is termination, also record in service-termination-evaluation-ledger
                if ($id === 'evaluations-ledger' && (trim($individualData['decision'] ?? '') === 'إنهاء' || trim($individualData['decision'] ?? '') === 'انهاء')) {
                    $termLedger = LedgerDefinition::with('fields')->find('service-termination-evaluation-ledger');
                    if ($termLedger) {
                        $termLastSerial = LedgerEntry::where('ledger_id', 'service-termination-evaluation-ledger')->lockForUpdate()->max('serial_number');
                        $termSerial = ($termLastSerial ?? 0) + 1;
                        
                        $termEntry = LedgerEntry::create([
                            'ledger_id' => 'service-termination-evaluation-ledger',
                            'person_id' => $pId,
                            'serial_number' => $termSerial,
                            'notes' => $individualData['notes'] ?? null,
                        ]);
                        
                        $termFieldMap = $termLedger->fields->keyBy('key')->toArray();
                        
                        $termData = [
                            'rank' => $individualData['rank'] ?? '',
                            'fullName' => $individualData['fullName'] ?? '',
                            'policeNumber' => $individualData['policeNumber'] ?? '',
                            'workplace' => $individualData['workplace'] ?? $individualData['workUnit'] ?? '',
                            'birthDate' => $individualData['birthDate'] ?? null,
                            'appointmentDate' => $individualData['appointmentDate'] ?? null,
                            'terminationDecisionNumber' => $request->input('terminationDecisionNumber') ?? '',
                            'terminationDecisionDate' => $request->input('terminationDecisionDate') ?? $individualData['decisionDate'] ?? null,
                            'pensionFileNumber' => $request->input('pensionFileNumber') ?? '',
                            'pensionFileDate' => $request->input('pensionFileDate') ?? null,
                            'availableLeaveFileNumber' => $request->input('availableLeaveFileNumber') ?? '',
                            'availableLeaveFileDate' => $request->input('availableLeaveFileDate') ?? null,
                            'actualServiceYears' => $individualData['actualServiceYears'] ?? null,
                        ];

                        if ($person) {
                            if (empty($termData['rank'])) $termData['rank'] = $person->rank?->title ?? $person->rank ?? '';
                            if (empty($termData['fullName'])) $termData['fullName'] = $person->name ?? '';
                            if (empty($termData['policeNumber'])) $termData['policeNumber'] = $person->police_number ?? '';
                            if (empty($termData['workplace'])) $termData['workplace'] = $person->subDepartment?->name ?? $person->department?->name ?? $person->assigned_work ?? '';
                            if (empty($termData['birthDate'])) $termData['birthDate'] = $person->birth_date ? (\Illuminate\Support\Carbon::parse($person->birth_date)->format('Y-m-d')) : null;
                            if (empty($termData['appointmentDate'])) $termData['appointmentDate'] = $person->hire_date ? (\Illuminate\Support\Carbon::parse($person->hire_date)->format('Y-m-d')) : null;
                            if (empty($termData['actualServiceYears']) && $person->hire_date) {
                                $termData['actualServiceYears'] = \Illuminate\Support\Carbon::parse($person->hire_date)->diffInYears($targetDate ?? now());
                            }
                        }

                        foreach ($termData as $tKey => $tVal) {
                            if (isset($termFieldMap[$tKey])) {
                                $tField = $termFieldMap[$tKey];
                                $entryValue = [
                                    'entry_id' => $termEntry->id,
                                    'field_id' => $tField['id'],
                                ];

                                $trimmedVal = is_string($tVal) ? trim($tVal) : $tVal;

                                if ($tField['type'] === 'number') {
                                    $entryValue['value_number'] = ($trimmedVal !== null && $trimmedVal !== '') ? (float) $trimmedVal : null;
                                } elseif ($tField['type'] === 'date') {
                                    $entryValue['value_date'] = ($trimmedVal !== null && $trimmedVal !== '') ? $trimmedVal : null;
                                } elseif ($tField['type'] === 'boolean') {
                                    $entryValue['value_boolean'] = ($trimmedVal !== null && $trimmedVal !== '') ? filter_var($trimmedVal, FILTER_VALIDATE_BOOLEAN) : null;
                                } else {
                                    $entryValue['value_string'] = $tVal ?? '';
                                }

                                LedgerEntryValue::create($entryValue);
                            }
                        }
                    }
                }

                $this->syncDateDrivenArchiveState($ledger, $entry, $individualData);
                $entry->load('person', 'values.field');

                // Create reminder if requested
                $this->createReminderFromRequest($request, $entry, $entry->person_id, "قيد جديد: {$ledger->name}", "تنبيه متابعة للقيد رقم {$entry->serial_number} في {$ledger->name}");

                // Manual Activity Log
                $attributes = $entry->attributesToArray();
                $ledgerValues = $entry->getFormattedValues();
                $finalAttributes = array_merge($attributes, $ledgerValues);

                activity('ledger')
                    ->performedOn($entry)
                    ->causedBy(auth()->user())
                    ->withProperties(['attributes' => $finalAttributes])
                    ->log('created');

                event(new LedgerEntryCreated($entry, $ledger, auth()->user()));
                
                $createdEntries[] = $entry;
            }

            DB::commit();

            // Sync hajj-umrah entries to target ledgers (external-mission or annual-leave)
            if ($id === 'hajj-umrah-ledger') {
                foreach ($createdEntries as $createdEntry) {
                    $createdEntry->load('values.field');
                    $this->syncHajjUmrahToTargetLedger($createdEntry, []);
                }
            }

            return response()->json([
                'success' => true,
                'message' => count($createdEntries) > 1 ? 'تم حفظ القيود بنجاح' : 'تم حفظ القيد بنجاح',
                'entry' => $createdEntries[0] ?? null,
                'count' => count($createdEntries)
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Bulk store error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حفظ القيود: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function updateEntry(Request $request, $id, $entryIndex)
    {
        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);

            // Get the entry by ID (entryIndex is the entry ID)
            $entry = LedgerEntry::with('values.field')->findOrFail($entryIndex);

            // Capture old state for manual activity log
            $oldAttributes = $entry->attributesToArray();
            $oldValues = $entry->getFormattedValues();
            $oldState = array_merge($oldAttributes, $oldValues);

            if ($entry->ledger_id !== $id) {
                return response()->json([
                    'success' => false,
                    'message' => 'القيد غير موجود في هذا الدفتر',
                ], 404);
            }

            $data = $this->normalizeLedgerEntryRequestData($request, $ledger);

            if ($id === 'secret-reports-ledger') {
                $resolvedPersonId = $this->resolveSecretReportPersonId($data, $entry);
                if ($resolvedPersonId !== null) {
                    $personId = $resolvedPersonId;
                    if (array_key_exists('personId', $data)) {
                        $data['personId'] = $resolvedPersonId;
                    }
                } else {
                    $personId = $data['personId'] ?? $entry->person_id;
                }
            } else {
                $personId = $data['personId'] ?? $entry->person_id;
            }

            $isPersonChanging = array_key_exists('personId', $data) && (string) ($data['personId'] ?? '') !== (string) ($entry->person_id ?? '');

            // Guess the target date from common "from" fields in data
            $targetDate = null;
            $possibleDateKeys = [
                'fromDate',
                'from_date',
                'startDate',
                'start_date',
                'durationFrom',
                'duration_from',
                'travelDate',
                'travel_date',
                'absenceDate',
                'absence_date',
                'secondmentStartDate',
                'secondment_start_date',
                'delegationFrom',
                'delegation_from',
                'diseaseReportingDate',
                'disease_reporting_date',
                'hireDate',
                'hire_date',
                'courseStartDate',
                'course_start_date',
                'penaltyDate',
                'penalty_date',
                'decisionDate',
                'decision_date',
                'date'
            ];
            foreach ($possibleDateKeys as $dKey) {
                if (!empty($data[$dKey])) {
                    $targetDate = $data[$dKey];
                    break;
                }
            }

            // Validate personnel work status or vacation conflicts before updating entry
            $isVacationLedger = \App\Helpers\PersonnelHelper::isVacationLedger($id);
            if ($isVacationLedger && !empty($personId)) {
                // Check if person is currently on vacation (block new vacation while on leave)
                $statusError = \App\Helpers\PersonnelHelper::validateWorkStatus($personId, $targetDate, $id);
                if ($statusError) {
                    return $statusError;
                }

                $fromDate = null;
                $toDate = null;

                $getExistingValue = function ($key) use ($entry) {
                    $valObj = $entry->values->first(fn($v) => $v->field && $v->field->key === $key);
                    return $valObj ? ($valObj->value_date ? $valObj->value_date->format('Y-m-d') : $valObj->value_string) : null;
                };

                switch ($id) {
                    case 'annual-leave-ledger':
                    case 'sick-leave-ledger':
                    case 'emergency-leave-ledger':
                        $fromDate = array_key_exists('fromDate', $data) ? $data['fromDate'] : $getExistingValue('fromDate');
                        $toDate = array_key_exists('toDate', $data) ? $data['toDate'] : $getExistingValue('toDate');
                        break;
                    case 'special-leave-ledger':
                        $fromDate = array_key_exists('durationFrom', $data) ? $data['durationFrom'] : $getExistingValue('durationFrom');
                        $toDate = array_key_exists('durationTo', $data) ? $data['durationTo'] : $getExistingValue('durationTo');
                        break;
                    case 'hajj-umrah-ledger':
                        $fromDate = array_key_exists('departureDate', $data) ? $data['departureDate'] : $getExistingValue('departureDate');
                        $toDate = array_key_exists('returnDate', $data) ? $data['returnDate'] : $getExistingValue('returnDate');
                        break;
                }

                $statusError = \App\Helpers\PersonnelHelper::validateVacationConflict($personId, $fromDate, $toDate, $entry->id);
                if ($statusError) {
                    return $statusError;
                }
            } else if (!empty($personId) && $isPersonChanging && !$this->skipsWorkStatusValidationForLedger($id)) {
                $statusError = \App\Helpers\PersonnelHelper::validateWorkStatus($personId, $targetDate, $id);
                if ($statusError)
                    return $statusError;
            }

            // Validate no existing active record covers the target date
            if (!empty($personId) && !empty($targetDate)) {
                $dateConflictError = \App\Helpers\PersonnelHelper::validateDateConflict($personId, $targetDate, $id, $entry->id);
                if ($dateConflictError) {
                    return $dateConflictError;
                }
            }

            if ($id === 'secret-reports-ledger' && !empty($personId)) {
                $yearField = $ledger->fields->firstWhere('key', 'year');
                $currentSecretReportYear = $yearField ? $this->getSecretReportYearFromEntry($yearField, $entry) : null;
                $secretReportYear = $yearField
                    ? $this->normalizeSecretReportYear($data['year'] ?? $currentSecretReportYear)
                    : null;
                $isArchiveOnlySecretReportUpdate = empty(array_diff(array_keys($data), ['is_archived']));

                if (
                    $yearField &&
                    $secretReportYear !== null &&
                    !$isArchiveOnlySecretReportUpdate &&
                    $this->hasSecretReportDuplicate($yearField, $personId, $secretReportYear, (int) $entry->id)
                ) {
                    return response()->json([
                        'success' => false,
                        'message' => "عفواً: يوجد بالفعل تقرير سري آخر لهذا الفرد عن سنة {$secretReportYear}، سواء كان القيد السابق ساريًا أو مؤرشفًا.",
                    ], 422);
                }
            }

            // Custom duplicate check for Daily Missions on update
            if ($id === 'daily-mission-ledger' && !empty($personId)) {
                // If targetDate is not in request, get it from entry values
                $effectiveDate = $targetDate;
                if (empty($effectiveDate)) {
                    $travelDateField = $ledger->fields->where('key', 'travelDate')->first();
                    if ($travelDateField) {
                        $existingVal = LedgerEntryValue::where('entry_id', $entry->id)
                            ->where('field_id', $travelDateField->id)
                            ->first();
                        $effectiveDate = $existingVal ? $existingVal->value_string : null;
                    }
                }

                if (!empty($effectiveDate)) {
                    $dateOnly = date('Y-m-d', strtotime($effectiveDate));
                    $travelDateField = $ledger->fields->where('key', 'travelDate')->first();
                    if ($travelDateField) {
                        $duplicateExists = LedgerEntry::where('ledger_id', $id)
                            ->where('person_id', $personId)
                            ->where('is_archived', false)
                            ->where('id', '!=', (int) $entry->id) // Explicitly cast to int and use $entry->id
                            ->whereHas('values', function ($q) use ($travelDateField, $dateOnly) {
                                $q->where('field_id', $travelDateField->id)
                                    ->where('value_string', 'LIKE', $dateOnly . '%');
                            })
                            ->exists();

                        if ($duplicateExists) {
                            return response()->json([
                                'success' => false,
                                'message' => 'عفواً: هذا الفرد مسجل بالفعل في مأمورية يومية أخرى في نفس التاريخ (تعديل قيد).',
                            ], 422);
                        }
                    }
                }
            }

            if (
                $this->usesDateDrivenArchiveLedger($ledger) &&
                array_key_exists('is_archived', $data) &&
                !$data['is_archived']
            ) {
                $archiveDate = $this->getDateDrivenArchiveValue($ledger, $entry, $data);

                if ($this->shouldAutoArchiveByDate($ledger, $archiveDate)) {
                    $archiveDateField = $this->getDateDrivenArchiveField($ledger);
                    $archiveDateLabel = $archiveDateField?->label ?: 'تاريخ انتهاء القيد';

                    return response()->json([
                        'success' => false,
                        'message' => "لا يمكن استعادة هذا القيد لأن {$archiveDateLabel} تم بلوغه بالفعل.",
                    ], 422);
                }
            }

            // Update serial number and person_id if provided
            $updateData = [];
            if (isset($data['serialNumber'])) {
                $updateData['serial_number'] = $data['serialNumber'];
            }
            if (array_key_exists('personId', $data)) {
                $updateData['person_id'] = $data['personId'];
            }
            if (array_key_exists('notes', $data)) {
                $updateData['notes'] = $data['notes'];
            }
            if (array_key_exists('is_archived', $data)) {
                $updateData['is_archived'] = (bool) $data['is_archived'];
            }
            if (!empty($updateData)) {
                $entry->update($updateData);
            }

            // Create a map of field keys to field IDs
            $fieldMap = $ledger->fields->keyBy('key')->toArray();

            // Auto-populate person-specific fields from person data if not provided by frontend
            if (!empty($personId)) {
                $person = Personnel::with(['subDepartment', 'department', 'rank'])->find($personId);
                if ($person) {
                    if (isset($fieldMap['fullName']) && (empty($data['fullName']) || is_array($data['fullName']) || strpos($data['fullName'], '[object') !== false)) {
                        $data['fullName'] = $person->name ?? '';
                    }
                    if (isset($fieldMap['workUnit']) && empty($data['workUnit'])) {
                        $data['workUnit'] = $person->subDepartment?->name ?? $person->department?->name ?? $person->assigned_work ?? '';
                    }
                    if (isset($fieldMap['rank']) && empty($data['rank'])) {
                        $data['rank'] = $person->rank?->title ?? '';
                    }
                    if (isset($fieldMap['policeNumber']) && empty($data['policeNumber'])) {
                        $data['policeNumber'] = $person->police_number ?? '';
                    }
                    if (isset($fieldMap['appointmentDate']) && empty($data['appointmentDate'])) {
                        $data['appointmentDate'] = $person->hire_date ? (\Illuminate\Support\Carbon::parse($person->hire_date)->format('Y-m-d')) : null;
                    }
                    if (isset($fieldMap['birthDate']) && empty($data['birthDate'])) {
                        $data['birthDate'] = $person->birth_date ? (\Illuminate\Support\Carbon::parse($person->birth_date)->format('Y-m-d')) : null;
                    }
                }
            }

            // Delete ONLY existing values for the fields provided in the request
            // to allow for partial updates without data loss.
            $providedFields = array_keys($data);
            $fieldIdsToUpdate = [];
            foreach ($providedFields as $key) {
                if (isset($fieldMap[$key])) {
                    $fieldIdsToUpdate[] = $fieldMap[$key]['id'];
                }
            }

            $existingValuesByFieldId = LedgerEntryValue::where('entry_id', $entry->id)
                ->whereIn('field_id', $fieldIdsToUpdate)
                ->get()
                ->keyBy('field_id');

            if (!empty($fieldIdsToUpdate)) {
                LedgerEntryValue::where('entry_id', $entry->id)
                    ->whereIn('field_id', $fieldIdsToUpdate)
                    ->delete();
            }

            foreach ($data as $key => $value) {
                if ($key !== 'serialNumber' && $key !== 'entryId' && $key !== 'createdAt' && isset($fieldMap[$key])) {
                    $field = $fieldMap[$key];
                    $existingValue = $existingValuesByFieldId->get($field['id']);
                    $entryValue = [
                        'entry_id' => $entry->id,
                        'field_id' => $field['id'],
                    ];

                    // Store value in appropriate column based on field type
                    switch ($field['type']) {
                        case 'number':
                            $entryValue['value_number'] = $value ? (float) $value : null;
                            break;
                        case 'date':
                            $entryValue['value_date'] = $value ? $value : null;
                            break;
                        case 'boolean':
                            $entryValue['value_boolean'] = ($value !== null && $value !== '') ? filter_var($value, FILTER_VALIDATE_BOOLEAN) : null;
                            break;
                        case 'multi-select':
                        case 'personnel-multi-select':
                            if (is_array($value)) {
                                $entryValue['value_json'] = $value;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                            break;
                        case 'select':
                            if (is_array($value) && isset($value['value'])) {
                                $entryValue['value_string'] = $value['value'];
                            } elseif (is_array($value)) {
                                $entryValue['value_json'] = $value;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                            break;
                        case 'attachment':
                            if ($value instanceof UploadedFile) {
                                $entryValue['value_json'] = $this->storeLedgerAttachment($value, $id, $entry->id, $key);
                                $this->deleteStoredLedgerAttachment($existingValue);
                            } elseif (is_array($value) && !empty($value['path'])) {
                                $entryValue['value_json'] = $value;
                            } elseif ($value === null || $value === '') {
                                $this->deleteStoredLedgerAttachment($existingValue);
                                continue 2;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                            break;
                        default:
                            if (is_array($value)) {
                                $entryValue['value_json'] = $value;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                    }

                    LedgerEntryValue::create($entryValue);
                }
            }

            $this->syncDateDrivenArchiveState($ledger, $entry, $data);
            $entry->load(['person', 'values.field']);

            // Sync hajj-umrah entry to target ledger on update
            if ($id === 'hajj-umrah-ledger') {
                $this->syncHajjUmrahToTargetLedger($entry, $data);
            }

            // Manual Activity Log for Update
            $newAttributes = $entry->attributesToArray();
            $newValues = $entry->getFormattedValues();
            $newState = array_merge($newAttributes, $newValues);

            activity('ledger')
                ->performedOn($entry)
                ->causedBy(auth()->user())
                ->withProperties([
                    'attributes' => $newState,
                    'old' => $oldState
                ])
                ->log('updated');

            // Create reminder if requested
            $this->createReminderFromRequest($request, $entry, $entry->person_id, "تحديث قيد: {$ledger->name}", "تنبيه متابعة تحديث القيد رقم {$entry->serial_number} في {$ledger->name}");

            event(new LedgerEntryUpdated($entry, $ledger, auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث القيد بنجاح',
                'entry' => $entry,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث القيد: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function deleteEntry(Request $request, $id, $entryIndex)
    {
        try {
            $ledger = LedgerDefinition::findOrFail($id);
            $entry = LedgerEntry::findOrFail($entryIndex);

            if ($entry->ledger_id !== $id) {
                return response()->json([
                    'success' => false,
                    'message' => 'القيد غير موجود في هذا الدفتر',
                ], 404);
            }
            $entry->load('person', 'values.field');

            $personId = $entry->person_id;

            // If deleting a hajj-umrah entry, also delete the linked target ledger entry
            if ($id === 'hajj-umrah-ledger' && $personId) {
                $typeField = $entry->values->first(fn($v) => $v->field->key === 'type');
                $typeValue = $typeField?->value_string;
                if (!$typeValue && $typeField?->value_json) {
                    $typeJson = $typeField->value_json;
                    if (is_array($typeJson) && isset($typeJson['value'])) {
                        $typeValue = $typeJson['value'];
                    } elseif (is_string($typeJson)) {
                        $typeValue = $typeJson;
                    }
                }

                $isHajj = $typeValue === 'hajj';
                $targetLedgerId = $isHajj ? 'external-mission-ledger' : 'annual-leave-ledger';
                $dateKey = $isHajj ? 'travelDate' : 'fromDate';
                $sourceDateKey = $isHajj ? 'departureDate' : 'departureDate';

                $dateField = $entry->values->first(fn($v) => $v->field->key === $sourceDateKey);
                $dateValue = $dateField?->value_date?->format('Y-m-d') ?? $dateField?->value_string;

                if ($dateValue) {
                    $targetDateField = LedgerField::where('ledger_id', $targetLedgerId)->where('key', $dateKey)->first();
                    if ($targetDateField) {
                        $linkedEntry = LedgerEntry::where('ledger_id', $targetLedgerId)
                            ->where('person_id', $personId)
                            ->whereHas('values', function ($q) use ($targetDateField, $dateValue) {
                                $q->where('field_id', $targetDateField->id)
                                    ->where('value_string', $dateValue);
                            })
                            ->first();
                        if ($linkedEntry) {
                            $linkedEntry->delete();
                        }
                    }
                }
            }

            // Calculate reverting promotion data before deleting
            $revertData = null;
            if ($id === 'promotions-ledger' && $personId) {
                $revertData = $this->calculateRevertPromotionData($personId, $entry->id);
            }

            // Delete entry and its values (cascade delete handled by migration)
            $entry->delete();

            // Handle delete person if requested
            if ($request->boolean('delete_person') && $personId) {
                $person = Personnel::withoutGlobalScopes()->find($personId);
                if ($person) {
                    $person->delete();
                }
            }

            // Revert personnel promotion data
            if ($id === 'promotions-ledger' && $personId && $revertData) {
                Personnel::where('id', $personId)->update([
                    'rank_id' => $revertData['rank_id'],
                    'last_promotion_date' => $revertData['last_promotion_date'],
                ]);
            }

            event(new LedgerEntryDeleted($entry, $ledger, auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم حذف القيد بنجاح',
                'last_promotion_date' => $revertData['last_promotion_date'] ?? null,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف القيد: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function bulkArchiveEntries(Request $request, $id)
    {
        $validated = $request->validate([
            'entry_ids' => ['required', 'array', 'min:1'],
            'entry_ids.*' => ['integer'],
            'archive' => ['required', 'boolean'],
        ]);

        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $entryIds = collect($validated['entry_ids'])
                ->map(fn($entryId) => (int) $entryId)
                ->unique()
                ->values();
            $archive = (bool) $validated['archive'];

            $entries = LedgerEntry::with('values.field')
                ->where('ledger_id', $id)
                ->whereIn('id', $entryIds)
                ->get();

            if ($entries->count() !== $entryIds->count()) {
                return response()->json([
                    'success' => false,
                    'message' => 'بعض القيود المحددة غير موجودة في هذا الدفتر',
                ], 404);
            }

            $updatedCount = 0;
            $skipped = [];

            DB::transaction(function () use ($entries, $ledger, $archive, &$updatedCount, &$skipped) {
                foreach ($entries as $entry) {
                    if (!$entry instanceof LedgerEntry) {
                        $entry = LedgerEntry::with('values.field')->findOrFail($entry->id);
                    }
                    if (!$archive && $this->usesDateDrivenArchiveLedger($ledger)) {
                        $archiveDate = $this->getDateDrivenArchiveValue($ledger, $entry);

                        if ($this->shouldAutoArchiveByDate($ledger, $archiveDate)) {
                            $archiveDateField = $this->getDateDrivenArchiveField($ledger);
                            $skipped[] = [
                                'id' => $entry->id,
                                'reason' => 'لا يمكن الاستعادة لأن ' . ($archiveDateField?->label ?: 'تاريخ انتهاء القيد') . ' تم بلوغه بالفعل.',
                            ];
                            continue;
                        }
                    }
                    /** @var LedgerEntry $entry */
                    if (!$archive && $this->wouldDuplicateActiveDailyMissionOnRestore($ledger, $entry)) {
                        $skipped[] = [
                            'id' => $entry->id,
                            'reason' => 'لا يمكن الاستعادة لوجود مأمورية يومية سارية لنفس الفرد في نفس التاريخ.',
                        ];
                        continue;
                    }

                    if ((bool) $entry->is_archived === $archive) {
                        $updatedCount++;
                        continue;
                    }

                    $oldState = array_merge($entry->attributesToArray(), $entry->getFormattedValues());

                    $entry->forceFill(['is_archived' => $archive])->save();
                    $entry->refresh()->load(['person', 'values.field']);

                    $newState = array_merge($entry->attributesToArray(), $entry->getFormattedValues());

                    // activity('ledger')
                    //     ->performedOn($entry)
                    //     ->causedBy(auth()->user())
                    //     ->withProperties([
                    //         'attributes' => $newState,
                    //         'old' => $oldState,
                    //         'bulk' => true,
                    //     ])
                    //     ->log('updated');

                    event(new LedgerEntryUpdated($entry, $ledger, auth()->user()));

                    $updatedCount++;
                }
            });

            $actionName = $archive ? 'أرشفة' : 'استعادة';
            $skippedCount = count($skipped);

            if ($updatedCount === 0) {
                return response()->json([
                    'success' => false,
                    'message' => $skippedCount > 0
                        ? "تعذر {$actionName} القيود المحددة"
                        : 'لم يتم تحديث أي قيد',
                    'updated_count' => $updatedCount,
                    'skipped_count' => $skippedCount,
                    'skipped' => $skipped,
                ], 422);
            }

            return response()->json([
                'success' => true,
                'message' => $skippedCount > 0
                    ? "تم {$actionName} {$updatedCount} قيد وتعذر تنفيذ {$skippedCount} قيد"
                    : "تم {$actionName} {$updatedCount} قيد بنجاح",
                'updated_count' => $updatedCount,
                'skipped_count' => $skippedCount,
                'skipped' => $skipped,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تنفيذ العملية: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function bulkDeleteEntries(Request $request, $id)
    {
        $validated = $request->validate([
            'entry_ids' => ['required', 'array', 'min:1'],
            'entry_ids.*' => ['integer'],
        ]);

        try {
            $ledger = LedgerDefinition::findOrFail($id);
            $entryIds = collect($validated['entry_ids'])
                ->map(fn($entryId) => (int) $entryId)
                ->unique()
                ->values();

            $entries = LedgerEntry::where('ledger_id', $id)
                ->whereIn('id', $entryIds)
                ->get();

            if ($entries->count() !== $entryIds->count()) {
                return response()->json([
                    'success' => false,
                    'message' => 'بعض القيود المحددة غير موجودة في هذا الدفتر',
                ], 404);
            }

            $deletedCount = 0;
            $revertDataForPersonnel = [];

            DB::transaction(function () use ($entries, $ledger, $id, &$deletedCount, &$revertDataForPersonnel) {
                $excludeEntryIds = $entries->pluck('id')->toArray();

                if ($id === 'promotions-ledger') {
                    $uniquePersonIds = $entries->pluck('person_id')->filter()->unique();
                    foreach ($uniquePersonIds as $personId) {
                        $revertDataForPersonnel[$personId] = $this->calculateRevertPromotionData($personId, $excludeEntryIds);
                    }
                }

                foreach ($entries as $entry) {
                    /** @var \App\Models\LedgerEntry $entry */
                    $entry->delete();
                    event(new LedgerEntryDeleted($entry, $ledger, auth()->user()));
                    $deletedCount++;
                }

                if ($id === 'promotions-ledger' && !empty($revertDataForPersonnel)) {
                    foreach ($revertDataForPersonnel as $personId => $revertData) {
                        if ($revertData) {
                            Personnel::where('id', $personId)->update([
                                'rank_id' => $revertData['rank_id'],
                                'last_promotion_date' => $revertData['last_promotion_date'],
                            ]);
                        }
                    }
                }
            });

            return response()->json([
                'success' => true,
                'message' => "تم حذف {$deletedCount} قيد بنجاح",
                'deleted_count' => $deletedCount,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف القيود: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function diseaseReportingBulkStatus(Request $request)
    {
        $validated = $request->validate([
            'entry_ids' => ['required', 'array', 'min:1'],
            'entry_ids.*' => ['integer', 'distinct'],
            'archive' => ['required', 'boolean'],
        ]);

        try {
            $ledgerId = 'disease-reporting-ledger';
            $ledger = LedgerDefinition::with('fields')->findOrFail($ledgerId);
            $returnToWorkField = $ledger->fields->firstWhere('key', 'returnToWorkDate');

            if (!$returnToWorkField) {
                return response()->json([
                    'success' => false,
                    'message' => 'حقل تاريخ العودة للعمل غير موجود في دفتر الإبلاغ بالمرض',
                ], 422);
            }

            $entryIds = collect($validated['entry_ids'])
                ->map(fn($entryId) => (int) $entryId)
                ->unique()
                ->values();
            $archive = (bool) $validated['archive'];

            $entries = LedgerEntry::with('values.field')
                ->where('ledger_id', $ledgerId)
                ->whereIn('id', $entryIds)
                ->get();

            if ($entries->count() !== $entryIds->count()) {
                return response()->json([
                    'success' => false,
                    'message' => 'بعض البلاغات المحددة غير موجودة في دفتر الإبلاغ بالمرض',
                ], 404);
            }

            $updatedCount = 0;
            $statusDate = now()->toDateString();

            DB::transaction(function () use ($entries, $ledger, $returnToWorkField, $archive, $statusDate, &$updatedCount) {
                foreach ($entries as $entry) {
                    /** @var \App\Models\LedgerEntry $entry */
                    $oldState = array_merge($entry->attributesToArray(), $entry->getFormattedValues());

                    $entry->forceFill(['is_archived' => $archive])->save();

                    LedgerEntryValue::updateOrCreate(
                        ['entry_id' => $entry->id, 'field_id' => $returnToWorkField->id],
                        [
                            'value_date' => $archive ? $statusDate : null,
                            'value_string' => null,
                            'value_number' => null,
                            'value_boolean' => null,
                        ],
                    );

                    $entry->refresh()->load(['person', 'values.field']);
                    $newState = array_merge($entry->attributesToArray(), $entry->getFormattedValues());

                    event(new LedgerEntryUpdated($entry, $ledger, auth()->user()));
                    $updatedCount++;
                }
            });

            return response()->json([
                'success' => true,
                'message' => $archive
                    ? "تم أرشفة {$updatedCount} بلاغ بنجاح"
                    : "تم استعادة {$updatedCount} بلاغ بنجاح",
                'updated_count' => $updatedCount,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث حالة البلاغات: ' . $e->getMessage(),
            ], 500);
        }
    }

    private function wouldDuplicateActiveDailyMissionOnRestore(LedgerDefinition $ledger, LedgerEntry $entry): bool
    {
        if ($ledger->id !== 'daily-mission-ledger' || empty($entry->person_id)) {
            return false;
        }

        $travelDateField = $ledger->fields->firstWhere('key', 'travelDate');
        if (!$travelDateField) {
            return false;
        }

        $value = $entry->relationLoaded('values')
            ? $entry->values->firstWhere('field_id', $travelDateField->id)
            : LedgerEntryValue::where('entry_id', $entry->id)->where('field_id', $travelDateField->id)->first();

        if (!$value) {
            return false;
        }

        $travelDate = $this->normalizeLedgerDateValue($value->value_date ?? $value->value_string);
        if (!$travelDate) {
            return false;
        }

        return LedgerEntry::where('ledger_id', $ledger->id)
            ->where('person_id', $entry->person_id)
            ->where('is_archived', false)
            ->where('id', '!=', $entry->id)
            ->whereHas('values', function ($query) use ($travelDateField, $travelDate) {
                $query->where('field_id', $travelDateField->id)
                    ->where(function ($dateQuery) use ($travelDate) {
                        $dateQuery->where('value_date', $travelDate)
                            ->orWhere('value_string', 'LIKE', $travelDate . '%');
                    });
            })
            ->exists();
    }

    public function exportFields($id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                }
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'ledger_id' => $ledger->id,
                'ledger_name' => $ledger->name,
                'fields' => $ledger->fields->map(function ($field) {
                    return [
                        'id' => $field->id,
                        'key' => $field->key,
                        'label' => $field->label,
                        'type' => $field->type,
                        'sort_order' => $field->sort_order,
                        'required' => (bool) $field->required,
                        'options' => $field->options,
                    ];
                }),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير الحقول: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportEntries(Request $request, $id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                },
                'entries' => function ($q) {
                    $q->with(['values', 'person.department']);
                }
            ])->findOrFail($id);

            $today = date('Y-m-d');
            $endKeys = ['returnDate', 'endDate', 'toDate', 'durationTo', 'returnToWorkDate', 'delegationTo', 'secondmentEndDate', 'renewalDate', 'liftDate'];
            $archiveField = $ledger->fields->whereIn('key', $endKeys)->first();
            $valCol = 'value_string';
            $emptyCheck = "";

            if ($archiveField) {
                $valCol = match (strtolower((string) $archiveField->type)) {
                    'number', 'currency', 'float', 'integer' => 'value_number',
                    'date' => 'value_date',
                    'boolean' => 'value_boolean',
                    default => 'value_string',
                };
                $emptyCheck = ($valCol === 'value_string') ? " AND v.{$valCol} != ''" : "";
            }

            $data = $ledger->entries->map(function ($entry) use ($ledger) {
                $row = [
                    'id' => $entry->id,
                    'serial_number' => $entry->serial_number,
                    'person_id' => $entry->person_id,
                    'notes' => $entry->notes,
                ];

                foreach ($ledger->fields as $field) {
                    if ($field->key === 'workUnit') {
                        $isExternal = $ledger->id === 'external-delegation-ledger' 
                            || $ledger->id === 'foreign-ministry-secondment-ledger'
                            || $ledger->id === 'external-departments-transfers-ledger';
                        if ($isExternal && $entry->person && $entry->person->department) {
                            $row[$field->key] = \App\Helpers\ArabicHelper::arabicDigits($entry->person->department->name);
                            continue;
                        }
                    }

                    $value = $entry->values->firstWhere('field_id', $field->id);
                    $row[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                }

                return $row;
            });

            // Calculate Counts for Badges
            $activeCountQuery = LedgerEntry::where('ledger_id', $id);
            $archiveCountQuery = LedgerEntry::where('ledger_id', $id);

            // Apply shared filters (person_id, active_today)
            if ($request->has('person_id') && !empty($request->input('person_id'))) {
                $activeCountQuery->where('person_id', $request->person_id);
                $archiveCountQuery->where('person_id', $request->person_id);
            }

            if ($request->has('active_today') && $request->input('active_today') == 'true') {
                $activeCountQuery->where('ledger_entries.person_id', '>', 0);
                $archiveCountQuery->where('ledger_entries.person_id', '>', 0);
            }

            // Status Logic for Counts
            $activeCountQuery->where('is_archived', false);
            if ($this->usesDateDrivenArchiveLedger($ledger)) {
                $sql = $this->getDateDrivenArchiveExistsSql($ledger, $today);
                if ($sql) {
                    $activeCountQuery->whereRaw("NOT {$sql}");
                }
            }

            if ($this->usesDateDrivenArchiveLedger($ledger)) {
                $sql = $this->getDateDrivenArchiveExistsSql($ledger, $today);
                if ($sql) {
                    $archiveCountQuery->where(function ($q) use ($sql) {
                        $q->where('is_archived', true)
                            ->orWhereRaw($sql);
                    });
                } else {
                    $archiveCountQuery->where('is_archived', true);
                }
            } else {
                $archiveCountQuery->where('is_archived', true);
            }

            $activeCount = $activeCountQuery->count();
            $archiveCount = $archiveCountQuery->count();

            $totalData = $ledger->entries->count();
            $totalFiltered = $data->count();

            return response()->json([
                "draw" => intval($request->input('draw', 1)),
                "recordsTotal" => intval($totalData),
                "recordsFiltered" => intval($totalFiltered),
                "data" => $data,
                "counts" => [
                    "active" => $activeCount,
                    "archive" => $archiveCount
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Export error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير البيانات: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportFullJson($id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                },
                'entries' => function ($q) {
                    $q->with('values');
                }
            ])->findOrFail($id);

            $fields = $ledger->fields->map(function ($field) {
                return [
                    'key' => $field->key,
                    'label' => $field->label,
                    'type' => $field->type,
                    'sort_order' => $field->sort_order,
                    'required' => (bool) $field->required,
                ];
            });

            $entries = $ledger->entries->map(function ($entry) use ($ledger) {
                $row = [
                    'serial_number' => $entry->serial_number,
                    'notes' => $entry->notes,
                ];

                foreach ($ledger->fields as $field) {
                    $value = $entry->values->firstWhere('field_id', $field->id);
                    $row[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                }

                return $row;
            });

            $exportData = [
                'ledger' => [
                    'id' => $ledger->id,
                    'name' => $ledger->name,
                    'category' => $ledger->category,
                    'description' => $ledger->description,
                ],
                'fields' => $fields,
                'entries' => $entries,
            ];

            $fileName = "ledger_{$ledger->id}_export_" . now()->format('Y-m-d_H-i') . ".json";

            return response()->streamDownload(function () use ($exportData) {
                echo json_encode($exportData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
            }, $fileName, [
                'Content-Type' => 'application/json',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير الملف: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportAllLedgers()
    {
        try {
            $ledgers = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                },
                'entries' => function ($q) {
                    $q->with('values');
                }
            ])->get();

            $exportData = $ledgers->map(function ($ledger) {
                $fields = $ledger->fields->map(function ($field) {
                    return [
                        'key' => $field->key,
                        'label' => $field->label,
                        'type' => $field->type,
                        'sort_order' => $field->sort_order,
                        'required' => (bool) $field->required,
                    ];
                });

                $entries = $ledger->entries->map(function ($entry) use ($ledger) {
                    $row = [
                        'serial_number' => $entry->serial_number,
                        'notes' => $entry->notes,
                    ];

                    foreach ($ledger->fields as $field) {
                        $value = $entry->values->firstWhere('field_id', $field->id);
                        $row[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                    }

                    return $row;
                });

                return [
                    'ledger' => [
                        'id' => $ledger->id,
                        'name' => $ledger->name,
                        'category' => $ledger->category,
                        'description' => $ledger->description,
                    ],
                    'fields' => $fields,
                    'entries' => $entries,
                ];
            });

            $fileName = "all_ledgers_export_" . now()->format('Y-m-d_H-i') . ".json";

            return response()->streamDownload(function () use ($exportData) {
                echo json_encode(['ledgers' => $exportData], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
            }, $fileName, [
                'Content-Type' => 'application/json',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير جميع الدفاتر: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function getLedgerDefinition($id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                }
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'ledger' => $ledger
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب بيانات الدفتر: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function getDefinition($id)
    {
        try {
            $this->authorizeDashboardLedgerReadAccess((string) $id);
            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                }
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'ledger' => $ledger
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    public function alimonyReport()
    {
        $this->authorizeDashboardFixedRouteAccess(
            'view-ledgers',
            DashboardTestPermissions::permission('deviants-secret-monitoring', 'alimony-ledger'),
        );

        $ledger = LedgerDefinition::with([
            'fields' => function ($q) {
                $q->orderBy('sort_order');
            }
        ])->findOrFail('alimony-ledger');

        return Inertia::render('dashboard/ledgers/AlimonyReport', [
            'ledger' => $ledger,
        ]);
    }

    public function alimonyReportData()
    {
        try {
            $this->authorizeDashboardFixedRouteAccess(
                'view-ledgers',
                DashboardTestPermissions::permission('deviants-secret-monitoring', 'alimony-ledger'),
            );

            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                }
            ])->findOrFail('alimony-ledger');

            // Get all persons who have entries in alimony-ledger
            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;

            $personIdsQuery = LedgerEntry::where('ledger_id', 'alimony-ledger')
                ->whereNotNull('person_id');

            if ($defaultDeptId) {
                $personIdsQuery->whereHas('person', function ($q) use ($defaultDeptId) {
                    $q->where('department_id', $defaultDeptId);
                });
            }

            $personIds = $personIdsQuery->distinct()
                ->pluck('person_id');

            $personnel = Personnel::whereIn('id', $personIds)
                ->with(['rank', 'subDepartment'])
                ->get()
                ->map(function ($person) use ($ledger) {
                    $entries = LedgerEntry::where('ledger_id', 'alimony-ledger')
                        ->where('person_id', $person->id)
                        ->with(['values.field', 'reminder' => function($q) {
                            $q->where('user_id', auth()->id());
                        }])
                        ->orderBy('serial_number')
                        ->get();

                    $formattedEntries = $entries->map(function ($entry) use ($ledger) {
                        $data = [
                            'id' => $entry->id,
                            'serialNumber' => $entry->serial_number,
                            'notes' => $entry->notes,
                            'reminder' => $entry->reminder,
                            'created_at' => $entry->created_at?->format('Y-m-d'),
                        ];
                        foreach ($ledger->fields as $field) {
                            $value = $entry->values->firstWhere('field_id', $field->id);
                            $val = $value ? $this->getFieldValue($value, $field) : null;

                            // Don't overwrite basic info if already set and the value is null
                            if ($val !== null || !isset($data[$field->key])) {
                                $data[$field->key] = $val;
                            }
                        }
                        return $data;
                    });

                    return [
                        'id' => $person->id,
                        'name' => $person->name,
                        'police_number' => $person->police_number,
                        'rank' => $person->rank ? ['title' => $person->rank->title] : null,
                        'sub_department' => $person->subDepartment ? ['name' => $person->subDepartment->name] : null,
                        'entries_count' => $entries->count(),
                        'entries' => $formattedEntries,
                    ];
                });

            return response()->json([
                'personnel' => $personnel,
                'fields' => $ledger->fields,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function diseaseReportingReport()
    {
        $this->authorizeDashboardFixedRouteAccess(
            'view-ledgers',
            DashboardTestPermissions::permission('sick', 'disease-reporting-ledger'),
        );

        $ledger = LedgerDefinition::with([
            'fields' => function ($q) {
                $q->orderBy('sort_order');
            }
        ])->findOrFail('disease-reporting-ledger');

        return Inertia::render('dashboard/ledgers/DiseaseReportingReport', [
            'ledger' => $ledger,
        ]);
    }

    public function diseaseReportingReportData(Request $request)
    {
        try {
            $this->authorizeDashboardFixedRouteAccess(
                'view-ledgers',
                DashboardTestPermissions::permission('sick', 'disease-reporting-ledger'),
            );

            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                }
            ])->findOrFail('disease-reporting-ledger');

            $status = $request->input('status', 'active');
            $today = date('Y-m-d');
            $archiveField = $ledger->fields->where('key', 'returnToWorkDate')->first();

            // Get all unique person IDs in this ledger
            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;

            $personIdsQuery = LedgerEntry::where('ledger_id', 'disease-reporting-ledger')
                ->whereNotNull('person_id')
                ->whereHas('person', function ($q) use ($defaultDeptId) {
                    $q->doesntHaveExternalTransfers();

                    if ($defaultDeptId) {
                        $q->where('department_id', $defaultDeptId);
                    }
                });

            $personIds = $personIdsQuery->distinct()
                ->pluck('person_id');

            $activeCount = 0;
            $archiveCount = 0;

            $personnel = Personnel::whereIn('id', $personIds)
                ->doesntHaveExternalTransfers()
                ->with(['rank', 'subDepartment'])
                ->get()
                ->map(function ($person) use ($ledger, $status, $today, $archiveField, &$activeCount, &$archiveCount) {
                    $allEntries = LedgerEntry::where('ledger_id', 'disease-reporting-ledger')
                        ->where('person_id', $person->id)
                        ->with(['values.field', 'reminder' => function($q) {
                            $q->where('user_id', auth()->id());
                        }])
                        ->orderBy('id', 'desc')
                        ->get();

                    $latestEntry = $allEntries->first();
                    if (!$latestEntry)
                        return null;

                    // Determine if latest entry is archived
                    $isArchived = $latestEntry->is_archived;
                    if (!$isArchived && $archiveField) {
                        $endVal = $latestEntry->values->firstWhere('field_id', $archiveField->id);
                        if ($endVal && $endVal->value_date && $endVal->value_date->format('Y-m-d') <= $today) {
                            $isArchived = true;
                        }
                    }

                    if ($isArchived)
                        $archiveCount++;
                    else
                        $activeCount++;

                    // Filter based on status for the returned list
                    if ($status === 'active' && $isArchived)
                        return null;
                    if ($status === 'archive' && !$isArchived)
                        return null;

                    // Format entries for history
                    $formattedEntries = $allEntries->map(function ($entry) use ($ledger) {
                        $data = [
                            'id' => $entry->id,
                            'serialNumber' => $entry->serial_number,
                            'notes' => $entry->notes,
                            'created_at' => $entry->created_at?->format('Y-m-d'),
                            'is_archived' => $entry->is_archived,
                            'reminder' => $entry->reminder,
                        ];
                        foreach ($ledger->fields as $field) {
                            $value = $entry->values->firstWhere('field_id', $field->id);
                            $val = $value ? $this->getFieldValue($value, $field) : null;
                            if ($val !== null || !isset($data[$field->key])) {
                                $data[$field->key] = $val;
                            }
                        }
                        return $data;
                    });

                    $latestEntryData = $formattedEntries->first();

                    return array_merge($latestEntryData, [
                        'person_id_real' => $person->id,
                        'name' => $person->name,
                        'police_number' => $person->police_number,
                        'rank' => $person->rank ? ['title' => $person->rank->title] : null,
                        'sub_department' => $person->subDepartment ? ['name' => $person->subDepartment->name] : null,
                        'entries_count' => $allEntries->count(),
                        'all_entries' => $formattedEntries,
                        'latest_entry_id' => $latestEntry->id,
                        'is_archived_actual' => $isArchived,
                    ]);
                })->filter()->values();

            return response()->json([
                'personnel' => $personnel,
                'fields' => $ledger->fields,
                'counts' => [
                    'active' => $activeCount,
                    'archive' => $archiveCount,
                    'total' => $activeCount + $archiveCount
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function medicalActiveReport()
    {
        $this->authorizeDashboardFixedRouteAccess(
            'view-ledgers',
            DashboardTestPermissions::permission('sick', 'medical-active-report'),
        );

        $ledger = LedgerDefinition::with([
            'fields' => function ($q) {
                $q->orderBy('sort_order');
            }
        ])->findOrFail('medical-decisions-ledger');

        return Inertia::render('dashboard/ledgers/MedicalActiveReport', [
            'ledger' => $ledger,
        ]);
    }

    public function medicalActiveReportData(Request $request)
    {
        try {
            $this->authorizeDashboardFixedRouteAccess(
                'view-ledgers',
                DashboardTestPermissions::permission('sick', 'medical-active-report'),
            );

            $ledger = LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                }
            ])->findOrFail('medical-decisions-ledger');

            $status = $request->input('status', 'active');
            $search = $request->input('search');
            if (is_array($search)) {
                $search = $search['value'] ?? '';
            }
            $today = date('Y-m-d');

            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;

            $personnelQuery = Personnel::query()
                ->whereHas('ledgerEntries', function ($q) {
                    $q->where('ledger_id', 'medical-decisions-ledger');
                })
                ->with(['rank', 'subDepartment']);

            if ($defaultDeptId) {
                $personnelQuery->where('department_id', $defaultDeptId);
            }

            if ($search) {
                $personnelQuery->where(function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                        ->orWhere('police_number', 'LIKE', "%{$search}%")
                        ->orWhereHas('ledgerEntries', function ($sq) use ($search) {
                            $sq->where('ledger_id', 'medical-decisions-ledger')
                                ->where('notes', 'LIKE', "%{$search}%");
                        });
                });
            }

            $personnelList = $personnelQuery->get();
            $personIds = $personnelList->pluck('id');

            $allEntriesByPerson = LedgerEntry::where('ledger_id', 'medical-decisions-ledger')
                ->whereIn('person_id', $personIds)
                ->with(['values.field', 'reminder' => function($q) {
                    $q->where('user_id', auth()->id());
                }])
                ->orderBy('id', 'desc')
                ->get()
                ->groupBy('person_id');

            $activeCountTotal = 0;
            $archiveCountTotal = 0;

            // We need counts for ALL matching personnel (ignoring current tab status)
            // But wait, the original code calculates counts based on all unique people who EVER had an entry.
            // If we filter by search, the counts should probably reflect the search too?
            // Actually, usually counts in tabs like "Active (5) | Archive (10)" should reflect the search result.

            $processedPersonnel = $personnelList->map(function ($person) use ($ledger, $status, $today, $allEntriesByPerson, &$activeCountTotal, &$archiveCountTotal) {
                $allEntries = $allEntriesByPerson->get($person->id) ?: collect();
                $latestEntry = $allEntries->first();
                if (!$latestEntry)
                    return null;

                // Format ALL entries for history
                $formattedEntries = $allEntries->map(function ($entry) use ($ledger, $today) {
                    /** @var \App\Models\LedgerEntry $entry */
                    $data = [
                        'id' => $entry->id,
                        'serialNumber' => $entry->serial_number,
                        'notes' => $entry->notes,
                        'created_at' => $entry->created_at?->format('Y-m-d'),
                        'is_archived' => $entry->is_archived,
                        'reminder' => $entry->reminder,
                    ];

                    foreach ($ledger->fields as $field) {
                        $value = $entry->values->firstWhere('field_id', $field->id);
                        $data[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                    }

                    // Unified Archiving Logic
                    $isArchived = $entry->is_archived || $this->shouldAutoArchiveByDate($ledger, $this->getDateDrivenArchiveValue($ledger, $entry), $today);
                    $data['is_archived_actual'] = $isArchived;

                    return $data;
                });

                $latestEntryData = $formattedEntries->first();
                if (!$latestEntryData)
                    return null;

                $isArchived = $latestEntryData['is_archived_actual'];

                if ($isArchived)
                    $archiveCountTotal++;
                else
                    $activeCountTotal++;

                // Filter based on status for the returned list
                if ($status === 'active' && $isArchived)
                    return null;
                if ($status === 'archive' && !$isArchived)
                    return null;

                return array_merge($latestEntryData, [
                    'person_id_real' => $person->id,
                    'name' => $person->name,
                    'police_number' => $person->police_number,
                    'rank' => $person->rank ? ['title' => $person->rank->title] : null,
                    'sub_department' => $person->subDepartment ? ['name' => $person->subDepartment->name] : null,
                    'entries_count' => $allEntries->count(),
                    'all_entries' => $formattedEntries,
                    'latest_entry_id' => $latestEntry->id,
                    'is_archived_actual' => $isArchived,
                ]);
            })->filter()->values();

            return response()->json([
                'success' => true,
                'data' => $processedPersonnel,
                'fields' => $ledger->fields,
                'counts' => [
                    'active' => $activeCountTotal,
                    'archive' => $archiveCountTotal,
                    'total' => $activeCountTotal + $archiveCountTotal
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function incentiveBonusesReport()
    {
        $this->authorizeDashboardFixedRouteAccess(
            'view-ledgers',
            DashboardTestPermissions::permission('specialized', 'incentive-bonuses-ledger'),
        );

        $ledger = LedgerDefinition::with([
            'fields' => function ($q) {
                $q->orderBy('sort_order');
            }
        ])->findOrFail('incentive-bonuses-ledger');

        return Inertia::render('dashboard/ledgers/IncentiveBonusesReport', [
            'ledger' => $ledger,
        ]);
    }

    public function incentiveBonusesReportData()
    {
        try {
            $this->authorizeDashboardFixedRouteAccess(
                'view-ledgers',
                DashboardTestPermissions::permission('specialized', 'incentive-bonuses-ledger'),
            );

            $ledger = LedgerDefinition::where('id', 'incentive-bonuses-ledger')
                ->with(['fields' => function ($q) {
                    $q->orderBy('sort_order'); }])
                ->firstOrFail();

            $bonusDateField = $ledger->fields->where('key', 'bonusGrantDate')->first();

            // Fetch all personnel with their collective incentive bonuses
            $defaultDept = Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;

            $personnelQuery = Personnel::with(['rank', 'subDepartment'])
                ->doesntHaveExternalTransfers()
                ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id');

            if ($defaultDeptId) {
                $personnelQuery->where('personnel.department_id', $defaultDeptId);
            }

            $personnel = $personnelQuery->orderBy('ranks.id') // Primary sorting by rank
                ->orderBy('personnel.name')
                ->select('personnel.*')
                ->get();

            // If we don't have the bonusDateField, we should still return personnel but maybe with empty years
            $bonusDateFieldId = $bonusDateField ? $bonusDateField->id : null;

            // Get all incentive bonus entries
            $entriesByPerson = LedgerEntry::where('ledger_id', 'incentive-bonuses-ledger')
                ->whereNotNull('person_id')
                ->with('values')
                ->get()
                ->groupBy('person_id');

            $data = $personnel->map(function ($person) use ($entriesByPerson, $bonusDateFieldId) {
                $entries = $entriesByPerson->get($person->id) ?: collect();

                // Sort by date then format to years
                $years = $entries->map(function ($entry) use ($bonusDateFieldId) {
                    if (!$bonusDateFieldId)
                        return null;
                    $val = $entry->values->where('field_id', $bonusDateFieldId)->first();
                    if ($val && ($val->value_date || $val->value_text)) {
                        $dateStr = $val->value_date ?: $val->value_text;
                        return date('Y', strtotime($dateStr));
                    }
                    return null;
                })->filter()->sort()->values();

                return [
                    'id' => $person->id,
                    'person_id_real' => $person->id,
                    'name' => $person->name,
                    'police_number' => $person->police_number,
                    'rank' => $person->rank ? ['title' => $person->rank->title] : null,
                    'rank_id' => $person->rank_id,
                    'bonus_years' => $years,
                ];
            });

            return response()->json([
                'personnel' => $data,
                'fields' => $ledger->fields,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * دفتر ٤٣ — Monthly Attendance Page (Inertia render)
     */
    public function ledger43(Request $request)
    {
        $this->authorizeDashboardFixedRouteAccess(
            'view-ledgers',
            DashboardTestPermissions::permission('ledger43', 'reports.ledger43'),
        );

        $defaultDept = Department::where('default', true)->first();
        $subDepartments = [];
        if ($defaultDept) {
            $subDepartments = SubDepartment::where('department_id', $defaultDept->id)
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray();
        }

        return Inertia::render('dashboard/ledgers/Ledger43', [
            'defaultDepartment' => $defaultDept ? ['id' => $defaultDept->id, 'name' => $defaultDept->name] : null,
            'subDepartments' => $subDepartments,
            'initialSubDept' => $request->query('sub_department_id'),
            'initialMonth' => $request->query('month'),
        ]);
    }

    /**
     * دفتر ٤٣ — Monthly Attendance Data API
     */
    public function ledger43Data(Request $request)
    {
        try {
            $this->authorizeDashboardFixedRouteAccess(
                'view-ledgers',
                DashboardTestPermissions::permission('ledger43', 'reports.ledger43'),
            );

            $month = $request->input('month', date('Y-m')); // YYYY-MM
            $subDeptId = $request->input('sub_department_id');

            $defaultDept = Department::where('default', true)->first();
            if (!$defaultDept) {
                return response()->json(['personnel' => [], 'days_in_month' => 30]);
            }

            $startDate = \Carbon\Carbon::parse($month . '-01');
            $daysInMonth = $startDate->daysInMonth;
            $monthStart = $startDate->format('Y-m-d');
            $monthEnd = $startDate->copy()->endOfMonth()->format('Y-m-d');

            // --- Pre-fetch all relevant ledger field IDs once for performance ---
            $f = function ($l, $k) {
                return DB::table('ledger_fields')->where('ledger_id', $l)->where('key', $k)->value('id') ?? 0; };

            $fieldIds = [
                'absF' => $f('absent-personnel-ledger', 'absenceDate'),
                'absT' => $f('absent-personnel-ledger', 'returnDate'),
                'susF' => $f('suspended-personnel-ledger', 'appointmentDate'),
                'susExtF' => $f('suspended-personnel-ledger', 'suspensionExtensionFrom'),
                'susExtT' => $f('suspended-personnel-ledger', 'suspensionExtensionTo'),
                'susT' => $f('suspended-personnel-ledger', 'returnToWorkDate'),
                'intDegF' => $f('internal-delegation-ledger', 'delegationFrom'),
                'intDegT' => $f('internal-delegation-ledger', 'delegationTo'),
                'extDegF' => $f('external-delegation-ledger', 'delegationFrom'),
                'extDegT' => $f('external-delegation-ledger', 'delegationTo'),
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
                'intMisF' => $f('internal-mission-ledger', 'travelDate'),
                'intMisT' => $f('internal-mission-ledger', 'returnDate'),
                'extMisF' => $f('external-mission-ledger', 'travelDate'),
                'extMisT' => $f('external-mission-ledger', 'returnDate'),
                'pkMisF' => $f('peacekeeping-mission-ledger', 'travelDate'),
                'pkMisT' => $f('peacekeeping-mission-ledger', 'returnDate'),
                'disF' => $f('disease-reporting-ledger', 'diseaseReportingDate'),
                'disT' => $f('disease-reporting-ledger', 'returnToWorkDate'),
                'extTrF' => $f('external-departments-transfers-ledger', 'transferDate'),
            ];

            $bannedFieldIds = [
                $f('service-termination-ledger', 'terminationDate'),
                $f('service-termination-retirement-ledger', 'serviceTerminationDate'),
                $f('service-termination-death-ledger', 'serviceTerminationDate'),
                $f('service-termination-resignation-ledger', 'resignationResponseDate'),
                $f('service-termination-evaluation-ledger', 'terminationDecisionDate'),
                $f('service-termination-absence-ledger', 'terminationDecisionDate'),
                $f('external-departments-transfers-ledger', 'transferDate'),
                $f('pensions-register-ledger', 'serviceTerminationDate'),
            ];
            $bannedFieldIds = array_filter($bannedFieldIds);

            // Get personnel — exclude anyone fully terminated before this month starts
            $query = Personnel::with(['rank', 'subDepartment'])
                ->where('department_id', $defaultDept->id)
                ->where(function ($q) use ($monthEnd) {
                    $q->whereNull('hire_date')
                      ->orWhere('hire_date', '<=', $monthEnd);
                })
                ->whereNotExists(function ($q) use ($bannedFieldIds, $monthStart) {
                    // Exclude personnel whose termination date falls before the month (fully outside)
                    $q->select(DB::raw(1))
                        ->from('ledger_entries as le_tr')
                        ->join('ledger_entry_values as lev_tr', 'le_tr.id', '=', 'lev_tr.entry_id')
                        ->whereColumn('le_tr.person_id', 'personnel.id')
                        ->whereIn('le_tr.ledger_id', Personnel::BANNED_LEDGER_IDS)
                        ->whereIn('lev_tr.field_id', $bannedFieldIds)
                        ->where('le_tr.is_archived', false)
                        ->where('lev_tr.value_date', '<', $monthStart)
                        ->whereNotExists(function ($sub) use ($monthStart) {
                            $sub->select(DB::raw(1))
                                ->from('ledger_entry_values as lev_ret')
                                ->join('ledger_fields as lf_ret', 'lev_ret.field_id', '=', 'lf_ret.id')
                                ->whereColumn('lev_ret.entry_id', 'le_tr.id')
                                ->where('lf_ret.key', 'returnDate')
                                ->whereNotNull('lev_ret.value_date')
                                ->where('lev_ret.value_date', '<', $monthStart);
                        });
                });

            if ($subDeptId) {
                $query->whereIn('sub_department_id', SubDepartment::getRecursiveIds((int) $subDeptId));
            }

            $personnel = $query->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
                ->orderBy('ranks.id')
                ->orderBy('personnel.name')
                ->select('personnel.*')
                ->get();

            // Pre-fetch all relevant ledger entries for these personnel for the month
            $personnelIds = $personnel->pluck('id')->toArray();

            // We need to check ALL entries that could overlap with this month
            // i.e. entries where: from_date <= monthEnd AND (to_date >= monthStart OR to_date IS NULL)
            // Fetch entries for relevant ledgers
            $relevantLedgers = [
                'absent-personnel-ledger',
                'suspended-personnel-ledger',
                'internal-delegation-ledger',
                'external-delegation-ledger',
                'foreign-ministry-secondment-ledger',
                'annual-leave-ledger',
                'emergency-leave-ledger',
                'sick-leave-ledger',
                'special-leave-ledger',
                'internal-mission-ledger',
                'external-mission-ledger',
                'peacekeeping-mission-ledger',
                'disease-reporting-ledger',
                'external-departments-transfers-ledger',
                'service-termination-ledger',
                'service-termination-retirement-ledger',
                'service-termination-death-ledger',
                'service-termination-resignation-ledger',
                'service-termination-evaluation-ledger',
                'service-termination-absence-ledger',
                'pensions-register-ledger',
            ];

            // Get all entries matching these personnel in these ledgers
            $entries = LedgerEntry::whereIn('person_id', $personnelIds)
                ->whereIn('ledger_id', $relevantLedgers)
                ->with('values')
                ->get()
                ->groupBy('person_id');

            // Get active rests for the month
            $rests = \App\Models\Rest::whereIn('personnel_id', $personnelIds)
                ->where('from_date', '<=', $monthEnd)
                ->where('to_date', '>=', $monthStart)
                ->get()
                ->groupBy('personnel_id');

            // Get absences for the month
            $absences = \App\Models\Absence::whereIn('personnel_id', $personnelIds)
                ->where('date', '<=', $monthEnd)
                ->where('date', '>=', $monthStart)
                ->get()
                ->groupBy('personnel_id');

            // Get active hospitals for the month
            $hospitals = \App\Models\Hospital::whereIn('personnel_id', $personnelIds)
                ->where('start_date', '<=', $monthEnd)
                ->where(function ($q) use ($monthStart) {
                    $q->whereNull('end_date')->orWhere('end_date', '>=', $monthStart);
                })
                ->get()
                ->groupBy('personnel_id');



            // Get active teams for the month
            $teamAssignments = DB::table('team_personnel')
                ->join('teams', 'team_personnel.team_id', '=', 'teams.id')
                ->where('teams.status', 'active')
                ->whereIn('team_personnel.personnel_id', $personnelIds)
                ->where(function ($q) use ($monthEnd) {
                    $q->whereNull('teams.start_date')
                        ->orWhere('teams.start_date', '<=', $monthEnd);
                })
                ->where(function ($q) use ($monthStart) {
                    $q->whereNull('teams.end_date')
                        ->orWhere('teams.end_date', '>=', $monthStart);
                })
                ->select('team_personnel.personnel_id', 'teams.start_date', 'teams.end_date')
                ->get()
                ->groupBy('personnel_id');

            // Status check functions
            $checkDateRange = function ($personEntries, $ledgerId, $fromFieldId, $toFieldId, $date) {
                if (!$personEntries || !$fromFieldId || !$toFieldId)
                    return false;
                foreach ($personEntries as $entry) {
                    if ($entry->ledger_id !== $ledgerId)
                        continue;
                    $fromVal = $entry->values->where('field_id', $fromFieldId)->first();
                    $toVal = $entry->values->where('field_id', $toFieldId)->first();
                    $from = $fromVal ? ($fromVal->value_date ? $fromVal->value_date->format('Y-m-d') : $fromVal->value_string) : null;
                    $to = $toVal ? ($toVal->value_date ? $toVal->value_date->format('Y-m-d') : $toVal->value_string) : null;
                    if ($from && $from <= $date && ($to === null || $to === '' || $to >= $date)) {
                        return true;
                    }
                }
                return false;
            };

            $today = \Carbon\Carbon::now()->format('Y-m-d');

            $data = $personnel->map(function ($person) use ($entries, $rests, $absences, $hospitals, $teamAssignments, $fieldIds, $checkDateRange, $daysInMonth, $startDate, $today, $monthStart, $bannedFieldIds) {
                $personEntries = $entries->get($person->id) ?: collect();

                // Check for banned ledger entries (termination, retirement, death, resignation, external transfer)
                $terminationDate = null;
                $terminationLedgerId = null;
                $hasActiveBannedEntry = false;
                foreach ($personEntries as $entry) {
                    if (in_array($entry->ledger_id, Personnel::BANNED_LEDGER_IDS) && !$entry->is_archived) {
                        $returnDateVal = null;
                        foreach ($entry->values as $val) {
                            if ($val->field && $val->field->key === 'returnDate') {
                                $returnDateVal = $val->value_date ? $val->value_date->format('Y-m-d') : $val->value_string;
                                break;
                            }
                        }
                        if ($returnDateVal && $returnDateVal < $monthStart) {
                            continue;
                        }

                        $hasActiveBannedEntry = true;
                        $dateVal = null;
                        foreach ($entry->values as $val) {
                            if ($val->field && in_array($val->field_id, $bannedFieldIds)) {
                                $dateVal = $val;
                                break;
                            }
                        }
                        $dateStr = $dateVal ? ($dateVal->value_date ? $dateVal->value_date->format('Y-m-d') : $dateVal->value_string) : null;
                        if ($dateStr) {
                            $terminationDate = $dateStr;
                            $terminationLedgerId = $entry->ledger_id;
                            break;
                        }
                    }
                }

                // If terminated or transferred before this month, skip them entirely
                if ($hasActiveBannedEntry && $terminationDate && $terminationDate < $monthStart) {
                    return null;
                }

                // If they have an active banned entry but no date, skip them entirely
                if ($hasActiveBannedEntry && !$terminationDate) {
                    return null;
                }
                $personRests = $rests->get($person->id) ?: collect();
                $personAbsences = $absences->get($person->id) ?: collect();
                $personHospitals = $hospitals->get($person->id) ?: collect();
                $personTeams = $teamAssignments->get($person->id) ?: collect();

                $days = [];
                for ($d = 1; $d <= $daysInMonth; $d++) {
                    $date = $startDate->copy()->day($d)->format('Y-m-d');
                    
                    // Check if person was hired yet on this date
                    $pHire = $person->hire_date ? (is_string($person->hire_date) ? substr($person->hire_date, 0, 10) : $person->hire_date->format('Y-m-d')) : null;
                    if ($pHire && $date < $pHire) {
                        $days[(string) $d] = '';
                        continue;
                    }

                    $status = ($date <= $today) ? 'حاضر' : ''; // Default to present for today and past days

                    // Check if person is in an active team on this specific date
                    $isInActiveTeam = false;
                    foreach ($personTeams as $team) {
                        $tStart = $team->start_date ? substr($team->start_date, 0, 10) : null;
                        $tEnd = $team->end_date ? substr($team->end_date, 0, 10) : null;
                        if ((!$tStart || $tStart <= $date) && (!$tEnd || $tEnd > $date)) {
                            $isInActiveTeam = true;
                            break;
                        }
                    }

                    $bannedReturnDate = null;
                    if ($hasActiveBannedEntry) {
                        foreach ($personEntries as $entry) {
                            if (in_array($entry->ledger_id, Personnel::BANNED_LEDGER_IDS) && !$entry->is_archived) {
                                foreach ($entry->values as $val) {
                                    if ($val->field && $val->field->key === 'returnDate') {
                                        $bannedReturnDate = $val->value_date ? $val->value_date->format('Y-m-d') : $val->value_string;
                                        break 2;
                                    }
                                }
                            }
                        }
                    }

                    // Check if person's service was terminated / transferred before this date
                    if ($hasActiveBannedEntry && ($terminationDate === null || $date >= $terminationDate) && ($bannedReturnDate === null || $date < $bannedReturnDate)) {
                        if ($terminationLedgerId === 'external-departments-transfers-ledger') {
                            $status = 'منقول';
                        } else {
                            $status = ''; // Empty status for terminated/dead personnel
                        }
                    } elseif (
                        $checkDateRange($personEntries, 'internal-mission-ledger', $fieldIds['intMisF'], $fieldIds['intMisT'], $date)
                        || $checkDateRange($personEntries, 'external-mission-ledger', $fieldIds['extMisF'], $fieldIds['extMisT'], $date)
                        || $checkDateRange($personEntries, 'peacekeeping-mission-ledger', $fieldIds['pkMisF'], $fieldIds['pkMisT'], $date)
                    ) {
                        $status = 'م';
                    } elseif (
                        $checkDateRange($personEntries, 'external-delegation-ledger', $fieldIds['extDegF'], $fieldIds['extDegT'], $date)
                        || $checkDateRange($personEntries, 'foreign-ministry-secondment-ledger', $fieldIds['forMinF'], $fieldIds['forMinT'], $date)
                    ) {
                        $status = 'ندب';
                    } elseif ($isInActiveTeam) {
                        $status = 'فرق';
                    } elseif (
                        // المأمورية والانتداب والفرقة لها أولوية على الإجازة
                        $checkDateRange($personEntries, 'annual-leave-ledger', $fieldIds['annF'], $fieldIds['annT'], $date)
                        || $checkDateRange($personEntries, 'emergency-leave-ledger', $fieldIds['emgF'], $fieldIds['emgT'], $date)
                        || $checkDateRange($personEntries, 'sick-leave-ledger', $fieldIds['sckF'], $fieldIds['sckT'], $date)
                        || $checkDateRange($personEntries, 'special-leave-ledger', $fieldIds['spcF'], $fieldIds['spcT'], $date)
                        || $checkDateRange($personEntries, 'disease-reporting-ledger', $fieldIds['disF'], $fieldIds['disT'], $date)
                    ) {
                        $status = ($checkDateRange($personEntries, 'disease-reporting-ledger', $fieldIds['disF'], $fieldIds['disT'], $date) || $checkDateRange($personEntries, 'sick-leave-ledger', $fieldIds['sckF'], $fieldIds['sckT'], $date)) ? 'اجازه مرضي' : 'ج';
                    } elseif ($checkDateRange($personEntries, 'absent-personnel-ledger', $fieldIds['absF'], $fieldIds['absT'], $date)) {
                        $status = 'منقطع';
                    } else {
                        // Check suspension: person is suspended if they have a non-archived entry
                        // where returnToWorkDate is null or hasn't passed yet
                        $isSuspended = false;
                        foreach ($personEntries as $entry) {
                            if ($entry->ledger_id !== 'suspended-personnel-ledger')
                                continue;
                            if ($entry->is_archived)
                                continue;
                            $retVal = $entry->values->where('field_id', $fieldIds['susT'])->first();
                            $returnDate = $retVal && $retVal->value_date ? $retVal->value_date->format('Y-m-d') : null;
                            // Also check extension period
                            $extF = $entry->values->where('field_id', $fieldIds['susExtF'])->first();
                            $extT = $entry->values->where('field_id', $fieldIds['susExtT'])->first();
                            $extFrom = $extF && $extF->value_date ? $extF->value_date->format('Y-m-d') : null;
                            $extTo = $extT && $extT->value_date ? $extT->value_date->format('Y-m-d') : null;
                            $appVal = $entry->values->where('field_id', $fieldIds['susF'])->first();
                            $startDateSus = $appVal && $appVal->value_date ? $appVal->value_date->format('Y-m-d') : null;
                            $inExtension = $extFrom && $extTo && $extFrom <= $date && $extTo >= $date;

                            if (($startDateSus === null || $startDateSus <= $date) && ($inExtension || $returnDate === null || $returnDate >= $date)) {
                                $isSuspended = true;
                                break;
                            }
                        }
                        if ($isSuspended)
                            $status = 'إيقاف';
                    }

                    if ($status === 'حاضر' || $status === '') { // Only continue checks if not already determined as higher priority
                        // Check specific Hospital module (this is different from Sick Leave)
                        $inHospital = false;
                        foreach ($personHospitals as $h) {
                            $hStart = $h->start_date ? $h->start_date->format('Y-m-d') : null;
                            $hEnd = $h->end_date ? $h->end_date->format('Y-m-d') : null;
                            if ($hStart && $hStart <= $date && ($hEnd === null || $hEnd > $date)) {
                                $inHospital = true;
                                break;
                            }
                        }

                        if ($inHospital) {
                            $status = 'مستشفى';
                        } elseif (
                            $checkDateRange($personEntries, 'internal-mission-ledger', $fieldIds['intMisF'], $fieldIds['intMisT'], $date)
                            || $checkDateRange($personEntries, 'external-mission-ledger', $fieldIds['extMisF'], $fieldIds['extMisT'], $date)
                            || $checkDateRange($personEntries, 'peacekeeping-mission-ledger', $fieldIds['pkMisF'], $fieldIds['pkMisT'], $date)
                        ) {
                            $status = 'م';
                        } elseif (
                            $checkDateRange($personEntries, 'external-delegation-ledger', $fieldIds['extDegF'], $fieldIds['extDegT'], $date)
                            || $checkDateRange($personEntries, 'foreign-ministry-secondment-ledger', $fieldIds['forMinF'], $fieldIds['forMinT'], $date)
                        ) {
                            $status = 'ندب';
                        } elseif (
                            $checkDateRange($personEntries, 'internal-delegation-ledger', $fieldIds['intDegF'], $fieldIds['intDegT'], $date)
                        ) {
                            // الندب الداخلي: يُعرض كـ "حاضر" في الدفتر 43 (يُحسب في العمل)
                            $status = 'حاضر';
                        }
                    }

                    // Check daily absences (not from ledger)
                    // Also check when status is '' (today/future days that have no other status yet)
                    if ($status === 'حاضر' || $status === '') {
                        foreach ($personAbsences as $abs) {
                            $aDate = $abs->date ? \Carbon\Carbon::parse($abs->date)->format('Y-m-d') : null;
                            if ($aDate && $aDate === $date) {
                                $status = 'غ';
                                break;
                            }
                        }
                    }

                    // Check rest (not from ledger)
                    if ($status === 'حاضر' || $status === '') {
                        foreach ($personRests as $rest) {
                            $rFrom = $rest->from_date ? $rest->from_date->format('Y-m-d') : null;
                            $rTo = $rest->to_date ? $rest->to_date->format('Y-m-d') : null;
                            if ($rFrom && $rFrom <= $date && ($rTo === null || $rTo >= $date)) {
                                $status = 'ر';
                                break;
                            }
                        }
                    }

                    $days[(string) $d] = $status;
                }

                return [
                    'id' => $person->id,
                    'name' => $person->name,
                    'rank' => $person->rank ? $person->rank->title : '',
                    'police_number' => $person->police_number,
                    'days' => $days,
                ];
            });

            return response()->json([
                'personnel' => $data->filter()->values(),
                'days_in_month' => $daysInMonth,
                'month' => $month,
            ]);
        } catch (\Exception $e) {
            \Log::error('Ledger43 error: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function ledger43DailySummary(Request $request)
    {
        try {
            $this->authorizeDashboardFixedRouteAccess(
                'view-ledgers',
                DashboardTestPermissions::permission('ledger43', 'reports.ledger43'),
            );

            $date = $request->input('date', date('Y-m-d'));
            $defaultDept = Department::where('default', true)->first();
            if (!$defaultDept)
                return response()->json(['success' => false, 'message' => 'no default department']);

            // Map field IDs
            $f = function ($l, $k) {
                return DB::table('ledger_fields')->where('ledger_id', $l)->where('key', $k)->value('id') ?? 0; };
            $fieldIds = [
                'annF' => $f('annual-leave-ledger', 'fromDate'),
                'annT' => $f('annual-leave-ledger', 'toDate'),
                'emgF' => $f('emergency-leave-ledger', 'fromDate'),
                'emgT' => $f('emergency-leave-ledger', 'toDate'),
                'sckF' => $f('sick-leave-ledger', 'fromDate'),
                'sckT' => $f('sick-leave-ledger', 'toDate'),
                'spcF' => $f('special-leave-ledger', 'durationFrom'),
                'spcT' => $f('special-leave-ledger', 'durationTo'),
                'absF' => $f('absent-personnel-ledger', 'absenceDate'),
                'absT' => $f('absent-personnel-ledger', 'returnDate'),
                'susF' => $f('suspended-personnel-ledger', 'appointmentDate'),
                'susT' => $f('suspended-personnel-ledger', 'returnToWorkDate'),
                'susExtF' => $f('suspended-personnel-ledger', 'suspensionExtensionFrom'),
                'susExtT' => $f('suspended-personnel-ledger', 'suspensionExtensionTo'),
                'disF' => $f('disease-reporting-ledger', 'diseaseReportingDate'),
                'disT' => $f('disease-reporting-ledger', 'returnToWorkDate'),
                'intMisF' => $f('internal-mission-ledger', 'travelDate'),
                'intMisT' => $f('internal-mission-ledger', 'returnDate'),
                'extMisF' => $f('external-mission-ledger', 'travelDate'),
                'extMisT' => $f('external-mission-ledger', 'returnDate'),
                'pkMisF' => $f('peacekeeping-mission-ledger', 'travelDate'),
                'pkMisT' => $f('peacekeeping-mission-ledger', 'returnDate'),
                'intDegF' => $f('internal-delegation-ledger', 'delegationFrom'),
                'intDegT' => $f('internal-delegation-ledger', 'delegationTo'),
                'extDegF' => $f('external-delegation-ledger', 'delegationFrom'),
                'extDegT' => $f('external-delegation-ledger', 'delegationTo'),
                'forMinF' => $f('foreign-ministry-secondment-ledger', 'secondmentStartDate'),
                'forMinT' => $f('foreign-ministry-secondment-ledger', 'secondmentEndDate'),
                'extTrF' => $f('external-departments-transfers-ledger', 'transferDate'),
            ];

            $bannedFieldIds = [
                $f('service-termination-ledger', 'terminationDate'),
                $f('service-termination-retirement-ledger', 'serviceTerminationDate'),
                $f('service-termination-death-ledger', 'serviceTerminationDate'),
                $f('service-termination-resignation-ledger', 'resignationResponseDate'),
                $f('service-termination-evaluation-ledger', 'terminationDecisionDate'),
                $f('service-termination-absence-ledger', 'terminationDecisionDate'),
                $f('external-departments-transfers-ledger', 'transferDate'),
                $f('pensions-register-ledger', 'serviceTerminationDate'),
            ];
            $bannedFieldIds = array_filter($bannedFieldIds);

            // 1. Get all sub-departments for hierarchy
            $subDepartments = SubDepartment::where('department_id', $defaultDept->id)
                ->orderBy('parent_id')
                ->orderBy('name')
                ->get();

            // 2. Fetch all personnel with basic data
            // Exclude anyone with an active (unarchived) termination entry whose date is on or before today
            $personnel = Personnel::where('department_id', $defaultDept->id)
                ->where(function ($q) use ($date) {
                    $q->whereNull('hire_date')
                      ->orWhere('hire_date', '<=', $date);
                })
                ->whereNotExists(function ($q) use ($bannedFieldIds, $date) {
                    $q->select(DB::raw(1))
                        ->from('ledger_entries as le_tr')
                        ->join('ledger_entry_values as lev_tr', 'le_tr.id', '=', 'lev_tr.entry_id')
                        ->whereColumn('le_tr.person_id', 'personnel.id')
                        ->whereIn('le_tr.ledger_id', Personnel::BANNED_LEDGER_IDS)
                        ->whereIn('lev_tr.field_id', $bannedFieldIds)
                        ->where('le_tr.is_archived', false)
                        ->where('lev_tr.value_date', '<=', $date) // <= so same-day terminations are excluded
                        ->whereNotExists(function ($sub) use ($date) {
                            $sub->select(DB::raw(1))
                                ->from('ledger_entry_values as lev_ret')
                                ->join('ledger_fields as lf_ret', 'lev_ret.field_id', '=', 'lf_ret.id')
                                ->whereColumn('lev_ret.entry_id', 'le_tr.id')
                                ->where('lf_ret.key', 'returnDate')
                                ->whereNotNull('lev_ret.value_date')
                                ->where('lev_ret.value_date', '<=', $date);
                        });
                })
                ->get(['id', 'name', 'sub_department_id', 'hire_date']);
            $personnelIds = $personnel->pluck('id')->toArray();

            // 3. Pre-fetch all necessary data for the date (Ledgers, Rests, Absences, Teams)
            $relevantLedgers = [
                'annual-leave-ledger',
                'emergency-leave-ledger',
                'sick-leave-ledger',
                'special-leave-ledger',
                'absent-personnel-ledger',
                'suspended-personnel-ledger',
                'disease-reporting-ledger',
                'internal-mission-ledger',
                'external-mission-ledger',
                'peacekeeping-mission-ledger',
                'internal-delegation-ledger',
                'external-delegation-ledger',
                'foreign-ministry-secondment-ledger',
                'external-departments-transfers-ledger',
                'service-termination-ledger',
                'service-termination-retirement-ledger',
                'service-termination-death-ledger',
                'service-termination-resignation-ledger',
                'service-termination-evaluation-ledger',
                'service-termination-absence-ledger',
                'pensions-register-ledger'
            ];

            // Get all entries matching these personnel in these ledgers
            $entries = LedgerEntry::whereIn('person_id', $personnelIds)
                ->whereIn('ledger_id', $relevantLedgers)
                ->where('is_archived', false)
                ->with('values')
                ->get()
                ->groupBy('person_id');

            $rests = DB::table('rests')
                ->where('from_date', '<=', $date)
                ->where(function ($q) use ($date) {
                    $q->whereNull('to_date')->orWhere('to_date', '>=', $date);
                })
                ->pluck('personnel_id')->toArray();

            $absences = DB::table('absences')
                ->where('date', $date)
                ->pluck('personnel_id')->toArray();

            $teamAssignments = DB::table('team_personnel')
                ->join('teams', 'team_personnel.team_id', '=', 'teams.id')
                ->where('teams.status', 'active')
                ->where(function ($q) use ($date) {
                    $q->where(function($sq) use ($date) {
                        $sq->where(function($isNull) {
                            $isNull->whereNull('team_personnel.start_date')
                                   ->orWhere('team_personnel.start_date', '');
                        })
                        ->where(function($ssq) use ($date) {
                            $ssq->whereNull('teams.start_date')->orWhere('teams.start_date', '<=', $date);
                        });
                    })->orWhere(function($hasVal) use ($date) {
                        $hasVal->whereNotNull('team_personnel.start_date')
                               ->where('team_personnel.start_date', '!=', '')
                               ->where('team_personnel.start_date', '<=', $date);
                    });
                })
                ->where(function ($q) use ($date) {
                    $q->where(function($sq) use ($date) {
                        $sq->where(function($isNull) {
                            $isNull->whereNull('team_personnel.end_date')
                                   ->orWhere('team_personnel.end_date', '');
                        })
                        ->where(function($ssq) use ($date) {
                            $ssq->whereNull('teams.end_date')->orWhere('teams.end_date', '>=', $date);
                        });
                    })->orWhere(function($hasVal) use ($date) {
                        $hasVal->whereNotNull('team_personnel.end_date')
                               ->where('team_personnel.end_date', '!=', '')
                               ->where('team_personnel.end_date', '>=', $date);
                    });
                })
                ->pluck('team_personnel.personnel_id')->toArray();

            $hospitalsByDay = DB::table('hospitals')
                ->where('start_date', '<=', $date)
                ->where(function ($q) use ($date) {
                    $q->whereNull('end_date')->orWhere('end_date', '>', $date);
                })
                ->pluck('personnel_id')->toArray();

            // 4. Process Status per person
            $statsBySubDept = [];
            foreach ($personnel as $person) {
                $subId = $person->sub_department_id ?: 0;
                if (!isset($statsBySubDept[$subId])) {
                    $statsBySubDept[$subId] = [
                        'force' => 0,
                        'annual' => 0,
                        'emergency' => 0,
                        'sick' => 0,
                        'rest' => 0,
                        'absent' => 0,
                        'suspended' => 0,
                        'hospital' => 0,
                        'intMis' => 0,
                        'extMis' => 0,
                        'pkMis' => 0,
                        'intDeg' => 0,
                        'extDeg' => 0,
                        'forMin' => 0,
                        'team' => 0,
                        'outside' => 0,
                        'net' => 0
                    ];
                }

                $pEntries = $entries->get($person->id) ?: collect();

                // Check for banned ledger entries
                $terminationDate = null;
                $terminationLedgerId = null;
                $hasActiveBannedEntry = false;
                foreach ($pEntries as $entry) {
                    if (in_array($entry->ledger_id, Personnel::BANNED_LEDGER_IDS) && !$entry->is_archived) {
                        $returnDateVal = null;
                        foreach ($entry->values as $val) {
                            if ($val->field && $val->field->key === 'returnDate') {
                                $returnDateVal = $val->value_date ? $val->value_date->format('Y-m-d') : $val->value_string;
                                break;
                            }
                        }
                        if ($returnDateVal && $returnDateVal <= $date) {
                            continue;
                        }

                        $hasActiveBannedEntry = true;
                        $dateVal = null;
                        foreach ($entry->values as $val) {
                            if ($val->field && in_array($val->field_id, $bannedFieldIds)) {
                                $dateVal = $val;
                                break;
                            }
                        }
                        $dateStr = $dateVal ? ($dateVal->value_date ? $dateVal->value_date->format('Y-m-d') : $dateVal->value_string) : null;
                        if ($dateStr) {
                            $terminationDate = $dateStr;
                            $terminationLedgerId = $entry->ledger_id;
                            break;
                        }
                    }
                }

                // If they have an active banned entry, check if they should be excluded from force
                if ($hasActiveBannedEntry) {
                    // If terminated or transferred before this date, they are no longer part of the force
                    if ($terminationDate && $terminationDate < $date) {
                        continue;
                    }
                    // If active banned entry but no date, they are immediately no longer part of the force
                    if ($terminationDate === null) {
                        continue;
                    }
                    // If terminated (not transferred) ON this date, they are also no longer part of the force
                    if ($terminationDate === $date && $terminationLedgerId !== 'external-departments-transfers-ledger') {
                        continue;
                    }
                }

                $statsBySubDept[$subId]['force']++;
                $isOutside = false;

                // Mark as outside if transferred today
                if ($terminationDate && $terminationDate === $date && $terminationLedgerId === 'external-departments-transfers-ledger') {
                    $isOutside = true;
                }

                $check = function ($lid, $fidFrom, $fidTo, $inclusive = false) use ($pEntries, $date) {
                    if (!$fidFrom || !$fidTo)
                        return false;
                    foreach ($pEntries as $e) {
                        if ($e->ledger_id !== $lid)
                            continue;
                        $vF = $e->values->where('field_id', $fidFrom)->first();
                        $vT = $e->values->where('field_id', $fidTo)->first();
                        $f = $vF ? ($vF->value_date ? $vF->value_date->format('Y-m-d') : null) : null;
                        $t = $vT ? ($vT->value_date ? $vT->value_date->format('Y-m-d') : null) : null;
                        if ($inclusive) {
                            if ($f && $f <= $date && (!$t || $t >= $date))
                                return true;
                        } else {
                            if ($f && $f <= $date && (!$t || $t > $date))
                                return true;
                        }
                    }
                    return false;
                };

                // Priority Check - Reordered to prioritize missions, delegations, and teams over leaves
                if ($check('internal-mission-ledger', $fieldIds['intMisF'], $fieldIds['intMisT'], true)) {
                    $statsBySubDept[$subId]['intMis']++;
                    $isOutside = true;
                } elseif ($check('external-mission-ledger', $fieldIds['extMisF'], $fieldIds['extMisT'], true)) {
                    $statsBySubDept[$subId]['extMis']++;
                    $isOutside = true;
                } elseif ($check('peacekeeping-mission-ledger', $fieldIds['pkMisF'], $fieldIds['pkMisT'], true)) {
                    $statsBySubDept[$subId]['pkMis']++;
                    $isOutside = true;
                } elseif ($check('internal-delegation-ledger', $fieldIds['intDegF'], $fieldIds['intDegT'], true)) {
                    $statsBySubDept[$subId]['intDeg']++;
                    $isOutside = true;
                } elseif ($check('external-delegation-ledger', $fieldIds['extDegF'], $fieldIds['extDegT'], true)) {
                    $statsBySubDept[$subId]['extDeg']++;
                    $isOutside = true;
                } elseif ($check('foreign-ministry-secondment-ledger', $fieldIds['forMinF'], $fieldIds['forMinT'], true)) {
                    $statsBySubDept[$subId]['forMin']++;
                    $isOutside = true;
                } elseif (in_array($person->id, $teamAssignments)) {
                    $statsBySubDept[$subId]['team']++;
                    $isOutside = true;
                } elseif ($check('annual-leave-ledger', $fieldIds['annF'], $fieldIds['annT'], true)) {
                    $statsBySubDept[$subId]['annual']++;
                    $isOutside = true;
                } elseif ($check('emergency-leave-ledger', $fieldIds['emgF'], $fieldIds['emgT'], true)) {
                    $statsBySubDept[$subId]['emergency']++;
                    $isOutside = true;
                } elseif ($check('special-leave-ledger', $fieldIds['spcF'], $fieldIds['spcT'], true)) {
                    $statsBySubDept[$subId]['annual']++;
                    $isOutside = true;
                } elseif ($check('sick-leave-ledger', $fieldIds['sckF'], $fieldIds['sckT'], true) || $check('disease-reporting-ledger', $fieldIds['disF'], $fieldIds['disT'], true)) {
                    $statsBySubDept[$subId]['sick']++;
                    $isOutside = true;
                } elseif ($check('absent-personnel-ledger', $fieldIds['absF'], $fieldIds['absT'], true)) {
                    $statsBySubDept[$subId]['absent']++;
                    $isOutside = true;
                } else {
                    // Check suspension: non-archived entry where returnToWorkDate is null or hasn't passed
                    $isSuspended = false;
                    foreach ($pEntries as $e) {
                        if ($e->ledger_id !== 'suspended-personnel-ledger')
                            continue;
                        if ($e->is_archived)
                            continue;
                        $retVal = $e->values->where('field_id', $fieldIds['susT'])->first();
                        $returnDate = $retVal && $retVal->value_date ? $retVal->value_date->format('Y-m-d') : null;
                        $extF2 = $e->values->where('field_id', $fieldIds['susExtF'])->first();
                        $extT2 = $e->values->where('field_id', $fieldIds['susExtT'])->first();
                        $extFrom2 = $extF2 && $extF2->value_date ? $extF2->value_date->format('Y-m-d') : null;
                        $extTo2 = $extT2 && $extT2->value_date ? $extT2->value_date->format('Y-m-d') : null;
                        $appVal2 = $e->values->where('field_id', $fieldIds['susF'])->first();
                        $startDateSus2 = $appVal2 && $appVal2->value_date ? $appVal2->value_date->format('Y-m-d') : null;
                        $inExt = $extFrom2 && $extTo2 && $extFrom2 <= $date && $extTo2 >= $date;

                        if (($startDateSus2 === null || $startDateSus2 <= $date) && ($inExt || $returnDate === null || $returnDate >= $date)) {
                            $isSuspended = true;
                            break;
                        }
                    }

                    if ($isSuspended) {
                        $statsBySubDept[$subId]['suspended']++;
                        $isOutside = true;
                    } elseif (in_array($person->id, $hospitalsByDay)) {
                        $statsBySubDept[$subId]['hospital']++;
                        $isOutside = true;
                    } elseif (in_array($person->id, $absences)) {
                        $statsBySubDept[$subId]['absent']++;
                        $isOutside = true;
                    } else {
                        // Check Rests
                        $isActiveRest = false;
                        foreach ($rests as $pId)
                            if ($pId == $person->id) {
                                $isActiveRest = true;
                                break;
                            }
                        if ($isActiveRest) {
                            $statsBySubDept[$subId]['rest']++;
                            $isOutside = true;
                        }
                    }
                }

                if ($isOutside) {
                    $statsBySubDept[$subId]['outside']++;
                } else {
                    $statsBySubDept[$subId]['net']++;
                }
            }

            return response()->json([
                'success' => true,
                'date' => $date,
                'sub_departments' => $subDepartments,
                'stats' => $statsBySubDept
            ]);
        } catch (\Exception $e) {
            \Log::error('Ledger43DailySummary error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    private function calculateRevertPromotionData($personId, $excludeEntryIds)
    {
        if (is_numeric($excludeEntryIds)) {
            $excludeEntryIds = [$excludeEntryIds];
        }

        $person = \App\Models\Personnel::find($personId);

        // 1. Check if there are other promotions remaining for this person
        $promotionDateField = LedgerField::where('ledger_id', 'promotions-ledger')
            ->where('key', 'promotion_date')
            ->first();

        $newRankField = LedgerField::where('ledger_id', 'promotions-ledger')
            ->where('key', 'new_rank')
            ->first();

        $latestRemainingEntry = null;
        $latestDate = null;

        if ($promotionDateField) {
            // Find all ledger entries for this person in promotions-ledger, excluding the ones being deleted
            $remainingEntries = LedgerEntry::where('ledger_id', 'promotions-ledger')
                ->where('person_id', $personId)
                ->whereNotIn('id', $excludeEntryIds)
                ->get();

            foreach ($remainingEntries as $remEntry) {
                $valObj = LedgerEntryValue::where('entry_id', $remEntry->id)
                    ->where('field_id', $promotionDateField->id)
                    ->first();
                $dateVal = $valObj ? ($valObj->value_date ?? $valObj->value_string) : null;
                if ($dateVal) {
                    $parsedDate = \Carbon\Carbon::parse($dateVal);
                    if ($latestDate === null || $parsedDate->gt($latestDate)) {
                        $latestDate = $parsedDate;
                        $latestRemainingEntry = $remEntry;
                    }
                }
            }
        }

        if ($latestRemainingEntry) {
            // Get its new_rank field value
            $newRankVal = null;
            if ($newRankField) {
                $valObj = LedgerEntryValue::where('entry_id', $latestRemainingEntry->id)
                    ->where('field_id', $newRankField->id)
                    ->first();
                $newRankVal = $valObj ? ($valObj->value_string ?? $valObj->value_json) : null;
                if (is_array($newRankVal) && isset($newRankVal['value'])) {
                    $newRankVal = $newRankVal['value'];
                }
            }

            // Fallback rank_id
            $rankId = $newRankVal;
            if (!$rankId && $person) {
                $rankId = $person->rank_id;
            }

            return [
                'rank_id' => $rankId,
                'last_promotion_date' => $latestDate ? $latestDate->format('Y-m-d') : ($person ? ($person->hire_date ? $person->hire_date->format('Y-m-d') : null) : null),
            ];
        }

        // 2. If no remaining entries, revert to the oldest entry being deleted (the original state)
        $oldestDeletedEntry = null;
        $oldestDate = null;

        $deletedEntries = LedgerEntry::whereIn('id', $excludeEntryIds)->where('person_id', $personId)->get();
        if ($promotionDateField) {
            foreach ($deletedEntries as $delEntry) {
                $valObj = LedgerEntryValue::where('entry_id', $delEntry->id)
                    ->where('field_id', $promotionDateField->id)
                    ->first();
                $dateVal = $valObj ? ($valObj->value_date ?? $valObj->value_string) : null;
                if ($dateVal) {
                    $parsedDate = \Carbon\Carbon::parse($dateVal);
                    if ($oldestDate === null || $parsedDate->lt($oldestDate)) {
                        $oldestDate = $parsedDate;
                        $oldestDeletedEntry = $delEntry;
                    }
                }
            }
        }

        if (!$oldestDeletedEntry) {
            $oldestDeletedEntry = $deletedEntries->first();
        }

        if ($oldestDeletedEntry) {
            $currentRankField = LedgerField::where('ledger_id', 'promotions-ledger')
                ->where('key', 'current_rank')
                ->first();
            $oldPromotionDateField = LedgerField::where('ledger_id', 'promotions-ledger')
                ->where('key', 'old_promotion_date')
                ->first();

            $oldRankTitle = null;
            if ($currentRankField) {
                $valObj = LedgerEntryValue::where('entry_id', $oldestDeletedEntry->id)
                    ->where('field_id', $currentRankField->id)
                    ->first();
                $oldRankTitle = $valObj ? $valObj->value_string : null;
            }

            $oldPromoDateVal = null;
            if ($oldPromotionDateField) {
                $valObj = LedgerEntryValue::where('entry_id', $oldestDeletedEntry->id)
                    ->where('field_id', $oldPromotionDateField->id)
                    ->first();
                $oldPromoDateVal = $valObj ? ($valObj->value_date ?? $valObj->value_string) : null;
            }

            $rankId = null;
            if ($oldRankTitle) {
                $rankId = \App\Models\Rank::where('title', $oldRankTitle)->value('id');
            }

            if (!$rankId && $person) {
                $currentRank = $person->rank;
                if ($currentRank) {
                    $prevRank = \App\Models\Rank::where('rank_category_id', $currentRank->rank_category_id)
                        ->where('order', '<', $currentRank->order)
                        ->orderBy('order', 'desc')
                        ->first();
                    if ($prevRank) {
                        $rankId = $prevRank->id;
                    }
                }
            }

            if (!$rankId && $person) {
                $rankId = $person->rank_id;
            }

            $fallbackDate = null;
            if ($person) {
                $fallbackDate = $person->hire_date ? $person->hire_date->format('Y-m-d') : null;
            }

            return [
                'rank_id' => $rankId,
                'last_promotion_date' => $oldPromoDateVal ? \Carbon\Carbon::parse($oldPromoDateVal)->format('Y-m-d') : $fallbackDate,
            ];
        }

        return null;
    }
}


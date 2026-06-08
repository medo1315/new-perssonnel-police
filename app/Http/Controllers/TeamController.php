<?php

namespace App\Http\Controllers;

use App\Models\Team;
use App\Models\Personnel;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Yajra\DataTables\Facades\DataTables;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerDefinition;
use App\Services\NotificationService;
use App\Events\LedgerEntryCreated;
use App\Helpers\ArabicHelper;
use App\Traits\HasReminders;
use Illuminate\Support\Facades\DB;

class TeamController extends Controller
{
    use HasReminders;
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }
    public function index()
    {
        // Auto-archive teams that have passed their end_date
        Team::where('status', 'active')
            ->whereDate('end_date', '<', now())
            ->update(['status' => 'archived']);

        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::whereHas('teams', function ($q) {
            $q->where('status', 'active');
        });

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        $activePersonnel = $query->with(['rank', 'subDepartment', 'teams' => function ($q) {
            $q->where('status', 'active');
        }])->get();

        return Inertia::render('dashboard/teams/index', [
            'activePersonnelCount' => $activePersonnel->count(),
            'activePersonnel' => $activePersonnel->map(function ($p) {
                $activeTeam = $p->teams->first();
                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'police_number' => $p->police_number,
                    'rank' => $p->rank ? $p->rank->title : '',
                    'sub_department' => $p->subDepartment ? $p->subDepartment->name : '',
                    'team_name' => $activeTeam ? ($activeTeam->name ?: $activeTeam->type) : '',
                    'team_start_date' => $activeTeam ? ($activeTeam->pivot->start_date ?? $activeTeam->start_date) : null,
                    'team_end_date' => $activeTeam ? ($activeTeam->pivot->end_date ?? $activeTeam->end_date) : null,
                ];
            }),
        ]);
    }

    public function data(Request $request)
    {
        $status = $request->get('status', 'active');
        $type = $request->get('type');

        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Team::with(['reminder' => function($q) {
            $q->where('user_id', auth()->id());
        }]);

        if ($defaultDeptId) {
            $query->where(function($q) use ($defaultDeptId) {
                $q->whereHas('personnel', function($sq) use ($defaultDeptId) {
                    $sq->where('department_id', $defaultDeptId);
                })->orWhereDoesntHave('personnel');
            });
            
            $query->withCount(['personnel' => function($q) use ($defaultDeptId) {
                $q->where('department_id', $defaultDeptId);
            }]);
        } else {
            $query->withCount('personnel');
        }

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        if ($type) {
            $query->where('type', $type);
        }

        return DataTables::of($query)
            ->filter(function ($query) use ($request, $defaultDeptId) {
                // Read our custom search param (avoids conflict with DataTables built-in search)
                $search = $request->input('custom_search');

                if (!empty($search)) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($search);

                    $query->where(function ($q) use ($search, $pattern, $defaultDeptId) {
                        // A. Search in Team fields
                        $q->whereRaw("teams.name REGEXP ?", [$pattern])
                            ->orWhereRaw("teams.type REGEXP ?", [$pattern])
                            ->orWhere('teams.course_number', 'like', "%{$search}%")
                            // B. Search in Personnel (existing logic)
                            ->orWhereHas('personnel', function ($pQ) use ($search, $pattern, $defaultDeptId) {
                                $pQ->where(function ($sq) use ($search, $pattern) {
                                    $sq->whereRaw("name REGEXP ?", [$pattern])
                                        ->orWhere('police_number', 'like', "%{$search}%");
                                });
                                if ($defaultDeptId) {
                                    $pQ->where('department_id', $defaultDeptId);
                                }
                            });
                    });
                }
            }, true)
            ->addColumn('matched_person_name', function ($row) use ($request, $defaultDeptId) {
            // Priority 1: highlight_person_id - direct navigation from FullForce status click
            $highlightPersonId = $request->input('highlight_person_id');
            if (!empty($highlightPersonId)) {
                $exists = \Illuminate\Support\Facades\DB::table('team_personnel')
                    ->join('personnel', 'personnel.id', '=', 'team_personnel.personnel_id')
                    ->where('team_personnel.team_id', $row->id)
                    ->where('personnel.id', (int) $highlightPersonId)
                    ->exists();

                if ($exists) {
                    $person = \Illuminate\Support\Facades\DB::table('personnel')
                        ->where('id', (int) $highlightPersonId)
                        ->select('name')
                        ->first();
                    return $person ? $person->name : null;
                }
                return null;
            }

            // Priority 2: custom_search - text search from teams page
            $search = $request->input('custom_search');

            if (!empty($search)) {
                $pattern = ArabicHelper::getRegexPattern($search);

                $personQuery = \Illuminate\Support\Facades\DB::table('personnel')
                    ->join('team_personnel', 'personnel.id', '=', 'team_personnel.personnel_id')
                    ->where('team_personnel.team_id', $row->id)
                    ->where(function ($q) use ($pattern, $search) {
                        $q->whereRaw("personnel.name REGEXP ?", [$pattern])
                            ->orWhere('personnel.police_number', 'like', "%{$search}%");
                    });

                if ($defaultDeptId) {
                    $personQuery->where('personnel.department_id', $defaultDeptId);
                }

                $person = $personQuery->select('personnel.name')->first();

                return $person ? $person->name : null;
            }
            return null;
        })
            ->addIndexColumn()
            ->make(true);
    }

    public function activePersonnelData(Request $request)
    {
        $today = now()->format('Y-m-d');
        $secondaryStatusSql = \App\Helpers\PersonnelHelper::secondaryStatusSql($today);
        $secondaryStatusUrlSql = \App\Helpers\PersonnelHelper::secondaryStatusUrlSql($today);

        $query = Personnel::whereHas('teams', function ($q) {
            $q->where('status', 'active');
        })->with(['rank', 'subDepartment', 'teams' => function ($q) {
            $q->where('status', 'active')->withPivot(['result', 'start_date', 'end_date']);
        }])
        ->select('personnel.*')
        ->selectRaw("{$secondaryStatusSql} as person_secondary_status")
        ->selectRaw("{$secondaryStatusUrlSql} as person_secondary_status_url");

        // Apply filters
        if ($request->has('department_id')) {
            $query->where('personnel.department_id', $request->department_id);
        }
        if ($request->has('sub_department_id')) {
            $query->where('personnel.sub_department_id', $request->sub_department_id);
        }
        if ($request->has('rank_id')) {
            $query->where('personnel.rank_id', $request->rank_id);
        }
        if ($request->has('governorate_id')) {
            $query->where('personnel.governorate_id', $request->governorate_id);
        }

        return DataTables::of($query)
            ->filter(function ($q) use ($request) {
                $search = $request->input('custom_search');
                if (!empty($search)) {
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($search);
                    $q->where(function ($sq) use ($search, $pattern) {
                        $sq->whereRaw("name REGEXP ?", [$pattern])
                            ->orWhere('police_number', 'like', "%{$search}%");
                    });
                }
            }, true)
            ->addColumn('team_name', function ($row) {
                $team = $row->teams->first();
                if (!$team) return '-';
                return $team->name ?? $team->type;
            })
            ->addColumn('team_start_date', function ($row) {
                $team = $row->teams->first();
                return $team ? ($team->pivot->start_date ?? $team->start_date) : '';
            })
            ->addColumn('team_end_date', function ($row) {
                $team = $row->teams->first();
                return $team ? ($team->pivot->end_date ?? $team->end_date) : '';
            })
            ->addIndexColumn()
            ->make(true);
    }

    public function statistics()
    {
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        // Get unique personnel counts per team type
        $query = \Illuminate\Support\Facades\DB::table('teams')
            ->join('team_personnel', 'teams.id', '=', 'team_personnel.team_id')
            ->join('personnel', 'team_personnel.personnel_id', '=', 'personnel.id')
            ->select('teams.type', \Illuminate\Support\Facades\DB::raw('count(distinct team_personnel.personnel_id) as total'));

        if ($defaultDeptId) {
            $query->where('personnel.department_id', $defaultDeptId);
        }

        $stats = $query->groupBy('teams.type')->get();

        return response()->json($stats);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'type' => 'required|string|max:255',
            'course_number' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'member_ids' => 'nullable|array',
            'member_ids.*' => 'exists:personnel,id',
        ]);

        if (empty($validated['name'])) {
            $validated['name'] = $validated['type'];
        }

        // Check if any personnel is already in an ACTIVE team
        if (!empty($validated['member_ids'])) {
            $conflicting = Personnel::whereIn('id', $validated['member_ids'])
                ->whereHas('teams', function ($q) {
                $q->where('status', 'active');
            })
                ->with(['teams' => function ($q) {
                $q->where('status', 'active')->select('teams.id', 'teams.name', 'teams.type');
            }])
                ->get(['id', 'name']);

            if ($conflicting->isNotEmpty()) {
                $names = $conflicting->map(function ($p) {
                    $teamName = $p->teams->first()->name ?? $p->teams->first()->type ?? 'فرقة نشطة';
                    return "{$p->name} (مشارك في فرقة: {$teamName})";
                })->toArray();

                return response()->json([
                    'message' => 'الأفراد التاليون مشاركون في فرقة نشطة ولا يمكن إضافتهم',
                    'conflicting' => $names,
                ], 422);
            }
        }

        // Validate personnel work status (must be "في العمل" on the requested start date)
        if (!empty($validated['member_ids'])) {
            $statusError = \App\Helpers\PersonnelHelper::validateMultipleWorkStatus($validated['member_ids'], $validated['start_date']);
            if ($statusError) return $statusError;
        }

        $team = Team::create($validated);

        if (!empty($validated['member_ids'])) {
            $team->personnel()->sync($validated['member_ids']);

            // Auto-register members in the ledger
            $this->registerTeamMembersInLedger($team);
        }

        $this->notificationService->notifyTeamCreated($team);

        // Create reminder if requested
        $this->createReminderFromRequest($request, $team, null, "فرقة: {$team->name}", "تذكير بخصوص متابعة الفرقة/المأمورية ({$team->type}) في {$team->location}");

        return redirect()->back()->with('success', 'تم إنشاء الفرقة وتسجيل الأفراد في الدفتر بنجاح');
    }

    public function update(Request $request, Team $team)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'type' => 'required|string|max:255',
            'course_number' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'status' => 'nullable|in:active,completed,archived',
            'member_ids' => 'nullable|array',
            'member_ids.*' => 'exists:personnel,id',
        ]);

        if (empty($validated['name'])) {
            $validated['name'] = $validated['type'];
        }

        // Check if any NEW personnel is already in another ACTIVE team (excluding current team)
        if (!empty($validated['member_ids'])) {
            $currentMemberIds = $team->personnel()->pluck('personnel.id')->toArray();
            $newMemberIds = array_diff($validated['member_ids'], $currentMemberIds);

            if (!empty($newMemberIds)) {
                $conflicting = Personnel::whereIn('id', $newMemberIds)
                    ->whereHas('teams', function ($q) use ($team) {
                    $q->where('status', 'active')->where('teams.id', '!=', $team->id);
                })
                    ->with(['teams' => function ($q) use ($team) {
                    $q->where('status', 'active')->where('teams.id', '!=', $team->id)->select('teams.id', 'teams.name', 'teams.type');
                }])
                    ->get(['id', 'name']);

                if ($conflicting->isNotEmpty()) {
                    $names = $conflicting->map(function ($p) {
                        $teamName = $p->teams->first()->name ?? $p->teams->first()->type ?? 'فرقة نشطة';
                        return "{$p->name} (مشارك في فرقة: {$teamName})";
                    })->toArray();

                    return response()->json([
                        'message' => 'الأفراد التاليون مشاركون في فرقة نشطة ولا يمكن إضافتهم',
                        'conflicting' => $names,
                    ], 422);
                }
            }
        }

        // Validate work status for NEW members only
        if (!empty($validated['member_ids'])) {
            $currentMemberIds2 = $team->personnel()->pluck('personnel.id')->toArray();
            $newMemberIds2 = array_diff($validated['member_ids'], $currentMemberIds2);
            if (!empty($newMemberIds2)) {
                $statusError = \App\Helpers\PersonnelHelper::validateMultipleWorkStatus(array_values($newMemberIds2), $validated['start_date']);
                if ($statusError) return $statusError;
            }
        }

        $team->update($validated);
        $this->syncTeamChangesInLedger($team);

        if (isset($validated['member_ids'])) {
            // Get old member IDs before sync
            $oldMemberIds = $team->personnel()->pluck('personnel.id')->toArray();

            $team->personnel()->sync($validated['member_ids']);

            // Find new members (members that weren't in the team before)
            $newMembers = array_diff($validated['member_ids'], $oldMemberIds);

            // Register only new members in the ledger
            if (!empty($newMembers)) {
                $this->registerTeamMembersInLedger($team, $newMembers);
            }

            // Find and cleanup ledger entries for removed members
            $removedMembers = array_diff($oldMemberIds, $validated['member_ids']);
            if (!empty($removedMembers)) {
                LedgerEntry::where('team_id', $team->id)
                    ->whereIn('person_id', $removedMembers)
                    ->get()
                    ->each->delete();
            }
        }

        // Create/Update reminder if requested
        $this->createReminderFromRequest($request, $team, null, "فرقة: {$team->name}", "تذكير بخصوص متابعة الفرقة/المأمورية ({$team->type}) في {$team->location}");

        return redirect()->back()->with('success', 'تم تحديث الفرقة بنجاح');
    }

    public function destroy(Team $team)
    {
        $team->delete();
        return redirect()->back()->with('success', 'تم حذف الفرقة بنجاح');
    }

    public function bulkArchive(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $ids = collect($validated['ids'])->map(fn ($id) => (int) $id)->unique()->values();
        $teams = Team::whereIn('id', $ids)->where('status', 'active')->get();

        if ($teams->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض الفرق المحددة غير موجودة أو ليست نشطة',
            ], 404);
        }

        DB::transaction(function () use ($teams) {
            $teams->each(fn (Team $team) => $team->update(['status' => 'archived']));
        });

        return response()->json([
            'success' => true,
            'message' => 'تم أرشفة الفرق المحددة بنجاح',
            'updated_count' => $teams->count(),
        ]);
    }

    public function bulkRestore(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
            'end_date' => ['nullable', 'date'],
        ]);

        $ids = collect($validated['ids'])->map(fn ($id) => (int) $id)->unique()->values();
        $teams = Team::whereIn('id', $ids)->where('status', '!=', 'active')->get();

        if ($teams->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض الفرق المحددة غير موجودة أو ليست في الأرشيف',
            ], 404);
        }

        DB::transaction(function () use ($teams, $request) {
            $data = ['status' => 'active'];
            if ($request->has('end_date')) {
                $data['end_date'] = $request->input('end_date');
            }

            $teams->each(fn (Team $team) => $team->update($data));
        });

        return response()->json([
            'success' => true,
            'message' => 'تم استعادة الفرق المحددة بنجاح',
            'updated_count' => $teams->count(),
        ]);
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $ids = collect($validated['ids'])->map(fn ($id) => (int) $id)->unique()->values();
        $teams = Team::whereIn('id', $ids)->get();

        if ($teams->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض الفرق المحددة غير موجودة',
            ], 404);
        }

        DB::transaction(function () use ($teams) {
            $teams->each->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الفرق المحددة بنجاح',
            'deleted_count' => $teams->count(),
        ]);
    }

    public function archive(Team $team)
    {
        $team->update(['status' => 'archived']);
        return redirect()->back()->with('success', 'تم نقل الفرقة للأرشيف');
    }

    public function complete(Team $team)
    {
        $team->update(['status' => 'archived']);
        $this->notificationService->notifyTeamCompleted($team);
        return redirect()->back()->with('success', 'تم نقل الفرقة للأرشيف');
    }



    public function saveResults(Request $request, Team $team)
    {
        $validated = $request->validate([
            'results' => 'required|array',
            'results.*' => 'nullable|string|max:255',
        ]);

        foreach ($validated['results'] as $personnelId => $result) {
            $team->personnel()->updateExistingPivot($personnelId, ['result' => $result]);
        }

        // Sync with Ledger immediately for these members
        // We need to update results in the appropriate ledger for each member
        $isPromotionTraining = stripos($team->type, 'التأهيل للترقي') !== false ||
            stripos($team->name, 'التأهيل للترقي') !== false;

        foreach ($validated['results'] as $personnelId => $result) {
            if (empty($result))
                continue;

            // Find the member to determine their ledger
            $member = Personnel::with(['rank', 'rank.rankCategory'])->find($personnelId);
            if (!$member)
                continue;

            $ledgerId = $this->getLedgerIdForMember($member, $team);

            if (!$ledgerId)
                continue;

            $ledgerDef = LedgerDefinition::find($ledgerId);
            if (!$ledgerDef)
                continue;

            $resultField = $ledgerDef->fields->where('key', 'result')->first();
            $decisionField = $ledgerDef->fields->where('key', 'ministerialDecisionNumber')->first(); // for mission ledger
            $fieldToUpdate = ($ledgerId === 'peacekeeping-mission-ledger') ? $decisionField : $resultField;

            if ($fieldToUpdate) {
                $entry = LedgerEntry::where('ledger_id', $ledgerId)
                    ->where('person_id', $personnelId)
                    ->where('team_id', $team->id)
                    ->first();

                if ($entry) {
                    LedgerEntryValue::updateOrCreate(
                    [
                        'entry_id' => $entry->id,
                        'field_id' => $fieldToUpdate->id,
                    ],
                    [
                        'value_string' => (string)$result,
                    ]
                    );
                }
            }
        }

        // Check if all members have a result to archive the team
        $team->load(['personnel.rank']);

        $isComplete = $team->personnel->isNotEmpty() && $team->personnel->every(function ($member) {
            return !empty($member->pivot->result);
        });

        if ($isComplete) {
            $team->update(['status' => 'archived']);
            $this->notificationService->notifyTeamCompleted($team);
            return redirect()->back()->with('success', 'تم حفظ النتائج وأرشفة الفريق وتحديث بيانات الدفتر');
        }

        return redirect()->back()->with('success', 'تم حفظ النتائج وتحديث الدفتر');
    }


    public function teamsReport()
    {
        return Inertia::render('dashboard/teams/TeamsReport', [
            'allTeams' => \App\Models\CourseType::all(),
            'departments' => \App\Models\SubDepartment::orderBy('name')->get(),
            'rankCategories' => \App\Models\RankCategory::orderBy('order')->get(),
            'ranks' => \App\Models\Rank::orderBy('order')->get(),
            'print_settings' => \App\Models\Department::where('default', true)->first(),
        ]);
    }

    public function teamsReportData(Request $request)
    {
        $courseTypeIds = $request->get('team_ids', []);
        $courseTypes   = \App\Models\CourseType::whereIn('id', $courseTypeIds)->get();
        $typeNames     = $courseTypes->pluck('name')->toArray();

        if (empty($typeNames)) {
            return response()->json([
                'teams'                 => $courseTypes,
                'completedPersonnel'    => [],
                'notCompletedPersonnel' => [],
                'totalAbsentPersonnel'  => [],
            ]);
        }

        $defaultDeptId = \App\Models\Department::where('default', true)->value('id');
        $categoryId    = $request->get('total_absent_category_id');
        $rankId        = $request->get('total_absent_rank_id');
        $deptId        = $request->get('total_absent_dept_id');

        // ── 1. Get participant IDs via a fast raw subquery ─────────────────
        $participantIdsQuery = \DB::table('team_personnel as tp')
            ->join('teams as t', 't.id', '=', 'tp.team_id')
            ->whereIn('t.type', $typeNames)
            ->select('tp.personnel_id');

        // ── 2. Load participants with only needed columns ───────────────────
        $pQuery = \DB::table('personnel as p')
            ->join('ranks as r', 'r.id', '=', 'p.rank_id')
            ->leftJoin('sub_departments as sd', 'sd.id', '=', 'p.sub_department_id')
            ->leftJoin('sub_departments as psd', 'sd.parent_id', '=', 'psd.id')
            ->whereIn('p.id', $participantIdsQuery)
            ->select('p.id', 'p.name', 'p.police_number',
                     'r.id as rank_id', 'r.title as rank_title', 'r.order as rank_order',
                     'sd.name as sub_department_name',
                     'psd.name as parent_sub_department_name');

        if ($defaultDeptId) $pQuery->where('p.department_id', $defaultDeptId);
        if (!empty($rankId)) $pQuery->where('p.rank_id', $rankId);
        if (!empty($deptId)) $pQuery->where('p.sub_department_id', $deptId);
        if (!empty($categoryId)) $pQuery->where('r.rank_category_id', $categoryId);

        $rawPersonnel = $pQuery->orderBy('r.order')->orderBy('p.name')->get();
        $personnelIds = $rawPersonnel->pluck('id')->toArray();

        // ── 3. Load teams pivot data in ONE query ──────────────────────────
        $teamsData = \DB::table('team_personnel as tp')
            ->join('teams as t', 't.id', '=', 'tp.team_id')
            ->whereIn('tp.personnel_id', $personnelIds)
            ->whereIn('t.type', $typeNames)
            ->select('tp.personnel_id', 't.id', 't.type', 't.start_date', 't.end_date',
                     't.course_number', 'tp.result')
            ->get()
            ->groupBy('personnel_id');

        // ── 4. Build flat response arrays ──────────────────────────────────
        $completedPersonnel    = [];
        $notCompletedPersonnel = [];

        foreach ($rawPersonnel as $person) {
            $personTeams  = $teamsData->get($person->id, collect())->values()->toArray();
            $allCompleted = count($personTeams) > 0 && collect($personTeams)->every(
                fn($t) => !empty($t->result)
            );

            $subDeptFormatted = !empty($person->parent_sub_department_name)
                ? $person->parent_sub_department_name . ' - ' . $person->sub_department_name
                : ($person->sub_department_name ?? '-');

            $record = [
                'id'             => $person->id,
                'name'           => $person->name,
                'police_number'  => $person->police_number,
                'rank'           => ['title' => $person->rank_title],
                'sub_department' => ['name' => $subDeptFormatted],
                'teams'          => $personTeams,
            ];

            if ($allCompleted) {
                $completedPersonnel[] = $record;
            } else {
                $notCompletedPersonnel[] = $record;
            }
        }

        // ── 5. Absent: whereNotExists (fastest approach) ───────────────────
        $absentQuery = \DB::table('personnel as p')
            ->join('ranks as r', 'r.id', '=', 'p.rank_id')
            ->leftJoin('sub_departments as sd', 'sd.id', '=', 'p.sub_department_id')
            ->leftJoin('sub_departments as psd', 'sd.parent_id', '=', 'psd.id')
            ->whereNotExists(function ($sub) use ($typeNames) {
                $sub->from('team_personnel as tp2')
                    ->join('teams as t2', 't2.id', '=', 'tp2.team_id')
                    ->whereIn('t2.type', $typeNames)
                    ->whereColumn('tp2.personnel_id', 'p.id');
            })
            ->select('p.id', 'p.name', 'p.police_number',
                     'r.title as rank_title', 'r.order as rank_order',
                     'sd.name as sub_department_name',
                     'psd.name as parent_sub_department_name');

        if ($defaultDeptId) $absentQuery->where('p.department_id', $defaultDeptId);
        if (!empty($rankId)) $absentQuery->where('p.rank_id', $rankId);
        if (!empty($deptId)) $absentQuery->where('p.sub_department_id', $deptId);
        if (!empty($categoryId)) $absentQuery->where('r.rank_category_id', $categoryId);

        $totalAbsentPersonnel = $absentQuery
            ->orderBy('r.order')
            ->orderBy('p.name')
            ->get()
            ->map(function ($p) {
                $subDeptFormatted = !empty($p->parent_sub_department_name)
                    ? $p->parent_sub_department_name . ' - ' . $p->sub_department_name
                    : ($p->sub_department_name ?? '-');
                return [
                    'id'             => $p->id,
                    'name'           => $p->name,
                    'police_number'  => $p->police_number,
                    'rank'           => ['title' => $p->rank_title],
                    'sub_department' => ['name' => $subDeptFormatted],
                ];
            });

        return response()->json([
            'teams'                 => $courseTypes,
            'completedPersonnel'    => $completedPersonnel,
            'notCompletedPersonnel' => $notCompletedPersonnel,
            'totalAbsentPersonnel'  => $totalAbsentPersonnel,
        ]);
    }

    public function periodicTrainingReport()
    {
        return Inertia::render('dashboard/teams/PeriodicTrainingReport', [
            'ledgers' => $this->getPeriodicTrainingReportLedgers(),
            'departments' => \App\Models\SubDepartment::orderBy('name')->get(),
            'rankCategories' => \App\Models\RankCategory::orderBy('order')->get(),
            'ranks' => \App\Models\Rank::orderBy('order')->get(),
            'print_settings' => \App\Models\Department::where('default', true)->first(),
        ]);
    }

    public function periodicTrainingReportData(Request $request)
    {
        $ledgers = $this->getPeriodicTrainingReportLedgers();
        $ledgerIds = array_column($ledgers, 'id');

        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $categoryId = $request->integer('category_id') ?: null;
        $rankId = $request->integer('rank_id') ?: null;
        $deptId = $request->integer('dept_id') ?: null;

        $buildPersonnelQuery = function () use ($defaultDeptId, $categoryId, $rankId, $deptId) {
            $query = Personnel::query()
                ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
                ->select('personnel.*')
                ->with(['rank', 'subDepartment.parent'])
                ->orderBy('ranks.order')
                ->orderBy('personnel.name');

            if ($defaultDeptId) {
                $query->where('personnel.department_id', $defaultDeptId);
            }

            if (!empty($categoryId)) {
                $query->whereHas('rank', function ($q) use ($categoryId) {
                    $q->where('rank_category_id', $categoryId);
                });
            }

            if (!empty($rankId)) {
                $query->where('personnel.rank_id', $rankId);
            }

            if (!empty($deptId)) {
                $query->where('personnel.sub_department_id', $deptId);
            }

            return $query;
        };

        $allPersonnel = $buildPersonnelQuery()->get();
        $allPersonnelIds = $allPersonnel->pluck('id')->all();

        $entries = empty($allPersonnelIds)
            ? collect()
            : LedgerEntry::whereIn('ledger_id', $ledgerIds)
                ->whereIn('person_id', $allPersonnelIds)
                ->with('values.field')
                ->orderByDesc('id')
                ->get();

        $entriesByPersonAndLedger = [];
        foreach ($entries as $entry) {
            $entriesByPersonAndLedger[$entry->person_id][$entry->ledger_id][] = $entry;
        }

        $allPersonnelData = $allPersonnel->map(function ($person) use ($ledgers, $entriesByPersonAndLedger) {
            $trainingLedgers = [];

            foreach ($ledgers as $ledger) {
                $ledgerEntries = $entriesByPersonAndLedger[$person->id][$ledger['id']] ?? [];
                $trainingLedgers[$ledger['id']] = $this->buildPeriodicTrainingLedgerSummary($ledgerEntries);
            }

            return [
                'id' => $person->id,
                'name' => $person->name,
                'police_number' => $person->police_number,
                'rank' => $person->rank ? ['title' => $person->rank->title] : null,
                'sub_department' => $person->subDepartment ? ['name' => $person->subDepartment->full_name] : null,
                'training_ledgers' => $trainingLedgers,
            ];
        })->values();

        $participantsData = $allPersonnelData->filter(function ($person) use ($ledgers) {
            foreach ($ledgers as $ledger) {
                if (!empty($person['training_ledgers'][$ledger['id']]['enrolled'])) {
                    return true;
                }
            }

            return false;
        })->values();

        $totalAbsentPersonnel = $allPersonnelData->filter(function ($person) use ($ledgers) {
            foreach ($ledgers as $ledger) {
                if (!empty($person['training_ledgers'][$ledger['id']]['enrolled'])) {
                    return false;
                }
            }

            return true;
        })->values();

        return response()->json([
            'ledgers' => $ledgers,
            'allPersonnel' => $allPersonnelData,
            'participants' => $participantsData,
            'totalAbsentPersonnel' => $totalAbsentPersonnel,
        ]);
    }

    public function personnelByType(Request $request, $type)
    {
        $year = $request->get('year');
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::whereHas('teams', function ($q) use ($type, $year) {
            $q->where('teams.type', $type);
            if ($year) {
                $q->whereRaw('YEAR(COALESCE(team_personnel.start_date, teams.start_date)) = ?', [$year]);
            }
        });

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        $personnel = $query->with(['rank', 'department', 'subDepartment', 'governorate', 'teams' => function ($q) use ($type) {
                $q->where('type', $type)->withPivot(['result', 'start_date', 'end_date']);
            }])
            ->get()
            ->sortByDesc(function($p) {
                $team = $p->teams->first();
                $start = $team->pivot->start_date ?? $team->start_date ?? '';
                $end = $team->pivot->end_date ?? $team->end_date ?? '';
                return $start . '_' . $end;
            })
            ->values();

        // Get all unique years for this team type and department, respecting pivot overrides
        $availableYears = \DB::table('teams')
            ->join('team_personnel', 'teams.id', '=', 'team_personnel.team_id')
            ->join('personnel', 'team_personnel.personnel_id', '=', 'personnel.id')
            ->where('teams.type', $type)
            ->when($defaultDeptId, function($q) use ($defaultDeptId) {
                return $q->where('personnel.department_id', $defaultDeptId);
            })
            ->selectRaw('DISTINCT YEAR(COALESCE(team_personnel.start_date, teams.start_date)) as year')
            ->whereNotNull(\DB::raw('COALESCE(team_personnel.start_date, teams.start_date)'))
            ->orderByDesc('year')
            ->pluck('year');

        return Inertia::render('dashboard/teams/PersonnelByType', [
            'type' => $type,
            'personnel' => $personnel,
            'availableYears' => $availableYears,
            'selectedYear' => (int)$year,
        ]);
    }

    public function updatePersonnelDates(Request $request, Team $team, Personnel $personnel)
    {
        $validated = $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
        ]);

        $team->personnel()->updateExistingPivot($personnel->id, $validated);

        return redirect()->back()->with('success', 'تم تحديث تواريخ الفرد بنجاح');
    }

    public function restore(Request $request, Team $team)
    {
        $data = ['status' => 'active'];
        if ($request->has('end_date')) {
            $data['end_date'] = $request->end_date;
        }
        $team->update($data);
        return redirect()->back()->with('success', 'تم استعادة الفرقة بنجاح');
    }

    public function searchPersonnel(Request $request)
    {
        $search = $request->get('q');
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::query();

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        $query->where(function($q) use ($search) {
            ArabicHelper::wrapSearchQuery($q, 'name', $search);
            $q->orWhere('police_number', 'like', "%{$search}%");
        });

        $personnel = $query->with('rank')
            ->limit(10)
            ->get()
            ->map(function ($p) {
            return [
            'id' => $p->id,
            'name' => $p->name,
            'police_number' => $p->police_number,
            'rank' => $p->rank ? $p->rank->title : '',
            ];
        });

        return response()->json($personnel);
    }

    public function members(Team $team)
    {
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = $team->personnel()->with('rank', 'subDepartment');
        
        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        return response()->json($query->get()->map(function ($p) {
            return [
                'id' => $p->id,
                'name' => $p->name,
                'police_number' => $p->police_number,
                'rank' => $p->rank,
                'result' => $p->pivot->result,
                'sub_department' => $p->subDepartment,
            ];
        }));
    }

    /**
     * Register team members in the appropriate ledger based on team type and member rank
     */
    protected function registerTeamMembersInLedger(Team $team, array $memberIds = null)
    {
        // Get team members to register
        $members = $memberIds
            ? $team->personnel()->with(['rank', 'rank.rankCategory'])->whereIn('personnel.id', $memberIds)->get()
            : $team->personnel()->with(['rank', 'rank.rankCategory'])->get();

        if ($members->isEmpty()) {
            return;
        }

        // Check if this is a promotion training team (التأهيل للترقي)
        $isPromotionTraining = stripos($team->type, 'التأهيل للترقي') !== false ||
            stripos($team->name, 'التأهيل للترقي') !== false;

        // Group members by their appropriate ledger
        $membersByLedger = [];

        foreach ($members as $member) {
            $ledgerId = $this->getLedgerIdForMember($member, $team);

            if (!isset($membersByLedger[$ledgerId])) {
                $membersByLedger[$ledgerId] = [];
            }
            $membersByLedger[$ledgerId][] = $member;
        }

        // Register members in their respective ledgers
        foreach ($membersByLedger as $ledgerId => $ledgerMembers) {
            $this->registerMembersInSpecificLedger($team, $ledgerMembers, $ledgerId);
        }
    }

    /**
     * Register members in a specific ledger
     */
    protected function registerMembersInSpecificLedger(Team $team, array $members, string $ledgerId)
    {
        $ledgerDef = LedgerDefinition::find($ledgerId);
        if (!$ledgerDef) {
            \Log::warning("Ledger not found: {$ledgerId}");
            return;
        }

        // Pre-fetch fields map
        $fieldsMap = $ledgerDef->fields->keyBy('key');

        // Get the current max serial number for this ledger
        $maxSerial = LedgerEntry::where('ledger_id', $ledgerId)->max('serial_number') ?? 0;

        foreach ($members as $member) {
            // Check if member already has an entry in this ledger for this team
            $existingEntry = LedgerEntry::where('ledger_id', $ledgerId)
                ->where('person_id', $member->id)
                ->where('team_id', $team->id)
                ->first();

            if ($existingEntry) {
                continue; // Skip if already registered
            }

            // Create Entry
            $entry = LedgerEntry::create([
                'ledger_id' => $ledgerId,
                'person_id' => $member->id,
                'serial_number' => ++$maxSerial,
                'team_id' => $team->id,
            ]);

            // Map Values based on Ledger Type
            $values = [];
            if ($ledgerId === 'promotion-training-groups-ledger') {
                // Promotion training ledger (Consolidated)
                $values = [
                    'serialNumber' => $maxSerial,
                    'policeNumber' => $member->police_number,
                    'rank' => $member->rank ? $member->rank->title : '',
                    'fullName' => $member->name,
                    'workUnit' => $member->subDepartment ? $member->subDepartment->name : '',
                    'groupType' => $team->type,
                    'location' => $team->location ?? '',
                    'startDate' => $team->start_date ? date('Y-m-d', strtotime($team->start_date)) : null,
                    'endDate' => $team->end_date ? date('Y-m-d', strtotime($team->end_date)) : null,
                    'notes' => $team->description ?? '',
                ];
            }
            elseif ($ledgerId === 'peacekeeping-mission-ledger') {
                $values = [
                    'serialNumber' => $maxSerial,
                    'fullName' => $member->name,
                    'policeNumber' => $member->police_number,
                    'rank' => $member->rank ? $member->rank->title : '',
                    'workUnit' => $member->subDepartment ? $member->subDepartment->name : '',
                    'country' => $team->location,
                    'destinationEntity' => $team->name,
                    'travelDate' => $team->start_date ? date('Y-m-d', strtotime($team->start_date)) : null,
                    'returnDate' => $team->end_date ? date('Y-m-d', strtotime($team->end_date)) : null,
                ];
            }
            else {
                // Educational teams ledgers (assistants/officers/soldiers) - Fallback
                $values = [
                    'serialNumber' => $maxSerial,
                    'rank' => $member->rank ? $member->rank->title : '',
                    'fullName' => $member->name,
                    'policeNumber' => $member->police_number,
                    'workUnit' => $member->subDepartment ? $member->subDepartment->name : '',
                    'teamType' => $team->type,
                    'location' => $team->location ?? '',
                    'durationFrom' => $team->start_date ? date('Y-m-d', strtotime($team->start_date)) : null,
                    'durationTo' => $team->end_date ? date('Y-m-d', strtotime($team->end_date)) : null,
                    'notes' => $team->description ?? '',
                ];
            }

            foreach ($values as $key => $value) {
                if ($value === null || $value === '')
                    continue;

                $field = $fieldsMap->get($key);
                if (!$field)
                    continue;

                $data = [
                    'entry_id' => $entry->id,
                    'field_id' => $field->id,
                    'value_string' => null,
                    'value_number' => null,
                    'value_date' => null,
                    'value_boolean' => null,
                ];

                switch ($field->type) {
                    case 'number':
                        $data['value_number'] = $value;
                        break;
                    case 'date':
                        $data['value_date'] = $value;
                        break;
                    case 'boolean':
                        $data['value_boolean'] = (bool)$value;
                        break;
                    default: // text, textarea, select, etc.
                        $data['value_string'] = (string)$value;
                        break;
                }

                LedgerEntryValue::create($data);
            }

            // Fire the event for notifications
            event(new LedgerEntryCreated($entry->load(['person', 'values']), $ledgerDef, auth()->user()));
        }
    }

    /**
     * Sync team attribute changes (dates, location, etc) to existing ledger entries
     */
    protected function syncTeamChangesInLedger(Team $team)
    {
        $entries = LedgerEntry::where('team_id', $team->id)->get();

        foreach ($entries as $entry) {
            $ledgerDef = LedgerDefinition::find($entry->ledger_id);
            if (!$ledgerDef)
                continue;

            $fieldsMap = $ledgerDef->fields->keyBy('key');
            $values = [];

            if ($entry->ledger_id === 'promotion-training-groups-ledger') {
                $values = [
                    'groupType' => $team->type,
                    'location' => $team->location ?? '',
                    'startDate' => $team->start_date ? date('Y-m-d', strtotime($team->start_date)) : null,
                    'endDate' => $team->end_date ? date('Y-m-d', strtotime($team->end_date)) : null,
                    'notes' => $team->description ?? '',
                ];
            }
            elseif ($entry->ledger_id === 'peacekeeping-mission-ledger') {
                $values = [
                    'country' => $team->location,
                    'destinationEntity' => $team->name,
                    'travelDate' => $team->start_date ? date('Y-m-d', strtotime($team->start_date)) : null,
                    'returnDate' => $team->end_date ? date('Y-m-d', strtotime($team->end_date)) : null,
                ];
            }
            else {
                // Educational teams ledgers
                $values = [
                    'teamType' => $team->type,
                    'location' => $team->location ?? '',
                    'durationFrom' => $team->start_date ? date('Y-m-d', strtotime($team->start_date)) : null,
                    'durationTo' => $team->end_date ? date('Y-m-d', strtotime($team->end_date)) : null,
                    'notes' => $team->description ?? '',
                ];
            }

            foreach ($values as $key => $value) {
                // We update or create fields to ensure data consistency even if fields were missing
                $field = $fieldsMap->get($key);
                if (!$field)
                    continue;

                $data = [
                    'entry_id' => $entry->id,
                    'field_id' => $field->id,
                    'value_string' => null,
                    'value_number' => null,
                    'value_date' => null,
                    'value_boolean' => null,
                ];

                switch ($field->type) {
                    case 'number':
                        $data['value_number'] = $value;
                        break;
                    case 'date':
                        $data['value_date'] = $value;
                        break;
                    case 'boolean':
                        $data['value_boolean'] = (bool)$value;
                        break;
                    default:
                        $data['value_string'] = (string)$value;
                        break;
                }

                LedgerEntryValue::updateOrCreate(
                [
                    'entry_id' => $entry->id,
                    'field_id' => $field->id,
                ],
                    $data
                );
            }
        }
    }

    /**
     * Determine the appropriate ledger ID for a member in a team.
     */
    protected function getLedgerIdForMember(Personnel $member, Team $team): ?string
    {
        // Redirect all teams to the Promotion Training Groups Ledger as requested
        return 'promotion-training-groups-ledger';
    }

    protected function getPeriodicTrainingReportLedgers(): array
    {
        return [
            [
                'id' => 'general-periodic-training-category-one-ledger',
                'label' => 'الفئة الأولى',
                'name' => 'الفئة الأولى',
            ],
            [
                'id' => 'general-periodic-training-category-two-ledger',
                'label' => 'الفئة الثانية',
                'name' => 'الفئة الثانية',
            ],
            [
                'id' => 'general-periodic-training-category-three-ledger',
                'label' => 'الفئة الثالثة وكبار السن',
                'name' => 'الفئة الثالثة وكبار السن',
            ],
        ];
    }

    protected function buildPeriodicTrainingLedgerSummary(array $entries): array
    {
        if (empty($entries)) {
            return [
                'enrolled' => false,
                'entries_count' => 0,
                'latest_cycle_label' => null,
                'latest_cycle_date' => null,
                'latest_cycle_score' => null,
            ];
        }

        $latestEntry = $entries[0];
        $values = $this->mapPeriodicTrainingEntryValues($latestEntry);
        $latestCycle = $this->extractPeriodicTrainingCycleSummary($values);

        return [
            'enrolled' => true,
            'entries_count' => count($entries),
            'latest_cycle_label' => $latestCycle['label'],
            'latest_cycle_date' => $latestCycle['date'],
            'latest_cycle_score' => $latestCycle['score'],
        ];
    }

    protected function mapPeriodicTrainingEntryValues(LedgerEntry $entry): array
    {
        $values = [];

        foreach ($entry->values as $value) {
            if (!$value->field) {
                continue;
            }

            $field = $value->field;

            switch ($field->type) {
                case 'number':
                    $values[$field->key] = $value->value_number !== null ? (float) $value->value_number : ($value->value_string ?: null);
                    break;
                case 'date':
                    $values[$field->key] = $value->value_date ? $value->value_date->format('Y-m-d') : ($value->value_string ?: null);
                    break;
                default:
                    $values[$field->key] = $value->value_string;
                    break;
            }
        }

        return $values;
    }

    protected function extractPeriodicTrainingCycleSummary(array $values): array
    {
        $candidates = [];

        $basicTrainingDate = $this->normalizePeriodicTrainingDate($values['basicTrainingTo'] ?? null);
        if ($basicTrainingDate) {
            $candidates[] = [
                'label' => 'تدريب أساسي',
                'date' => $basicTrainingDate,
                'score' => null,
            ];
        }

        for ($i = 1; $i <= 9; $i++) {
            $courseDate = $this->normalizePeriodicTrainingDate($values["course{$i}Date"] ?? null);
            if (!$courseDate) {
                continue;
            }

            $score = $values["course{$i}Score"] ?? null;
            $candidates[] = [
                'label' => "الدورة {$i}",
                'date' => $courseDate,
                'score' => $score !== null && $score !== '' ? (string) $score : null,
            ];
        }

        usort($candidates, function ($a, $b) {
            return strcmp($b['date'], $a['date']);
        });

        $latest = $candidates[0] ?? null;

        return [
            'label' => $latest['label'] ?? null,
            'date' => $latest['date'] ?? null,
            'score' => $latest['score'] ?? null,
        ];
    }

    protected function normalizePeriodicTrainingDate($value): ?string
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
}

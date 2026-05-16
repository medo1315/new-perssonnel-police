<?php

namespace App\Http\Controllers;

use App\Helpers\ArabicHelper;
use App\Models\Department;
use App\Models\Personnel;
use App\Models\Absence;
use App\Models\Notification;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AbsenceController extends Controller
{
    public function datatable(Request $request)
    {
        $today = now()->toDateString();
        $query = Absence::with([
            'department:id,name',
            'personnel:id,name,police_number,rank_id,sub_department_id',
            'personnel.rank:id,title',
            'personnel.subDepartment:id,name',
        ]);

        if ($request->has('personnel_id')) {
            $query->where('personnel_id', $request->input('personnel_id'));
        }

        if ($request->input('active_only') === 'true') {
            $query->whereDate('date', $today);
        }

        if ($request->has('department_id') && !empty($request->input('department_id'))) {
            $deptId = (int) $request->input('department_id');
            $subDeptIds = \App\Models\SubDepartment::getRecursiveIds($deptId);
            $query->whereHas('personnel', function($q) use ($subDeptIds) {
                $q->whereIn('sub_department_id', $subDeptIds);
            });
        }

        if ($request->has('sub_department_id') && !empty($request->input('sub_department_id'))) {
            $subDeptId = (int) $request->input('sub_department_id');
            $query->whereHas('personnel', function($q) use ($subDeptId) {
                $q->where('sub_department_id', $subDeptId);
            });
        }

        if ($request->has('rank_id') && !empty($request->input('rank_id'))) {
            $rankId = (int) $request->input('rank_id');
            $query->whereHas('personnel', function($q) use ($rankId) {
                $q->where('rank_id', $rankId);
            });
        }

        if ($request->has('governorate_id') && !empty($request->input('governorate_id'))) {
            $govId = (int) $request->input('governorate_id');
            $query->whereHas('personnel', function($q) use ($govId) {
                $q->where('governorate_id', $govId);
            });
        }

        $totalRecords = (clone $query)->count();

        // Search
        $searchValue = $request->input('search.value');
        if ($searchValue) {
            $query->whereHas('personnel', function ($q) use ($searchValue) {
                $q->where('name', 'like', "%{$searchValue}%")
                  ->orWhere('police_number', 'like', "%{$searchValue}%");
            });
        }

        $filteredRecords = (clone $query)->count();

        // Order
        $orderColumnIndex = $request->input('order.0.column');
        $orderDir = $request->input('order.0.dir', 'desc');
        if ($orderColumnIndex !== null) {
            $columns = ['id', 'personnel_id', 'date'];
            $orderColumn = $columns[$orderColumnIndex] ?? 'date';
            $query->orderBy($orderColumn, $orderDir);
        } else {
            $query->orderByDesc('date')->orderByDesc('id');
        }

        // Pagination
        $start = $request->input('start', 0);
        $length = $request->input('length', 10);
        $data = $query->skip($start)->take($length)->get();

        $transformed = $data->map(fn (Absence $absence) => [
            'id' => $absence->id,
            'personnel_id' => $absence->personnel_id,
            'fullName' => $absence->personnel?->name ?? 'غير محدد',
            'rank' => $absence->personnel?->rank?->title ?? 'غير محدد',
            'police_number' => $absence->personnel?->police_number,
            'workUnit' => $absence->personnel?->subDepartment?->name ?? $absence->department?->name ?? 'غير محدد',
            'date' => $absence->date,
            'created_at' => $absence->created_at?->format('Y-m-d H:i:s'),
        ]);

        return response()->json([
            'draw' => intval($request->input('draw')),
            'recordsTotal' => $totalRecords,
            'recordsFiltered' => $filteredRecords,
            'data' => $transformed,
        ]);
    }

    public function index()
    {
        $today = now()->toDateString();
        $defaultDepartment = Department::with([
            'subDepartments' => fn ($query) => $query
                ->select('id', 'name', 'department_id', 'parent_id')
                ->orderBy('name'),
        ])
            ->where('default', true)
            ->first(['id', 'name']);

        $defaultDepartmentId = $defaultDepartment?->id;

        $baseQuery = Absence::with([
            'department:id,name',
            'personnel:id,name,police_number,rank_id,sub_department_id',
            'personnel.rank:id,title',
            'personnel.subDepartment:id,name',
        ]);

        if ($defaultDepartmentId) {
            $baseQuery->where('department_id', $defaultDepartmentId);
        }

        $currentAbsences = (clone $baseQuery)
            ->whereDate('date', $today)
            ->orderBy('id')
            ->get();

        $absenceHistory = (clone $baseQuery)
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('dashboard/absences/index', [
            'defaultDepartment' => $defaultDepartment
                ? [
                    'id' => $defaultDepartment->id,
                    'name' => $defaultDepartment->name,
                ]
                : null,
            'defaultSubDepartments' => $defaultDepartment
                ? $defaultDepartment->subDepartments
                    ->map(fn ($subDepartment) => [
                        'id' => $subDepartment->id,
                        'name' => $subDepartment->name,
                        'parent_id' => $subDepartment->parent_id,
                    ])
                    ->values()
                : [],
            'counts' => [
                'current' => $currentAbsences->count(),
                'history' => $absenceHistory->count(),
            ],
            'currentAbsences' => $currentAbsences->map(fn (Absence $absence) => $this->transformAbsence($absence, $today))->values(),
            'absenceHistory' => $absenceHistory->map(fn (Absence $absence) => $this->transformAbsence($absence, $today))->values(),
        ]);
    }

    public function searchPersonnel(Request $request)
    {
        $defaultDepartment = Department::where('default', true)->first(['id']);
        if (!$defaultDepartment) {
            return response()->json([]);
        }

        $validated = $request->validate([
            'sub_department_id' => [
                'required',
                Rule::exists('sub_departments', 'id')->where(function ($query) use ($defaultDepartment) {
                    $query->where('department_id', $defaultDepartment->id);
                }),
            ],
            'q' => 'nullable|string|max:255',
        ]);

        $search = trim($validated['q'] ?? '');
        if (mb_strlen($search) < 2) {
            return response()->json([]);
        }

        $pattern = ArabicHelper::getRegexPattern($search);

        $subDeptId = $validated['sub_department_id'];
        $subDeptIds = \App\Models\SubDepartment::getRecursiveIds((int)$subDeptId);

        $personnel = Personnel::with(['rank:id,title', 'subDepartment:id,name'])
            ->doesntHaveExternalTransfers()
            ->where('department_id', $defaultDepartment->id)
            ->whereIn('sub_department_id', $subDeptIds)
            ->where(function ($query) use ($pattern, $search) {
                ArabicHelper::wrapSearchQuery($query, 'name', $search);
                $query->orWhere('police_number', 'like', '%' . $search . '%')
                    ->orWhere('excel_m', 'like', '%' . $search . '%')
                    ->orWhereRaw('name REGEXP ?', [$pattern]);
            })
            ->orderBy('name')
            ->limit(15)
            ->get()
            ->map(function (Personnel $person) {
                return [
                    'id' => $person->id,
                    'name' => $person->name,
                    'police_number' => $person->police_number,
                    'rank' => $person->rank?->title,
                    'sub_department' => $person->subDepartment?->name,
                    'sub_department_id' => $person->sub_department_id,
                ];
            });

        return response()->json($personnel);
    }

    public function store(Request $request)
    {
        $validated = $this->validateStoreAbsence($request);

        // Validate personnel work status (must be "في العمل" on the requested date)
        $statusError = \App\Helpers\PersonnelHelper::validateMultipleWorkStatus($validated['personnel_ids'], $validated['date']);
        if ($statusError) return $statusError;

        $conflicts = $this->getOverlapMessages($validated['personnel_ids'], $validated['date']);

        if ($conflicts !== []) {
            throw new HttpResponseException(response()->json([
                'success' => false,
                'message' => 'يوجد تعارض في غياب بعض الأفراد المختارين',
                'conflicts' => $conflicts,
            ], 422));
        }

        DB::transaction(function () use ($validated) {
            foreach ($validated['personnel_ids'] as $personnelId) {
                Absence::create([
                    'department_id' => $validated['department_id'],
                    'personnel_id' => $personnelId,
                    'date' => $validated['date'],
                ]);
            }
        });

        $count = count($validated['personnel_ids']);

        // Trigger notifications
        $actorName = auth()->user()->name;
        foreach ($validated['personnel_ids'] as $personId) {
            $person = Personnel::find($personId);
            Notification::create([
                'type' => 'info',
                'title' => 'تسجيل غياب',
                'message' => "قام {$actorName} بتسجيل غياب للفرد: {$person->name} بتاريخ " . \Carbon\Carbon::parse($validated['date'])->format('Y-m-d'),
                'category' => 'ledger',
                'actor_id' => auth()->id(),
                'related_model_type' => 'Personnel',
                'related_model_id' => $personId,
                'metadata' => [
                    'person_id' => $personId,
                    'department_id' => $person->department_id,
                    'route_name' => 'absences.index',
                ],
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => $count === 1
                ? 'تم تسجيل الغياب بنجاح'
                : 'تم تسجيل الغياب لعدد ' . $count . ' أفراد بنجاح',
        ]);
    }

    public function update(Request $request, Absence $absence)
    {
        $validated = $this->validateUpdateAbsence($request);
        $conflicts = $this->getOverlapMessages([$validated['personnel_id']], $validated['date'], $absence->id);

        if ($conflicts !== []) {
            throw new HttpResponseException(response()->json([
                'success' => false,
                'message' => 'هذا الفرد لديه غياب مسجل بالفعل في هذا اليوم',
                'conflicts' => $conflicts,
            ], 422));
        }

        $absence->update($validated);

        // Trigger notification
        $actorName = auth()->user()->name;
        $person = Personnel::find($absence->personnel_id);
        Notification::create([
            'type' => 'info',
            'title' => 'تعديل غياب',
            'message' => "قام {$actorName} بتعديل غياب للفرد: {$person->name} بتاريخ " . \Carbon\Carbon::parse($absence->date)->format('Y-m-d'),
            'category' => 'ledger',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $absence->personnel_id,
            'metadata' => ['person_id' => $absence->personnel_id, 'route_name' => 'absences.index'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم تعديل سجل الغياب بنجاح',
        ]);
    }

    public function destroy(Absence $absence)
    {
        $personId = $absence->personnel_id;
        $personName = $absence->personnel?->name ?? 'غير محدد';
        $absenceDate = \Carbon\Carbon::parse($absence->date)->format('Y-m-d');
        
        $absence->delete();

        // Trigger notification
        Notification::create([
            'type' => 'warning',
            'title' => 'حذف غياب',
            'message' => "قام " . auth()->user()->name . " بحذف غياب للفرد: {$personName} بتاريخ {$absenceDate}",
            'category' => 'ledger',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $personId,
            'metadata' => [
                'person_id' => $personId,
                'department_id' => $absence->department_id,
                'route_name' => 'absences.index',
            ],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم حذف سجل الغياب بنجاح',
        ]);
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $ids = collect($validated['ids'])->map(fn ($id) => (int) $id)->unique()->values();
        $defaultDepartmentId = Department::where('default', true)->value('id');

        $query = Absence::whereIn('id', $ids);
        if ($defaultDepartmentId) {
            $query->where('department_id', $defaultDepartmentId);
        }

        $absences = $query->get();

        if ($absences->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض سجلات الغياب المحددة غير موجودة أو لا تتبع الجهة الحالية',
            ], 404);
        }

        DB::transaction(function () use ($absences) {
            $actorName = auth()->user()->name;
            foreach ($absences as $absence) {
                /** @var \App\Models\Absence $absence */
                $personName = $absence->personnel?->name ?? 'غير محدد';
                $absenceDate = \Carbon\Carbon::parse($absence->date)->format('Y-m-d');
                
                Notification::create([
                    'type' => 'warning',
                    'title' => 'حذف غياب (جماعي)',
                    'message' => "قام {$actorName} بحذف غياب للفرد: {$personName} بتاريخ {$absenceDate}",
                    'category' => 'ledger',
                    'actor_id' => auth()->id(),
                    'related_model_type' => 'Personnel',
                    'related_model_id' => $absence->personnel_id,
                    'metadata' => [
                        'person_id' => $absence->personnel_id,
                        'department_id' => $absence->department_id,
                    ],
                ]);
                
                $absence->delete();
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'تم حذف سجلات الغياب المحددة بنجاح',
            'deleted_count' => $absences->count(),
        ]);
    }

    private function validateStoreAbsence(Request $request): array
    {
        if (!$request->has('personnel_ids') && $request->filled('personnel_id')) {
            $request->merge([
                'personnel_ids' => [(int) $request->input('personnel_id')],
            ]);
        }

        $validated = $this->validateBaseAbsence($request, true);
        $validated['personnel_ids'] = array_values(array_map('intval', $validated['personnel_ids']));

        return $validated;
    }

    private function validateUpdateAbsence(Request $request): array
    {
        $validated = $this->validateBaseAbsence($request, false);
        $validated['personnel_id'] = (int) $validated['personnel_id'];

        return $validated;
    }

    private function validateBaseAbsence(Request $request, bool $isMulti): array
    {
        $defaultDepartmentId = Department::where('default', true)->value('id');
        if (!$defaultDepartmentId) {
            throw new HttpResponseException(response()->json([
                'success' => false,
                'message' => 'لا توجد جهة رئيسية افتراضية محددة حالياً',
            ], 422));
        }

        $rules = [
            'department_id' => ['required', Rule::in([$defaultDepartmentId])],
            'sub_department_id' => [
                'required',
                Rule::exists('sub_departments', 'id')->where(function ($query) use ($defaultDepartmentId) {
                    $query->where('department_id', $defaultDepartmentId);
                }),
            ],
            'date' => 'required|date',
        ];

        if ($isMulti) {
            $rules['personnel_ids'] = ['required', 'array', 'min:1'];
            $rules['personnel_ids.*'] = [
                'required',
                'integer',
                'distinct',
                Rule::exists('personnel', 'id')->where(function ($query) use ($defaultDepartmentId) {
                    $query->where('department_id', $defaultDepartmentId);
                }),
            ];
        } else {
            $rules['personnel_id'] = [
                'required',
                Rule::exists('personnel', 'id')->where(function ($query) use ($defaultDepartmentId) {
                    $query->where('department_id', $defaultDepartmentId);
                }),
            ];
        }

        $validated = $request->validate($rules);
        $validated['department_id'] = (int) $validated['department_id'];
        unset($validated['sub_department_id']);

        return $validated;
    }

    private function getOverlapMessages(array $personnelIds, string $date, ?int $ignoreId = null): array
    {
        $query = Absence::with(['personnel:id,name,rank_id', 'personnel.rank:id,title'])
            ->whereIn('personnel_id', $personnelIds)
            ->whereDate('date', $date);

        if ($ignoreId) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query
            ->get()
            ->unique('personnel_id')
            ->map(function (Absence $absence) {
                $personName = trim(implode(' / ', array_filter([
                    $absence->personnel?->rank?->title,
                    $absence->personnel?->name,
                ])));

                return ($personName ?: 'فرد غير محدد') . ' لديه غياب مسجل بالفعل في هذا اليوم';
            })
            ->values()
            ->all();
    }

    private function transformAbsence(Absence $absence, string $today): array
    {
        $date = \Carbon\Carbon::parse($absence->date)->format('Y-m-d');
        $isActive = $date === $today;

        return [
            'id' => $absence->id,
            'personnel_id' => $absence->personnel_id,
            'department_id' => $absence->department_id,
            'sub_department_id' => $absence->personnel?->sub_department_id,
            'personnel_name' => $absence->personnel?->name ?? 'غير محدد',
            'rank' => $absence->personnel?->rank?->title ?? 'غير محدد',
            'police_number' => $absence->personnel?->police_number,
            'department_name' => $absence->department?->name ?? 'غير محدد',
            'sub_department_name' => $absence->personnel?->subDepartment?->name ?? null,
            'date' => $date,
            'is_active' => $isActive,
            'created_at' => $absence->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}

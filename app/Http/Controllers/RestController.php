<?php

namespace App\Http\Controllers;

use App\Helpers\ArabicHelper;
use App\Models\Department;
use App\Models\Personnel;
use App\Models\Rest;
use App\Models\Notification;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RestController extends Controller
{
    public function datatable(Request $request)
    {
        $today = now()->toDateString();
        $query = Rest::with([
            'department:id,name',
            'personnel:id,name,police_number,rank_id,sub_department_id',
            'personnel.rank:id,title',
            'personnel.subDepartment:id,name',
        ]);

        if ($request->has('personnel_id')) {
            $query->where('personnel_id', $request->input('personnel_id'));
        }

        if ($request->input('active_only') === 'true') {
            $query->activeOn($today);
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
            $columns = ['id', 'personnel_id', 'from_date', 'to_date'];
            $orderColumn = $columns[$orderColumnIndex] ?? 'from_date';
            $query->orderBy($orderColumn, $orderDir);
        } else {
            $query->orderByDesc('from_date')->orderByDesc('id');
        }

        // Pagination
        $start = $request->input('start', 0);
        $length = $request->input('length', 10);
        $data = $query->skip($start)->take($length)->get();

        $transformed = $data->map(fn (Rest $rest) => [
            'id' => $rest->id,
            'personnel_id' => $rest->personnel_id,
            'fullName' => $rest->personnel?->name ?? 'غير محدد',
            'rank' => $rest->personnel?->rank?->title ?? 'غير محدد',
            'police_number' => $rest->personnel?->police_number,
            'workUnit' => $rest->personnel?->subDepartment?->name ?? $rest->department?->name ?? 'غير محدد',
            'from_date' => $rest->from_date,
            'to_date' => $rest->to_date,
            'duration' => \Carbon\Carbon::parse($rest->from_date)->diffInDays(\Carbon\Carbon::parse($rest->to_date)) + 1,
            'created_at' => $rest->created_at?->format('Y-m-d H:i:s'),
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

        $baseQuery = Rest::with([
            'department:id,name',
            'personnel:id,name,police_number,rank_id,sub_department_id',
            'personnel.rank:id,title',
            'personnel.subDepartment:id,name',
        ]);

        if ($defaultDepartmentId) {
            $baseQuery->where('department_id', $defaultDepartmentId);
        }

        $currentRests = (clone $baseQuery)
            ->activeOn($today)
            ->orderBy('to_date')
            ->orderBy('from_date')
            ->get();

        $restHistory = (clone $baseQuery)
            ->orderByDesc('from_date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('dashboard/rests/index', [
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
                'current' => $currentRests->count(),
                'history' => $restHistory->count(),
            ],
            'currentRests' => $currentRests->map(fn (Rest $rest) => $this->transformRest($rest, $today))->values(),
            'restHistory' => $restHistory->map(fn (Rest $rest) => $this->transformRest($rest, $today))->values(),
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
        $subDeptIds = \App\Models\SubDepartment::getRecursiveIds((int)$validated['sub_department_id']);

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
        $validated = $this->validateStoreRest($request);

        // Validate personnel work status (must be "في العمل" on the requested start date)
        $statusError = \App\Helpers\PersonnelHelper::validateMultipleWorkStatus($validated['personnel_ids'], $validated['from_date']);
        if ($statusError) return $statusError;

        $conflicts = $this->getOverlapMessages($validated['personnel_ids'], $validated['from_date'], $validated['to_date']);

        if ($conflicts !== []) {
            throw new HttpResponseException(response()->json([
                'success' => false,
                'message' => 'يوجد تعارض في راحة بعض الأفراد المختارين',
                'conflicts' => $conflicts,
            ], 422));
        }

        DB::transaction(function () use ($validated) {
            foreach ($validated['personnel_ids'] as $personnelId) {
                Rest::create([
                    'department_id' => $validated['department_id'],
                    'personnel_id' => $personnelId,
                    'from_date' => $validated['from_date'],
                    'to_date' => $validated['to_date'],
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
                'title' => 'تسجيل راحة',
                'message' => "قام {$actorName} بتسجيل راحة للفرد: {$person->name} من " . \Carbon\Carbon::parse($validated['from_date'])->format('Y-m-d') . " إلى " . \Carbon\Carbon::parse($validated['to_date'])->format('Y-m-d'),
                'category' => 'ledger',
                'actor_id' => auth()->id(),
                'related_model_type' => 'Personnel',
                'related_model_id' => $personId,
                'metadata' => ['person_id' => $personId, 'route_name' => 'rests.index'],
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => $count === 1
                ? 'تم تسجيل الراحة بنجاح'
                : 'تم تسجيل الراحة لعدد ' . $count . ' أفراد بنجاح',
        ]);
    }

    public function update(Request $request, Rest $rest)
    {
        $validated = $this->validateUpdateRest($request);

        // Validate personnel work status (must be "في العمل" on the requested date, ignoring current record)
        $statusError = \App\Helpers\PersonnelHelper::validateWorkStatus($validated['personnel_id'], $validated['from_date'], null, $rest->id);
        if ($statusError) return $statusError;

        $conflicts = $this->getOverlapMessages([$validated['personnel_id']], $validated['from_date'], $validated['to_date'], $rest->id);

        if ($conflicts !== []) {
            throw new HttpResponseException(response()->json([
                'success' => false,
                'message' => 'هذا الفرد لديه راحة متداخلة بالفعل خلال هذه الفترة',
                'conflicts' => $conflicts,
            ], 422));
        }

        $rest->update($validated);

        // Trigger notification
        $actorName = auth()->user()->name;
        $person = Personnel::find($rest->personnel_id);
        Notification::create([
            'type' => 'info',
            'title' => 'تعديل راحة',
            'message' => "قام {$actorName} بتعديل راحة للفرد: {$person->name} (من: " . \Carbon\Carbon::parse($rest->from_date)->format('Y-m-d') . ")",
            'category' => 'ledger',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $rest->personnel_id,
            'metadata' => ['person_id' => $rest->personnel_id, 'route_name' => 'rests.index'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم تعديل الراحة بنجاح',
        ]);
    }

    public function destroy(Rest $rest)
    {
        $personId = $rest->personnel_id;
        $personName = $rest->personnel?->name ?? 'غير محدد';
        
        $rest->delete();

        // Trigger notification
        Notification::create([
            'type' => 'warning',
            'title' => 'حذف راحة',
            'message' => "قام " . auth()->user()->name . " بحذف راحة للفرد: {$personName}",
            'category' => 'ledger',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $personId,
            'metadata' => ['person_id' => $personId, 'route_name' => 'rests.index'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الراحة بنجاح',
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

        $query = Rest::whereIn('id', $ids);
        if ($defaultDepartmentId) {
            $query->where('department_id', $defaultDepartmentId);
        }

        $rests = $query->get();

        if ($rests->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض سجلات الراحة المحددة غير موجودة أو لا تتبع الجهة الحالية',
            ], 404);
        }

        DB::transaction(function () use ($rests) {
            $actorName = auth()->user()->name;
            foreach ($rests as $rest) {
                /** @var \App\Models\Rest $rest */
                $personName = $rest->personnel?->name ?? 'غير محدد';
                
                Notification::create([
                    'type' => 'warning',
                    'title' => 'حذف راحة (جماعي)',
                    'message' => "قام {$actorName} بحذف راحة للفرد: {$personName}",
                    'category' => 'ledger',
                    'actor_id' => auth()->id(),
                    'related_model_type' => 'Personnel',
                    'related_model_id' => $rest->personnel_id,
                ]);
                
                $rest->delete();
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'تم حذف سجلات الراحة المحددة بنجاح',
            'deleted_count' => $rests->count(),
        ]);
    }

    private function validateStoreRest(Request $request): array
    {
        if (!$request->has('personnel_ids') && $request->filled('personnel_id')) {
            $request->merge([
                'personnel_ids' => [(int) $request->input('personnel_id')],
            ]);
        }

        $validated = $this->validateBaseRest($request, true);
        $validated['personnel_ids'] = array_values(array_map('intval', $validated['personnel_ids']));

        return $validated;
    }

    private function validateUpdateRest(Request $request): array
    {
        $validated = $this->validateBaseRest($request, false);
        $validated['personnel_id'] = (int) $validated['personnel_id'];

        return $validated;
    }

    private function validateBaseRest(Request $request, bool $isMulti): array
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
            'from_date' => 'required|date',
            'to_date' => 'required|date|after_or_equal:from_date',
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

    private function getOverlapMessages(array $personnelIds, string $fromDate, string $toDate, ?int $ignoreId = null): array
    {
        $query = Rest::with(['personnel:id,name,rank_id', 'personnel.rank:id,title'])
            ->whereIn('personnel_id', $personnelIds)
            ->whereDate('from_date', '<=', $toDate)
            ->whereDate('to_date', '>=', $fromDate);

        if ($ignoreId) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query
            ->get()
            ->unique('personnel_id')
            ->map(function (Rest $rest) {
                $personName = trim(implode(' / ', array_filter([
                    $rest->personnel?->rank?->title,
                    $rest->personnel?->name,
                ])));

                return ($personName ?: 'فرد غير محدد') . ' لديه راحة متداخلة خلال الفترة المختارة';
            })
            ->values()
            ->all();
    }

    private function transformRest(Rest $rest, string $today): array
    {
        $fromDate = \Carbon\Carbon::parse($rest->from_date)->format('Y-m-d');
        $toDate = \Carbon\Carbon::parse($rest->to_date)->format('Y-m-d');
        $isActive = $fromDate && $toDate && $fromDate <= $today && $toDate >= $today;
        $duration = $rest->from_date && $rest->to_date
            ? \Carbon\Carbon::parse($rest->from_date)->diffInDays(\Carbon\Carbon::parse($rest->to_date)) + 1
            : 0;

        return [
            'id' => $rest->id,
            'personnel_id' => $rest->personnel_id,
            'department_id' => $rest->department_id,
            'sub_department_id' => $rest->personnel?->sub_department_id,
            'personnel_name' => $rest->personnel?->name ?? 'غير محدد',
            'rank' => $rest->personnel?->rank?->title ?? 'غير محدد',
            'police_number' => $rest->personnel?->police_number,
            'department_name' => $rest->department?->name ?? 'غير محدد',
            'sub_department_name' => $rest->personnel?->subDepartment?->name ?? null,
            'from_date' => $fromDate,
            'to_date' => $toDate,
            'duration' => $duration,
            'is_active' => $isActive,
            'created_at' => $rest->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}

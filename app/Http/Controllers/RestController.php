<?php

namespace App\Http\Controllers;

use App\Helpers\ArabicHelper;
use App\Models\Department;
use App\Models\Personnel;
use App\Models\Rest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RestController extends Controller
{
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

        return response()->json([
            'success' => true,
            'message' => 'تم تعديل الراحة بنجاح',
        ]);
    }

    public function destroy(Rest $rest)
    {
        $rest->delete();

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
            $rests->each->delete();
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
        $fromDate = $rest->from_date?->format('Y-m-d');
        $toDate = $rest->to_date?->format('Y-m-d');
        $isActive = $fromDate && $toDate && $fromDate <= $today && $toDate >= $today;
        $duration = $rest->from_date && $rest->to_date
            ? $rest->from_date->diffInDays($rest->to_date) + 1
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

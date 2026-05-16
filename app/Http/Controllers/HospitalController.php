<?php

namespace App\Http\Controllers;

use App\Helpers\ArabicHelper;
use App\Models\Department;
use App\Models\Personnel;
use App\Models\Hospital;
use App\Models\Notification;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class HospitalController extends Controller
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

        $baseQuery = Hospital::with([
            'department:id,name',
            'personnel:id,name,police_number,rank_id,sub_department_id',
            'personnel.rank:id,title',
            'personnel.subDepartment:id,name',
        ]);

        if ($defaultDepartmentId) {
            $baseQuery->where('department_id', $defaultDepartmentId);
        }

        $currentHospitals = (clone $baseQuery)
            ->where(function ($query) use ($today) {
                $query->whereDate('start_date', '<=', $today)
                    ->where(function ($q) use ($today) {
                        $q->whereNull('end_date')
                            ->orWhereDate('end_date', '>=', $today);
                    });
            })
            ->orderBy('id')
            ->get();

        $hospitalHistory = (clone $baseQuery)
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('dashboard/hospitals/index', [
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
                'current' => $currentHospitals->count(),
                'history' => $hospitalHistory->count(),
            ],
            'currentHospitals' => $currentHospitals->map(fn (Hospital $hospital) => $this->transformHospital($hospital, $today))->values(),
            'hospitalHistory' => $hospitalHistory->map(fn (Hospital $hospital) => $this->transformHospital($hospital, $today))->values(),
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
        $validated = $this->validateStoreHospital($request);

        // Validate personnel work status
        $statusError = \App\Helpers\PersonnelHelper::validateMultipleWorkStatus($validated['personnel_ids'], $validated['start_date']);
        if ($statusError) return $statusError;

        $conflicts = $this->getOverlapMessages($validated['personnel_ids'], $validated['start_date'], $validated['end_date']);

        if ($conflicts !== []) {
            throw new HttpResponseException(response()->json([
                'success' => false,
                'message' => 'يوجد تعارض في بيانات المستشفى لبعض الأفراد المختارين',
                'conflicts' => $conflicts,
            ], 422));
        }

        DB::transaction(function () use ($validated) {
            foreach ($validated['personnel_ids'] as $personnelId) {
                Hospital::create([
                    'department_id' => $validated['department_id'],
                    'personnel_id' => $personnelId,
                    'start_date' => $validated['start_date'],
                    'end_date' => $validated['end_date'],
                    'diagnosis' => $validated['diagnosis'] ?? null,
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
                'title' => 'تسجيل مستشفى',
                'message' => "قام {$actorName} بتسجيل دخول مستشفى للفرد: {$person->name} بتاريخ {$validated['start_date']}",
                'category' => 'ledger',
                'actor_id' => auth()->id(),
                'related_model_type' => 'Personnel',
                'related_model_id' => $personId,
                'metadata' => ['person_id' => $personId, 'route_name' => 'hospitals.index'],
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => $count === 1
                ? 'تم تسجيل بيانات المستشفى بنجاح'
                : 'تم تسجيل بيانات المستشفى لعدد ' . $count . ' أفراد بنجاح',
        ]);
    }

    public function update(Request $request, Hospital $hospital)
    {
        $validated = $this->validateUpdateHospital($request);
        $conflicts = $this->getOverlapMessages([$validated['personnel_id']], $validated['start_date'], $validated['end_date'], $hospital->id);

        if ($conflicts !== []) {
            throw new HttpResponseException(response()->json([
                'success' => false,
                'message' => 'هذا الفرد لديه سجل مستشفى متعارض في هذه الفترة',
                'conflicts' => $conflicts,
            ], 422));
        }

        $hospital->update($validated);

        // Trigger notification
        $actorName = auth()->user()->name;
        $person = Personnel::find($hospital->personnel_id);
        Notification::create([
            'type' => 'info',
            'title' => 'تعديل مستشفى',
            'message' => "قام {$actorName} بتعديل سجل مستشفى للفرد: {$person->name} (دخول: " . \Carbon\Carbon::parse($hospital->start_date)->format('Y-m-d') . ")",
            'category' => 'ledger',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $hospital->personnel_id,
            'metadata' => ['person_id' => $hospital->personnel_id, 'route_name' => 'hospitals.index'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم تعديل سجل المستشفى بنجاح',
        ]);
    }

    public function destroy(Hospital $hospital)
    {
        $personId = $hospital->personnel_id;
        $personName = $hospital->personnel?->name ?? 'غير محدد';
        
        $hospital->delete();

        // Trigger notification
        Notification::create([
            'type' => 'warning',
            'title' => 'حذف سجل مستشفى',
            'message' => "قام " . auth()->user()->name . " بحذف سجل مستشفى للفرد: {$personName}",
            'category' => 'ledger',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $personId,
            'metadata' => ['person_id' => $personId, 'route_name' => 'hospitals.index'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم حذف سجل المستشفى بنجاح',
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

        $query = Hospital::whereIn('id', $ids);
        if ($defaultDepartmentId) {
            $query->where('department_id', $defaultDepartmentId);
        }

        $hospitals = $query->get();

        if ($hospitals->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض سجلات المستشفى المحددة غير موجودة أو لا تتبع الجهة الحالية',
            ], 404);
        }

        DB::transaction(function () use ($hospitals) {
            $actorName = auth()->user()->name;
            foreach ($hospitals as $hospital) {
                /** @var \App\Models\Hospital $hospital */
                $personName = $hospital->personnel?->name ?? 'غير محدد';
                
                Notification::create([
                    'type' => 'warning',
                    'title' => 'حذف سجل مستشفى (جماعي)',
                    'message' => "قام {$actorName} بحذف سجل مستشفى للفرد: {$personName}",
                    'category' => 'ledger',
                    'actor_id' => auth()->id(),
                    'related_model_type' => 'Personnel',
                    'related_model_id' => $hospital->personnel_id,
                ]);
                
                $hospital->delete();
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'تم حذف سجلات المستشفى المحددة بنجاح',
            'deleted_count' => $hospitals->count(),
        ]);
    }

    private function validateStoreHospital(Request $request): array
    {
        if (!$request->has('personnel_ids') && $request->filled('personnel_id')) {
            $request->merge([
                'personnel_ids' => [(int) $request->input('personnel_id')],
            ]);
        }

        $validated = $this->validateBaseHospital($request, true);
        $validated['personnel_ids'] = array_values(array_map('intval', $validated['personnel_ids']));

        return $validated;
    }

    private function validateUpdateHospital(Request $request): array
    {
        $validated = $this->validateBaseHospital($request, false);
        $validated['personnel_id'] = (int) $validated['personnel_id'];

        return $validated;
    }

    private function validateBaseHospital(Request $request, bool $isMulti): array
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
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'diagnosis' => 'nullable|string|max:255',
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

    private function getOverlapMessages(array $personnelIds, string $startDate, ?string $endDate = null, ?int $ignoreId = null): array
    {
        $query = Hospital::with(['personnel:id,name,rank_id', 'personnel.rank:id,title'])
            ->whereIn('personnel_id', $personnelIds)
            ->where(function ($query) use ($startDate, $endDate) {
                // Check if any existing record overlaps with the new range
                $query->where(function ($q) use ($startDate, $endDate) {
                    // Start of existing within new
                    $q->whereDate('start_date', '>=', $startDate);
                    if ($endDate) {
                        $q->whereDate('start_date', '<=', $endDate);
                    }
                })->orWhere(function ($q) use ($startDate, $endDate) {
                    // New start within existing
                    $q->whereDate('start_date', '<=', $startDate)
                      ->where(function($qq) use ($startDate) {
                          $qq->whereNull('end_date')->orWhereDate('end_date', '>=', $startDate);
                      });
                });
            });

        if ($ignoreId) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query
            ->get()
            ->unique('personnel_id')
            ->map(function (Hospital $hospital) {
                $personName = trim(implode(' / ', array_filter([
                    $hospital->personnel?->rank?->title,
                    $hospital->personnel?->name,
                ])));

                $dateStr = \Carbon\Carbon::parse($hospital->start_date)->format('Y-m-d');
                if ($hospital->end_date) {
                    $dateStr .= ' إلى ' . \Carbon\Carbon::parse($hospital->end_date)->format('Y-m-d');
                }

                return ($personName ?: 'فرد غير محدد') . ' لديه سجل مستشفى بالفعل في الفترة (' . ArabicHelper::toArabicNumerals($dateStr) . ')';
            })
            ->values()
            ->all();
    }

    private function transformHospital(Hospital $hospital, string $today): array
    {
        $startDate = \Carbon\Carbon::parse($hospital->start_date)->format('Y-m-d');
        $endDate = $hospital->end_date ? \Carbon\Carbon::parse($hospital->end_date)->format('Y-m-d') : null;
        
        $isActive = ($startDate <= $today) && (!$endDate || $endDate >= $today);

        return [
            'id' => $hospital->id,
            'personnel_id' => $hospital->personnel_id,
            'department_id' => $hospital->department_id,
            'sub_department_id' => $hospital->personnel?->sub_department_id,
            'personnel_name' => $hospital->personnel?->name ?? 'غير محدد',
            'rank' => $hospital->personnel?->rank?->title ?? 'غير محدد',
            'police_number' => $hospital->personnel?->police_number,
            'department_name' => $hospital->department?->name ?? 'غير محدد',
            'sub_department_name' => $hospital->personnel?->subDepartment?->name ?? null,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'diagnosis' => $hospital->diagnosis,
            'is_active' => $isActive,
            'created_at' => $hospital->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}

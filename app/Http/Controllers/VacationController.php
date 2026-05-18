<?php

namespace App\Http\Controllers;

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\Personnel;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Services\NotificationService;
use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Events\LedgerEntryDeleted;
use App\Traits\HasReminders;

class VacationController extends Controller
{
    use HasReminders;
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }
    public function index(Request $request)
    {
        $data = $this->getVacationData($request);
        
        return Inertia::render('dashboard/vacations/index', [
            'counts' => $data['counts'],
            'activeEntries' => $data['activeEntries'],
            'fromDate' => $data['fromDate'],
            'toDate' => $data['toDate'],
            'ledgerNames' => $data['ledgerNames']
        ]);
    }

    public function data(Request $request)
    {
        return response()->json($this->getVacationData($request));
    }

    private function getVacationData(Request $request)
    {
        $today = now()->format('Y-m-d');
        $fromDateRange = $request->input('from_date');
        $toDateRange = $request->input('to_date');
        
        $isInitialVisit = !$request->has('from_date') && !$request->has('to_date');
        
        $filterFrom = $fromDateRange;
        $filterTo = $toDateRange;

        if ($isInitialVisit && !$request->has('all') && !$request->has('person_id')) {
            $filterFrom = $today;
            $filterTo = $today;
        }

        $vacationConfigs = [
            'annual' => [
                'id' => 'annual-leave-ledger',
                'from' => 'fromDate',
                'to' => 'toDate',
                'label' => 'أجازات دورية'
            ],
            'sick' => [
                'id' => 'sick-leave-ledger',
                'from' => 'fromDate',
                'to' => 'toDate',
                'label' => 'أجازات مرضية'
            ],
            'emergency' => [
                'id' => 'emergency-leave-ledger',
                'from' => 'fromDate',
                'to' => 'toDate',
                'label' => 'أجازات طارئة'
            ],
            'special' => [
                'id' => 'special-leave-ledger',
                'from' => 'durationFrom',
                'to' => 'durationTo',
                'label' => 'أجازات خاصة'
            ],
            'omrah' => [
                'id' => 'hajj-umrah-ledger',
                'from' => 'departureDate',
                'to' => 'returnDate',
                'label' => 'أجازات عمرة',
                'typeFilter' => 'omrah',
            ],
        ];

        $counts = [];
        $activeEntries = [];

        foreach ($vacationConfigs as $key => $config) {
            $ledgerId = $config['id'];
            $ledger = LedgerDefinition::find($ledgerId);
            
            if (!$ledger) {
                $counts[$key] = 0;
                continue;
            }

            $fromDateFieldId = DB::table('ledger_fields')->where('ledger_id', $ledgerId)->where('key', $config['from'])->value('id');
            $toDateFieldId = DB::table('ledger_fields')->where('ledger_id', $ledgerId)->where('key', $config['to'])->value('id');

            if (!$fromDateFieldId || !$toDateFieldId) {
                $counts[$key] = 0;
                continue;
            }

            $defaultDept = \App\Models\Department::where('default', true)->first();
            $defaultDeptId = $defaultDept ? $defaultDept->id : null;

            $query = LedgerEntry::where('ledger_id', $ledgerId)->where('is_archived', false);

            // Filters
            $query->whereHas('person', function($q) use ($defaultDeptId, $request, $today) {
                if ($request->filled('department_id')) {
                    $q->where('department_id', $request->input('department_id'));
                } elseif ($defaultDeptId) {
                    $q->where('department_id', $defaultDeptId);
                }

                if ($request->filled('sub_department_id')) {
                    $subDeptIds = \App\Models\SubDepartment::getRecursiveIds((int) $request->input('sub_department_id'));
                    $q->whereIn('sub_department_id', $subDeptIds);
                }

                if ($request->filled('rank_id')) {
                    $q->where('rank_id', $request->input('rank_id'));
                }

                if ($request->filled('governorate_id')) {
                    $q->where('governorate_id', $request->input('governorate_id'));
                }

                if ($request->filled('personnel_id')) {
                    $q->where('id', $request->input('personnel_id'));
                } elseif ($request->filled('person_id')) {
                    $q->where('id', $request->input('person_id'));
                }

                $q->doesntHaveExternalTransfers();

                // Status precedence filter: REMOVED to allow overlapping statuses (Missions + Vacations together)
                /*
                if (!$request->filled('person_id') && !$request->filled('personnel_id')) {
                    $higherPrioritySql = \App\Helpers\PersonnelHelper::getHigherPriorityStatusSql($today);
                    $q->whereRaw("NOT ({$higherPrioritySql})");
                }
                */
            });

            if ($filterFrom || $filterTo) {
                if ($filterFrom) {
                    $query->whereHas('values', function($q) use ($toDateFieldId, $filterFrom) {
                        $q->where('field_id', $toDateFieldId)
                          ->where(function($sq) use ($filterFrom) {
                              $sq->whereDate('value_date', '>=', $filterFrom)
                                 ->orWhereNull('value_date');
                          });
                    });
                }
                if ($filterTo) {
                    $query->whereHas('values', function($q) use ($fromDateFieldId, $filterTo) {
                        $q->where('field_id', $fromDateFieldId)->whereDate('value_date', '<=', $filterTo);
                    });
                }
            }

            // Apply type filter for omrah entries
            if (!empty($config['typeFilter'])) {
                $typeFieldId = DB::table('ledger_fields')->where('ledger_id', $ledgerId)->where('key', 'type')->value('id');
                if ($typeFieldId) {
                    $query->whereHas('values', function($q) use ($typeFieldId, $config) {
                        $q->where('field_id', $typeFieldId)
                          ->where('value_string', $config['typeFilter']);
                    });
                }
            }

            $entries = $query->with(['person.rank', 'person.subDepartment', 'values.field', 'reminder' => function($q) {
                $q->where('user_id', auth()->id());
            }])->get();

            $counts[$key] = $entries->count();

            foreach ($entries as $entry) {
                $mappedValues = $entry->values->filter(fn($val) => $val->field)->mapWithKeys(function($val) {
                    $value = match($val->field->type) {
                        'date' => $val->value_date ? $val->value_date->format('Y-m-d') : null,
                        'number' => $val->value_number,
                        'boolean' => $val->value_boolean,
                        'textarea' => $val->value_string,
                        default => $val->value_string,
                    };
                    return [$val->field->key => $value];
                });

                $fromDate = $mappedValues[$config['from']] ?? null;
                $toDate = $mappedValues[$config['to']] ?? null;
                $duration = 0;

                if ($fromDate && $toDate) {
                    $duration = Carbon::parse($fromDate)->diffInDays(Carbon::parse($toDate)) + 1;
                }

                $activeEntries[] = [
                    'id' => $entry->id,
                    'person_id' => $entry->person_id,
                    'name' => $entry->person ? $entry->person->name : ($mappedValues['fullName'] ?? 'غير معروف'),
                    'rank' => $entry->person && $entry->person->rank ? $entry->person->rank->title : ($mappedValues['rank'] ?? ''),
                    'sub_department' => $entry->person && $entry->person->subDepartment ? $entry->person->subDepartment->name : '',
                    'type' => $config['label'],
                    'type_key' => $key,
                    'fromDate' => $fromDate,
                    'toDate' => $toDate,
                    'duration' => $duration,
                    'notes' => $mappedValues['notes'] ?? '',
                    'reminder' => $entry->reminder,
                ];
            }
        }

        usort($activeEntries, function($a, $b) {
            return $b['id'] <=> $a['id'];
        });

        return [
            'counts' => $counts,
            'activeEntries' => $activeEntries,
            'fromDate' => $fromDateRange,
            'toDate' => $toDateRange,
            'ledgerNames' => [
                'annual' => $vacationConfigs['annual']['label'],
                'sick' => $vacationConfigs['sick']['label'],
                'emergency' => $vacationConfigs['emergency']['label'],
                'special' => $vacationConfigs['special']['label'],
                'omrah' => $vacationConfigs['omrah']['label'],
            ]
        ];
    }

    public function store(Request $request)
    {
        $request->validate([
            'personId' => 'required|exists:personnel,id',
            'type' => 'required|in:annual,sick,emergency,special,omrah',
            'fromDate' => 'nullable|date',
            'toDate' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $type = $request->input('type');
        $configs = [
            'annual' => ['id' => 'annual-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'sick' => ['id' => 'sick-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'emergency' => ['id' => 'emergency-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
            'special' => ['id' => 'special-leave-ledger', 'from' => 'durationFrom', 'to' => 'durationTo'],
            'omrah' => ['id' => 'hajj-umrah-ledger', 'from' => 'departureDate', 'to' => 'returnDate'],
        ];

        $config = $configs[$type];
        $ledgerId = $config['id'];
        $newFrom = $request->input('fromDate');
        $newTo = $request->input('toDate');
        $personId = $request->input('personId');

        // Validate personnel work status (must be "في العمل" on the requested start date)
        $statusError = \App\Helpers\PersonnelHelper::validateWorkStatus($personId, $newFrom, $ledgerId);
        if ($statusError) return $statusError;

        // Check for overlapping vacations in ALL vacation ledgers - ONLY if both dates are provided
        if ($newFrom && $newTo) {
            foreach ($configs as $vKey => $vConfig) {
                $vLedgerId = $vConfig['id'];
                $fromKey = $vConfig['from'];
                $toKey = $vConfig['to'];

                // Get field IDs for this ledger
                $fIdFrom = DB::table('ledger_fields')->where('ledger_id', $vLedgerId)->where('key', $fromKey)->value('id');
                $fIdTo = DB::table('ledger_fields')->where('ledger_id', $vLedgerId)->where('key', $toKey)->value('id');

                if (!$fIdFrom || !$fIdTo) continue;

                // Find entries for this person in this ledger where dates overlap
                $overlap = LedgerEntry::where('ledger_id', $vLedgerId)
                    ->where('person_id', $personId)
                    ->whereHas('values', function ($q) use ($fIdFrom, $newTo) {
                        $q->where('field_id', $fIdFrom)->whereDate('value_date', '<=', $newTo);
                    })
                    ->whereHas('values', function ($q) use ($fIdTo, $newFrom) {
                        $q->where('field_id', $fIdTo)->whereDate('value_date', '>=', $newFrom);
                    })
                    ->exists();

                if ($overlap) {
                    $vLabel = match ($vKey) {
                        'annual' => 'دورية',
                        'sick' => 'مرضية',
                        'emergency' => 'طارئة',
                        'special' => 'خاصة',
                        'omrah' => 'عمرة',
                        'hajj' => 'حج وعمرة',
                        default => 'أخرى'
                    };
                    return response()->json([
                        'success' => false,
                        'message' => "عفواً، الفرد لديه أجازة ($vLabel) سارية بالفعل خلال هذه الفترة !"
                    ], 422);
                }
            }
        }

        try {
            DB::beginTransaction();

            $person = Personnel::with('rank')->findOrFail($request->input('personId'));

            // Find last serial number
            $lastSerialNumber = DB::table('ledger_entries')->where('ledger_id', $ledgerId)->max('serial_number');
            $serialNumber = ($lastSerialNumber ?? 0) + 1;

            // Create Entry
            $entry = LedgerEntry::create([
                'ledger_id' => $ledgerId,
                'person_id' => $person->id,
                'serial_number' => $serialNumber,
            ]);

            // Get Field IDs
            $entityKey = ($type === 'special') ? 'workplace' : 'workUnit';
            $fields = DB::table('ledger_fields')
                ->where('ledger_id', $ledgerId)
                ->whereIn('key', [$config['from'], $config['to'], 'notes', 'fullName', 'rank', 'policeNumber', $entityKey])
                ->get()
                ->keyBy('key');

            // Values to insert
            $values = [
                ['key' => $config['from'], 'value' => $request->input('fromDate'), 'type' => 'date'],
                ['key' => $config['to'], 'value' => $request->input('toDate'), 'type' => 'date'],
                ['key' => 'notes', 'value' => $request->input('notes'), 'type' => 'string'],
                ['key' => 'fullName', 'value' => $person->name, 'type' => 'string'],
                ['key' => 'rank', 'value' => $person->rank ? $person->rank->title : '', 'type' => 'string'],
                ['key' => 'policeNumber', 'value' => $person->police_number, 'type' => 'string'],
                ['key' => $entityKey, 'value' => $person->subDepartment ? $person->subDepartment->name : '', 'type' => 'string'],
            ];

            foreach ($values as $val) {
                if (isset($fields[$val['key']])) {
                    $field = $fields[$val['key']];
                    $data = [
                        'entry_id' => $entry->id,
                        'field_id' => $field->id,
                    ];

                    if ($val['type'] === 'date') {
                        $data['value_date'] = $val['value'];
                    } else {
                        $data['value_string'] = $val['value'];
                    }

                    LedgerEntryValue::create($data);
                }
            }

            DB::commit();

            // Trigger notification
            $typeLabels = [
                'annual' => 'دورية',
                'sick' => 'مرضية',
                'emergency' => 'طارئة',
                'special' => 'خاصة',
                'omrah' => 'عمرة',
            ];

            // Create reminder if requested
            $this->createReminderFromRequest($request, $entry, $person->id, "عرض عودة من أجازة: {$person->name}", "تذكير بخصوص العودة من أجازة {$typeLabels[$type]} للفرد {$person->name}");

            $ledger = LedgerDefinition::find($ledgerId);
            event(new LedgerEntryCreated($entry, $ledger, auth()->user()));

            return response()->json(['success' => true, 'message' => 'تم إضافة الأجازة بنجاح']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'حدث خطأ: ' . $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'personId' => 'required|exists:personnel,id',
            'type' => 'required|in:annual,sick,emergency,special,omrah',
            'fromDate' => 'nullable|date',
            'toDate' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        try {
            DB::beginTransaction();

            $entry = LedgerEntry::with('values.field')->findOrFail($id);
            $type = $request->input('type');
            $personId = $request->input('personId');
            $newFrom = $request->input('fromDate');
            $newTo = $request->input('toDate');

            $configs = [
                'annual' => ['id' => 'annual-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
                'sick' => ['id' => 'sick-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
                'emergency' => ['id' => 'emergency-leave-ledger', 'from' => 'fromDate', 'to' => 'toDate'],
                'special' => ['id' => 'special-leave-ledger', 'from' => 'durationFrom', 'to' => 'durationTo'],
                'omrah' => ['id' => 'hajj-umrah-ledger', 'from' => 'departureDate', 'to' => 'returnDate'],
            ];

            $targetConfig = $configs[$type];
            $targetLedgerId = $targetConfig['id'];

            // Check for overlaps (excluding current entry) - ONLY if both dates are provided
            if ($newFrom && $newTo) {
                foreach ($configs as $vKey => $vConfig) {
                    $vLedgerId = $vConfig['id'];
                    $fIdFrom = DB::table('ledger_fields')->where('ledger_id', $vLedgerId)->where('key', $vConfig['from'])->value('id');
                    $fIdTo = DB::table('ledger_fields')->where('ledger_id', $vLedgerId)->where('key', $vConfig['to'])->value('id');

                    if (!$fIdFrom || !$fIdTo) continue;

                    $overlap = LedgerEntry::where('ledger_id', $vLedgerId)
                        ->where('person_id', $personId)
                        ->where('id', '!=', $id)
                        ->whereHas('values', function ($q) use ($fIdFrom, $newTo) {
                            $q->where('field_id', $fIdFrom)->whereDate('value_date', '<=', $newTo);
                        })
                        ->whereHas('values', function ($q) use ($fIdTo, $newFrom) {
                            $q->where('field_id', $fIdTo)->whereDate('value_date', '>=', $newFrom);
                        })
                        ->exists();

                    if ($overlap) {
                        $vLabel = match ($vKey) {
                            'annual' => 'دورية',
                            'sick' => 'مرضية',
                            'emergency' => 'طارئة',
                            'special' => 'خاصة',
                            'omrah' => 'عمرة',
                            'hajj' => 'حج وعمرة',
                            default => 'أخرى'
                        };
                        return response()->json([
                            'success' => false,
                            'message' => "عفواً، الفرد لديه أجازة ($vLabel) سارية بالفعل خلال هذه الفترة !"
                        ], 422);
                    }
                }
            }

            // Update LedgerEntry if type changed
            if ($entry->ledger_id !== $targetLedgerId) {
                $entry->ledger_id = $targetLedgerId;
                // Generate new serial number for target ledger if it's a move
                $lastSerial = DB::table('ledger_entries')->where('ledger_id', $targetLedgerId)->max('serial_number');
                $entry->serial_number = ($lastSerial ?? 0) + 1;
            }

            // Update Person if changed
            if ($entry->person_id != $personId) {
                $entry->person_id = $personId;
            }

            $entry->save();

            // Prepare values (Redundant fields for ledger display)
            $person = Personnel::with('rank')->findOrFail($personId);
            $fields = DB::table('ledger_fields')
                ->where('ledger_id', $targetLedgerId)
                ->get()
                ->keyBy('key');

            // Delete existing values to re-create them for the target ledger (safest approach for type changes)
            $entry->values()->delete();

            $entityKey = ($type === 'special') ? 'workplace' : 'workUnit';
            $valuesToInsert = [
                ['key' => $targetConfig['from'], 'value' => $newFrom, 'type' => 'date'],
                ['key' => $targetConfig['to'], 'value' => $newTo, 'type' => 'date'],
                ['key' => 'notes', 'value' => $request->input('notes'), 'type' => 'string'],
                ['key' => 'fullName', 'value' => $person->name, 'type' => 'string'],
                ['key' => 'rank', 'value' => $person->rank ? $person->rank->title : '', 'type' => 'string'],
                ['key' => 'policeNumber', 'value' => $person->police_number, 'type' => 'string'],
                ['key' => $entityKey, 'value' => $person->subDepartment ? $person->subDepartment->name : '', 'type' => 'string'],
            ];

            foreach ($valuesToInsert as $val) {
                if (isset($fields[$val['key']])) {
                    $field = $fields[$val['key']];
                    $valData = [
                        'entry_id' => $entry->id,
                        'field_id' => $field->id,
                    ];
                    if ($val['type'] === 'date') {
                        $valData['value_date'] = $val['value'];
                    } else {
                        $valData['value_string'] = $val['value'];
                    }
                    LedgerEntryValue::create($valData);
                }
            }

            DB::commit();

            // Create reminder if requested
            $typeLabels = [
                'annual' => 'دورية',
                'sick' => 'مرضية',
                'emergency' => 'طارئة',
                'special' => 'خاصة',
                'omrah' => 'عمرة',
            ];
            $this->createReminderFromRequest($request, $entry, $person->id, "عرض عودة من أجازة: {$person->name}", "تذكير بخصوص العودة من أجازة {$typeLabels[$type]} للفرد {$person->name}");

            $ledger = LedgerDefinition::find($targetLedgerId);
            event(new LedgerEntryUpdated($entry, $ledger, auth()->user()));

            return response()->json(['success' => true, 'message' => 'تم تعديل الأجازة بنجاح']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'حدث خطأ: ' . $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $entry = LedgerEntry::findOrFail($id);
            $ledger = LedgerDefinition::find($entry->ledger_id);
            $entry->delete(); // Cascade deletes values via FK

            event(new LedgerEntryDeleted($entry, $ledger, auth()->user()));

            return response()->json(['success' => true, 'message' => 'تم حذف الأجازة بنجاح']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'حدث خطأ: ' . $e->getMessage()], 500);
        }
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $ids = collect($validated['ids'])->map(fn ($id) => (int) $id)->unique()->values();
        $vacationLedgerIds = [
            'annual-leave-ledger',
            'sick-leave-ledger',
            'emergency-leave-ledger',
            'special-leave-ledger',
            'hajj-umrah-ledger',
        ];

        $entries = LedgerEntry::whereIn('ledger_id', $vacationLedgerIds)
            ->whereIn('id', $ids)
            ->get();

        if ($entries->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض الأجازات المحددة غير موجودة أو لا تتبع دفاتر الأجازات',
            ], 404);
        }

        DB::transaction(function () use ($entries) {
            foreach ($entries as $entry) {
                /** @var \App\Models\LedgerEntry $entry */
                $ledger = LedgerDefinition::find($entry->ledger_id);
                $entry->delete();
                event(new LedgerEntryDeleted($entry, $ledger, auth()->user()));
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الأجازات المحددة بنجاح',
            'deleted_count' => $entries->count(),
        ]);
    }
}

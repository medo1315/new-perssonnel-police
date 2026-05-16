<?php

namespace App\Http\Controllers;

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerField;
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

class SecretMonitoringController extends Controller
{
    use HasReminders;
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }
    public function index()
    {
        $ledgerId = 'secret-observation-ledger';
        $ledger = LedgerDefinition::with('fields')->find($ledgerId);

        if (!$ledger) {
            abort(404, 'الدفتر غير موجود');
        }

        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $entryQuery = LedgerEntry::where('ledger_id', $ledgerId);

        if ($defaultDeptId) {
            $entryQuery->whereHas('person', function($q) use ($defaultDeptId) {
                $q->where('department_id', $defaultDeptId);
            });
        }

        $entries = $entryQuery->with(['person.rank', 'person.department', 'person.subDepartment', 'values.field'])
            ->orderBy('id', 'desc')
            ->get()
            ->groupBy('person_id')
            ->map(function ($personEntries) {
                // Get the latest entry
                $entry = $personEntries->first();
                
                // Get reminder if exists for this latest entry
                $reminder = \App\Models\Reminder::where('related_model_type', get_class($entry))
                    ->where('related_model_id', $entry->id)
                    ->first();
          
                $mappedValues = $entry->values->mapWithKeys(function ($val) {
                    $value = match ($val->field->type) {
                        'date' => $val->value_date ? $val->value_date->format('Y-m-d') : null,
                        'number' => $val->value_number,
                        'boolean' => $val->value_boolean,
                        default => $val->value_string,
                    };
                    return [$val->field->key => $value];
                });

                // Map all entries for history
                $history = $personEntries->map(function ($item) {
                     $vals = $item->values->mapWithKeys(function ($val) {
                        $v = match ($val->field->type) {
                            'date' => $val->value_date ? $val->value_date->format('Y-m-d') : null,
                            'number' => $val->value_number,
                            'boolean' => $val->value_boolean,
                            default => $val->value_string,
                        };
                        return [$val->field->key => $v];
                    });
                    return [
                        'id' => $item->id,
                        'decision_number' => $vals['decisionNumber'] ?? '',
                        'decision_date' => $vals['decisionDate'] ?? '',
                        'desertion_date' => $vals['desertionDate'] ?? null,
                        'reasons' => $vals['observationReasons'] ?? '',
                        'notes' => $vals['notes'] ?? '',
                        'created_at' => $item->created_at->format('Y-m-d H:i'),
                    ];
                });

                return [
                    'id' => $entry->id,
                    'person_id' => $entry->person_id,
                    'name' => $entry->person ? $entry->person->name : ($mappedValues['fullName'] ?? 'غير معروف'),
                    'rank' => $entry->person && $entry->person->rank ? $entry->person->rank->title : ($mappedValues['rank'] ?? ''),
                    'police_number' => $entry->person ? $entry->person->police_number : ($mappedValues['policeNumber'] ?? ''),
                    'reasons' => $mappedValues['observationReasons'] ?? '',
                    'decision_number' => $mappedValues['decisionNumber'] ?? '',
                    'decision_date' => $mappedValues['decisionDate'] ?? '',
                    'desertion_date' => $mappedValues['desertionDate'] ?? '',
                    'notes' => $mappedValues['notes'] ?? '',
                    'work_unit' => ($entry->person && $entry->person->subDepartment) 
                        ? $entry->person->subDepartment->name 
                        : (($entry->person && $entry->person->department) 
                            ? $entry->person->department->name 
                            : ($mappedValues['workUnit'] ?? '')),
                    'hireDate' => $mappedValues['hireDate'] ?? ($entry->person ? $entry->person->hire_date : null),
                    'entries_count' => $personEntries->count(),
                    'history' => $history,
                    'reminder' => $reminder ? [
                        'id' => $reminder->id,
                        'remind_at' => $reminder->remind_at->format('Y-m-d H:i'),
                        'frequency' => $reminder->frequency,
                        'is_active' => $reminder->is_active,
                    ] : null,
                ];
            })->values();

        // Current count
        $count = $entries->count();

        return Inertia::render('dashboard/secret-monitoring/index', [
            'entries' => $entries,
            'ledgerName' => $ledger->name,
            'totalCount' => $count,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'personId' => 'required|exists:personnel,id',
            'reasons' => 'nullable|string',
            'decisionNumber' => 'nullable|string',
            'decisionDate' => 'nullable|date',
            'desertionDate' => 'nullable|date',
            'notes' => 'nullable|string',
            'enableReminder' => 'nullable|boolean',
            'remindAt' => 'nullable|required_if:enableReminder,true',
            'frequency' => 'nullable|string|in:once,daily,weekly,monthly,yearly',
        ]);

        $ledgerId = 'secret-observation-ledger';

        try {
            DB::beginTransaction();

            $ledger = LedgerDefinition::findOrFail($ledgerId);
            $person = Personnel::with(['rank', 'department'])->findOrFail($request->personId);

            // Validate personnel work status (must be "في العمل" on the requested start date)
            $statusError = \App\Helpers\PersonnelHelper::validateWorkStatus($person->id, $request->decisionDate);
            if ($statusError) return $statusError;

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
            $fields = DB::table('ledger_fields')
                ->where('ledger_id', $ledgerId)
                ->get()
                ->keyBy('key');

            // Values to insert
            $values = [
                ['key' => 'fullName', 'value' => $person->name, 'type' => 'string'],
                ['key' => 'rank', 'value' => $person->rank ? $person->rank->title : '', 'type' => 'string'],
                ['key' => 'policeNumber', 'value' => $person->police_number, 'type' => 'string'],
                ['key' => 'workUnit', 'value' => $person->subDepartment ? $person->subDepartment->name : ($person->department ? $person->department->name : ''), 'type' => 'string'],
                ['key' => 'hireDate', 'value' => $person->hire_date, 'type' => 'date'],
                ['key' => 'observationReasons', 'value' => $request->reasons, 'type' => 'string'],
                ['key' => 'decisionNumber', 'value' => $request->decisionNumber, 'type' => 'string'],
                ['key' => 'decisionDate', 'value' => $request->decisionDate, 'type' => 'date'],
                ['key' => 'desertionDate', 'value' => $request->desertionDate, 'type' => 'date'],
                ['key' => 'notes', 'value' => $request->notes, 'type' => 'string'],
                ['key' => 'serialNumber', 'value' => $serialNumber, 'type' => 'number'],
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
                    } elseif ($val['type'] === 'number') {
                        $data['value_number'] = $val['value'];
                    } else {
                        $data['value_string'] = $val['value'];
                    }

                    LedgerEntryValue::create($data);
                }
            }

            // Create Reminder if requested
            if ($request->enableReminder && $request->remindAt) {
                \App\Models\Reminder::create([
                    'user_id' => auth()->id(),
                    'person_id' => $person->id,
                    'title' => 'متابعة ملاحظة سرية: ' . $person->name,
                    'description' => "متابعة للملاحظة السرية رقم قرار ({$request->decisionNumber}) بتاريخ ({$request->decisionDate}). الأسباب: " . ($request->reasons ?? 'بدون أسباب'),
                    'remind_at' => Carbon::parse($request->remindAt),
                    'frequency' => $request->frequency ?? 'once',
                    'related_model_type' => get_class($entry),
                    'related_model_id' => $entry->id,
                ]);
            }

            DB::commit();

            // Trigger notification via standard event
            event(new LedgerEntryCreated($entry, $ledger, auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم إضافة الفرد للملاحظة السرية بنجاح',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء الإضافة: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'reasons' => 'nullable|string',
            'decisionNumber' => 'nullable|string',
            'decisionDate' => 'nullable|date',
            'desertionDate' => 'nullable|date',
            'notes' => 'nullable|string',
            'enableReminder' => 'nullable|boolean',
            'remindAt' => 'nullable|required_if:enableReminder,true',
            'frequency' => 'nullable|string|in:once,daily,weekly,monthly,yearly',
        ]);

        $ledgerId = 'secret-observation-ledger';

        try {
            DB::beginTransaction();

            $ledger = LedgerDefinition::findOrFail($ledgerId);
            $entry = LedgerEntry::where('ledger_id', $ledgerId)->findOrFail($id);

            // Get Field IDs
            $fields = DB::table('ledger_fields')
                ->where('ledger_id', $ledgerId)
                ->get()
                ->keyBy('key');

            $values = [
                ['key' => 'observationReasons', 'value' => $request->reasons, 'type' => 'string'],
                ['key' => 'decisionNumber', 'value' => $request->decisionNumber, 'type' => 'string'],
                ['key' => 'decisionDate', 'value' => $request->decisionDate, 'type' => 'date'],
                ['key' => 'desertionDate', 'value' => $request->desertionDate, 'type' => 'date'],
                ['key' => 'notes', 'value' => $request->notes, 'type' => 'string'],
            ];

            foreach ($values as $val) {
                if (isset($fields[$val['key']])) {
                    $field = $fields[$val['key']];
                    
                    $data = [];
                    if ($val['type'] === 'date') {
                        $data['value_date'] = $val['value'];
                        $data['value_string'] = null;
                        $data['value_number'] = null;
                    } elseif ($val['type'] === 'number') {
                        $data['value_number'] = $val['value'];
                        $data['value_string'] = null;
                        $data['value_date'] = null;
                    } else {
                        $data['value_string'] = $val['value'];
                        $data['value_number'] = null;
                        $data['value_date'] = null;
                    }

                    LedgerEntryValue::updateOrCreate(
                        ['entry_id' => $entry->id, 'field_id' => $field->id],
                        $data
                    );
                }
            }

            // Handle Reminder in Update
            if ($request->enableReminder && $request->remindAt) {
                \App\Models\Reminder::updateOrCreate(
                    [
                        'related_model_type' => get_class($entry),
                        'related_model_id' => $entry->id,
                    ],
                    [
                        'user_id' => auth()->id(),
                        'person_id' => $entry->person_id,
                        'title' => 'متابعة ملاحظة سرية: ' . ($entry->person ? $entry->person->name : 'مجهول'),
                        'description' => "متابعة للملاحظة السرية رقم قرار ({$request->decisionNumber}) بتاريخ ({$request->decisionDate}). الأسباب: " . ($request->reasons ?? 'بدون أسباب'),
                        'remind_at' => Carbon::parse($request->remindAt),
                        'frequency' => $request->frequency ?? 'once',
                    ]
                );
            } else {
                // If reminder is disabled, delete existing reminder for this entry
                \App\Models\Reminder::where('related_model_type', get_class($entry))
                    ->where('related_model_id', $entry->id)
                    ->delete();
            }

            DB::commit();

            // Trigger notification via standard event
            event(new LedgerEntryUpdated($entry, $ledger, auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث بيانات الملاحظة السرية بنجاح',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء التحديث: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            DB::beginTransaction();
            
            $ledgerId = 'secret-observation-ledger';
            $entry = LedgerEntry::where('ledger_id', $ledgerId)->findOrFail($id);
            
            // Delete associated values
            LedgerEntryValue::where('entry_id', $entry->id)->delete();
            
            // Delete associated reminders
            \App\Models\Reminder::where('related_model_type', get_class($entry))
                ->where('related_model_id', $entry->id)
                ->delete();
            
            // Delete the entry
            $entry->delete();

            DB::commit();

            // Trigger notification via standard event
            event(new LedgerEntryDeleted($entry, LedgerDefinition::find($ledgerId), auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم حذف الفرد من الملاحظة السرية بنجاح',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء الحذف: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $ids = collect($validated['ids'])->map(fn ($id) => (int) $id)->unique()->values();
        $ledgerId = 'secret-observation-ledger';
        $entries = LedgerEntry::where('ledger_id', $ledgerId)
            ->whereIn('id', $ids)
            ->get();

        if ($entries->count() !== $ids->count()) {
            return response()->json([
                'success' => false,
                'message' => 'بعض سجلات الملاحظة السرية المحددة غير موجودة',
            ], 404);
        }

        DB::transaction(function () use ($entries, $ledgerId) {
            foreach ($entries as $entry) {
                /** @var \App\Models\LedgerEntry $entry */
                LedgerEntryValue::where('entry_id', $entry->id)->delete();
                \App\Models\Reminder::where('related_model_type', get_class($entry))
                    ->where('related_model_id', $entry->id)
                    ->delete();
                $entry->delete();
                event(new LedgerEntryDeleted($entry, LedgerDefinition::find($ledgerId), auth()->user()));
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'تم حذف سجلات الملاحظة السرية المحددة بنجاح',
            'deleted_count' => $entries->count(),
        ]);
    }
}

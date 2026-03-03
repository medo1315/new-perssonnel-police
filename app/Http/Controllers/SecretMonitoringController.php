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

        $entries = LedgerEntry::where('ledger_id', $ledgerId)
            ->with(['person.rank', 'values.field'])
            ->orderBy('id', 'desc')
            ->get()

            ->map(function ($entry) {
          
                $mappedValues = $entry->values->mapWithKeys(function ($val) {
                    $value = match ($val->field->type) {
                        'date' => $val->value_date ? $val->value_date->format('Y-m-d') : null,
                        'number' => $val->value_number,
                        'boolean' => $val->value_boolean,
                        default => $val->value_string,
                    };
                    return [$val->field->key => $value];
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
                    'desertion_number' => $mappedValues['desertionNumber'] ?? '',
                    'desertion_date' => $mappedValues['desertionDate'] ?? '',
                    'notes' => $mappedValues['notes'] ?? '',
                    'hireDate' => $mappedValues['hireDate'] ?? ($entry->person ? $entry->person->hire_date : null),
                ];
            });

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
            'desertionNumber' => 'nullable|string',
            'desertionDate' => 'nullable|date',
            'notes' => 'nullable|string',
            'enableReminder' => 'nullable|boolean',
            'remindAt' => 'nullable|required_if:enableReminder,true',
            'frequency' => 'nullable|string|in:once,daily,weekly,monthly,yearly',
        ]);

        $ledgerId = 'secret-observation-ledger';

        try {
            DB::beginTransaction();

            $person = Personnel::with(['rank', 'department'])->findOrFail($request->personId);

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
                ['key' => 'workUnit', 'value' => $person->department ? $person->department->name : '', 'type' => 'string'],
                ['key' => 'hireDate', 'value' => $person->hire_date, 'type' => 'date'],
                ['key' => 'observationReasons', 'value' => $request->reasons, 'type' => 'string'],
                ['key' => 'decisionNumber', 'value' => $request->decisionNumber, 'type' => 'string'],
                ['key' => 'decisionDate', 'value' => $request->decisionDate, 'type' => 'date'],
                ['key' => 'desertionNumber', 'value' => $request->desertionNumber, 'type' => 'string'],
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

            // Trigger notification
            $this->notificationService->notifySecretMonitoringAdded($entry->load('person'));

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
}

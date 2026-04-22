<?php

namespace App\Listeners;

use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Models\LedgerEntry;
use App\Models\LedgerDefinition;
use App\Models\LedgerEntryValue;
use Illuminate\Support\Facades\Log;

class MedicalDecisionWeaponsBanSyncListener
{
    /**
     * Handle ledger entry created event
     */
    public function handleCreated(LedgerEntryCreated $event)
    {
        $this->syncWeaponsBan($event->entry, $event->ledger);
    }

    /**
     * Handle ledger entry updated event
     */
    public function handleUpdated(LedgerEntryUpdated $event)
    {
        $this->syncWeaponsBan($event->entry, $event->ledger);
    }

    /**
     * Sync weapons ban status based on medical decision.
     *
     * When "إضافة لقائمة الممنوعين من حمل السلاح" is checked (true)
     *   → ADD the person to weapons-ban-medical-ledger (if not already there).
     *
     * When unchecked (false / null)
     *   → Remove their auto-created entry from weapons-ban-medical-ledger.
     */
    protected function syncWeaponsBan($entry, $ledger)
    {
        // Only process medical-decisions-ledger
        if ($ledger->id !== 'medical-decisions-ledger') {
            return;
        }

        if (!$entry->person_id) {
            return;
        }

        // Load the field definition for the weapon ban checkbox
        $banField = $ledger->fields->firstWhere('key', 'removeFromWeaponsBan');
        if (!$banField) {
            return;
        }

        // Get the checkbox value from this entry
        $banValue = $entry->values
            ->where('field_id', $banField->id)
            ->first();

        $shouldAdd = $banValue && $banValue->value_boolean === true;

        if ($shouldAdd) {
            $existingBanEntry = LedgerEntry::where('ledger_id', 'weapons-ban-medical-ledger')
                ->where('person_id', $entry->person_id)
                ->first();

            // Load the weapons-ban-medical-ledger definition with its fields
            $banLedger = LedgerDefinition::with('fields')->find('weapons-ban-medical-ledger');
            if (!$banLedger) {
                Log::error("weapons-ban-medical-ledger not found.");
                return;
            }

            // Helper to get the stored value from the medical decision entry by field key
            $getVal = function (string $key) use ($entry, $ledger) {
                $field = $ledger->fields->firstWhere('key', $key);
                if (!$field) return null;
                $val = $entry->values->where('field_id', $field->id)->first();
                if (!$val) return null;

                return match ($field->type) {
                    'date', 'datetime' => $val->value_date,
                    'number', 'currency' => $val->value_number,
                    'boolean' => $val->value_boolean,
                    default => $val->value_string,
                };
            };

            // Create the new ban entry if it does not already exist
            $targetEntry = $existingBanEntry ?: LedgerEntry::create([
                'ledger_id' => 'weapons-ban-medical-ledger',
                'person_id' => $entry->person_id,
            ]);

            // Map fields from the medical entry → weapons ban ledger
            $fieldMap = [
                'fullName'     => $getVal('fullName'),
                'rank'         => $getVal('rank'),
                'policeNumber' => $getVal('policeNumber'),
                'unit'         => $getVal('workUnit'),
                'workUnit'     => $getVal('workUnit'),
                'banReason'    => $getVal('banReason') ?: ('قرار طبي - ' . ($getVal('medicalCommitteeDecision66') ?? '')),
                'banDate'      => now()->toDateString(),
                'duration'     => $getVal('duration'),
                'liftDate'     => $getVal('liftDate'),
            ];

            foreach ($banLedger->fields as $banLedgerField) {
                $value = $fieldMap[$banLedgerField->key] ?? null;
                if ($value === null) continue;

                $valueData = [
                    'entry_id' => $targetEntry->id,
                    'field_id' => $banLedgerField->id,
                ];

                if ($banLedgerField->type === 'date' || $banLedgerField->type === 'datetime') {
                    $valueData['value_date'] = $value;
                } elseif ($banLedgerField->type === 'number' || $banLedgerField->type === 'currency') {
                    $valueData['value_number'] = $value;
                } elseif ($banLedgerField->type === 'boolean') {
                    $valueData['value_boolean'] = $value;
                } else {
                    $valueData['value_string'] = $value;
                }

                LedgerEntryValue::updateOrCreate(
                    [
                        'entry_id' => $targetEntry->id,
                        'field_id' => $banLedgerField->id,
                    ],
                    $valueData
                );
            }

            Log::info("Synced person {$entry->person_id} to weapons-ban-medical-ledger via medical decision.");

        } else {
            // If unchecked, remove the auto-linked ban entry for this person
            LedgerEntry::where('ledger_id', 'weapons-ban-medical-ledger')
                ->where('person_id', $entry->person_id)
                ->delete();

            Log::info("Removed person {$entry->person_id} from weapons-ban-medical-ledger (checkbox unchecked).");
        }
    }

    /**
     * Register the listeners for the subscriber.
     */
    public function subscribe($events)
    {
        $events->listen(
            LedgerEntryCreated::class,
            [MedicalDecisionWeaponsBanSyncListener::class, 'handleCreated']
        );

        $events->listen(
            LedgerEntryUpdated::class,
            [MedicalDecisionWeaponsBanSyncListener::class, 'handleUpdated']
        );
    }
}

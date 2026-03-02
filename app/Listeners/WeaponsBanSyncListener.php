<?php

namespace App\Listeners;

use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use Illuminate\Support\Facades\Log;

class WeaponsBanSyncListener
{
    /**
     * Handle the event.
     */
    public function handle($event): void
    {
        $entry = $event->entry;
        $ledger = $event->ledger;

        // 1. Only handle medical-decisions-ledger
        if ($ledger->id !== 'medical-decisions-ledger') {
            return;
        }

        try {
            // 2. Get the weaponsBan field value
            $weaponsBanField = $ledger->fields->where('key', 'weaponsBan')->first();
            if (!$weaponsBanField) {
                Log::warning("WeaponsBanSyncListener: weaponsBan field not found in medical-decisions-ledger");
                return;
            }

            $weaponsBanValue = $entry->values->where('field_id', $weaponsBanField->id)->first();
            $isBanned = $weaponsBanValue && $weaponsBanValue->value_boolean;

            if ($isBanned) {
                $this->ensureWeaponsBanEntry($entry);
            } else {
                // If unchecked, we might want to remove it or just leave it.
                // For now, let's just ensure it's there if checked.
            }
        } catch (\Exception $e) {
            Log::error("WeaponsBanSyncListener Error: " . $e->getMessage());
        }
    }

    private function ensureWeaponsBanEntry(LedgerEntry $medicalEntry)
    {
        // Load person with relationships
        $person = $medicalEntry->person;
        if (!$person) {
            return;
        }

        // Ensure relationships are loaded
        $person->load(['rank', 'department', 'subDepartment']);

        $targetLedgerId = 'weapons-ban-medical-ledger';
        
        // Check if an entry already exists for this person in the target ledger
        $existingEntry = LedgerEntry::where('ledger_id', $targetLedgerId)
            ->where('person_id', $person->id)
            ->first();

        if ($existingEntry) {
            // Already exists, maybe update it? Or just leave it.
            return;
        }

        // Create new entry in weapons-ban-medical-ledger
        $targetLedger = LedgerDefinition::with('fields')->find($targetLedgerId);
        if (!$targetLedger) {
            Log::error("WeaponsBanSyncListener: Target ledger {$targetLedgerId} not found");
            return;
        }

        $lastSerial = LedgerEntry::where('ledger_id', $targetLedgerId)->max('serial_number') ?? 0;
        
        $newEntry = LedgerEntry::create([
            'ledger_id' => $targetLedgerId,
            'person_id' => $person->id,
            'serial_number' => $lastSerial + 1,
        ]);

        // Map fields - correctly access relationship properties
        $unitName = '';
        if ($person->subDepartment) {
            $unitName = $person->subDepartment->name;
        } elseif ($person->department) {
            $unitName = $person->department->name;
        } elseif ($person->assigned_work) {
            $unitName = $person->assigned_work;
        }

        $fieldMappings = [
            'fullName'     => $person->name ?? '',
            'rank'         => $person->rank?->title ?? '',
            'policeNumber' => (string)($person->police_number ?? ''),
            'unit'         => $unitName,
            'banReason'    => 'تم المنع بناءً على قرار طبي مسجل في دفتر القرارات الطبية',
            'banDate'      => now()->format('Y-m-d'),
        ];

        foreach ($targetLedger->fields as $field) {
            if (isset($fieldMappings[$field->key])) {
                $value = $fieldMappings[$field->key];
                
                $entryValue = [
                    'entry_id' => $newEntry->id,
                    'field_id' => $field->id,
                ];

                switch ($field->type) {
                    case 'number':
                        $entryValue['value_number'] = $value ? (float)$value : null;
                        break;
                    case 'date':
                        $entryValue['value_date'] = $value ?: null;
                        break;
                    case 'boolean':
                        $entryValue['value_boolean'] = (bool)$value;
                        break;
                    default:
                        $entryValue['value_string'] = (string)$value;
                }

                LedgerEntryValue::create($entryValue);
            }
        }

        Log::info("WeaponsBanSyncListener: Created weapons ban entry for person ID {$person->id} with name: {$person->name}");
    }
}

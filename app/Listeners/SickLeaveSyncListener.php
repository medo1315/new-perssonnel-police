<?php

namespace App\Listeners;

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use Illuminate\Support\Facades\Log;

class SickLeaveSyncListener
{
    /**
     * Handle the event.
     */
    public function handle($event): void
    {
        $entry = $event->entry;
        $ledger = $event->ledger; 

        if (!$ledger) {
            $ledger = LedgerDefinition::find($entry->ledger_id);
        }

        // Only handle disease-reporting-ledger
        if ($ledger && $ledger->id === 'disease-reporting-ledger') {
            $this->syncToSickLeave($entry, $ledger);
        }
    }

    private function syncToSickLeave(LedgerEntry $reportingEntry, LedgerDefinition $reportingLedger)
    {
        $person = $reportingEntry->person;
        if (!$person) {
            return;
        }

        // 1. Get values from the Sick Reporting entry
        // 'diseaseReportingDate' corresponds to 'fromDate' in Sick Leave
        $reportingDate = $this->getFieldValue($reportingEntry, $reportingLedger, 'diseaseReportingDate');
        // 'returnToWorkDate' corresponds to 'toDate' in Sick Leave
        $returnDate = $this->getFieldValue($reportingEntry, $reportingLedger, 'returnToWorkDate');

        // Reporting Date is mandatory for mapping
        if (!$reportingDate) {
            return;
        }

        $targetLedgerId = 'sick-leave-ledger';
        $targetLedger = LedgerDefinition::with('fields')->find($targetLedgerId);
        
        if (!$targetLedger) {
            Log::error("SickLeaveSyncListener: Target ledger {$targetLedgerId} not found");
            return;
        }

        // 2. Find existing entry in Sick Leave for this person and start date
        $fromDateField = $targetLedger->fields->where('key', 'fromDate')->first();
        if (!$fromDateField) {
            Log::error("SickLeaveSyncListener: Field 'fromDate' not found in {$targetLedgerId}");
            return;
        }

        // We search for an entry in 'sick-leave-ledger' for this person
        // where the 'fromDate' matches the 'diseaseReportingDate'.
        $existingEntry = LedgerEntry::where('ledger_id', $targetLedgerId)
            ->where('person_id', $person->id)
            ->whereHas('values', function ($query) use ($fromDateField, $reportingDate) {
                // value_date should match
                $query->where('field_id', $fromDateField->id)
                      ->where('value_date', $reportingDate);
            })
            ->first();

        if ($existingEntry) {
            // Update the existing entry (mainly return date)
            $this->updateEntryValues($existingEntry, $targetLedger, $person, $reportingDate, $returnDate);
            Log::info("SickLeaveSyncListener: Updated sick leave for {$person->name}");
        } else {
            // Create a new entry
            $lastSerial = LedgerEntry::where('ledger_id', $targetLedgerId)->max('serial_number') ?? 0;
            
            $newEntry = LedgerEntry::create([
                'ledger_id' => $targetLedgerId,
                'person_id' => $person->id,
                'serial_number' => $lastSerial + 1,
            ]);

            $this->updateEntryValues($newEntry, $targetLedger, $person, $reportingDate, $returnDate);
            Log::info("SickLeaveSyncListener: Created sick leave for {$person->name}");
        }
    }

    private function getFieldValue(LedgerEntry $entry, LedgerDefinition $ledger, string $key)
    {
        if (!$ledger->relationLoaded('fields')) {
            $ledger->load('fields');
        }

        $field = $ledger->fields->where('key', $key)->first();
        if (!$field) {
            return null;
        }
        // Load values if not loaded (though they should be)
        if (!$entry->relationLoaded('values')) {
            $entry->load('values');
        }

        $value = $entry->values->where('field_id', $field->id)->first();
        if (!$value) {
            return null;
        }
        
        // Return date if present, otherwise number, otherwise string
        return $value->value_date ?? $value->value_number ?? $value->value_string;
    }

    private function updateEntryValues(LedgerEntry $entry, LedgerDefinition $ledger, $person, $fromDate, $toDate)
    {
        // Define values to save
        // Map: Key => Value
        $data = [
            'fullName' => $person->name,
            'rank'     => $person->rank?->title ?? ($person->rank?->name ?? ''),
            'fromDate' => $fromDate,
            'toDate'   => $toDate,
        ];

        foreach ($ledger->fields as $field) {
            // If the field is one we want to sync
            if (array_key_exists($field->key, $data)) {
                $val = $data[$field->key];
                
                // Determine value type
                $valueData = [
                    'entry_id' => $entry->id,
                    'field_id' => $field->id,
                    'value_string' => null,
                    'value_number' => null,
                    'value_date'   => null,
                ];

                if ($field->type === 'date') {
                    $valueData['value_date'] = $val;
                } elseif ($field->type === 'number') {
                    $valueData['value_number'] = $val;
                } else {
                    $valueData['value_string'] = $val;
                }

                LedgerEntryValue::updateOrCreate(
                    [
                        'entry_id' => $entry->id,
                        'field_id' => $field->id
                    ],
                    $valueData
                );
            }
        }
    }
}

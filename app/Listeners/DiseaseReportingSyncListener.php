<?php

namespace App\Listeners;

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use Illuminate\Support\Facades\Log;

class DiseaseReportingSyncListener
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

        // Only handle sick-leave-ledger
        if ($ledger && $ledger->id === 'sick-leave-ledger') {
            $this->syncToDiseaseReporting($entry, $ledger);
        }
    }

    private function syncToDiseaseReporting(LedgerEntry $sickLeaveEntry, LedgerDefinition $sickLeaveLedger)
    {
        $person = $sickLeaveEntry->person;
        if (!$person) {
            return;
        }

        // 1. Get values from the Sick Leave entry
        $fromDate = $this->getFieldValue($sickLeaveEntry, $sickLeaveLedger, 'fromDate');
        $toDate = $this->getFieldValue($sickLeaveEntry, $sickLeaveLedger, 'toDate');

        // fromDate is mandatory for mapping
        if (!$fromDate) {
            return;
        }

        $targetLedgerId = 'disease-reporting-ledger';
        $targetLedger = LedgerDefinition::with('fields')->find($targetLedgerId);

        if (!$targetLedger) {
            Log::error("DiseaseReportingSyncListener: Target ledger {$targetLedgerId} not found");
            return;
        }

        // 2. Find existing entry in Disease Reporting for this person and reporting date
        $reportingDateField = $targetLedger->fields->where('key', 'diseaseReportingDate')->first();
        if (!$reportingDateField) {
            Log::error("DiseaseReportingSyncListener: Field 'diseaseReportingDate' not found in {$targetLedgerId}");
            return;
        }

        $existingEntry = LedgerEntry::where('ledger_id', $targetLedgerId)
            ->where('person_id', $person->id)
            ->whereHas('values', function ($query) use ($reportingDateField, $fromDate) {
                $query->where('field_id', $reportingDateField->id)
                      ->where('value_date', $fromDate);
            })
            ->first();

        if ($existingEntry) {
            $this->updateEntryValues($existingEntry, $targetLedger, $person, $fromDate, $toDate);
            Log::info("DiseaseReportingSyncListener: Updated disease reporting for {$person->name}");
        } else {
            $lastSerial = LedgerEntry::where('ledger_id', $targetLedgerId)->max('serial_number') ?? 0;

            $newEntry = LedgerEntry::create([
                'ledger_id' => $targetLedgerId,
                'person_id' => $person->id,
                'serial_number' => $lastSerial + 1,
            ]);

            $this->updateEntryValues($newEntry, $targetLedger, $person, $fromDate, $toDate);
            Log::info("DiseaseReportingSyncListener: Created disease reporting for {$person->name}");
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

        if (!$entry->relationLoaded('values')) {
            $entry->load('values');
        }

        $value = $entry->values->where('field_id', $field->id)->first();
        if (!$value) {
            return null;
        }

        return $value->value_date ?? $value->value_number ?? $value->value_string;
    }

    private function updateEntryValues(LedgerEntry $entry, LedgerDefinition $ledger, $person, $fromDate, $toDate)
    {
        $data = [
            'fullName' => $person->name,
            'rank'     => $person->rank?->title ?? ($person->rank?->name ?? ''),
            'workUnit' => $person->subDepartment?->name ?? ($person->department?->name ?? ''),
            'policeNumber' => (string)($person->police_number ?? ''),
            'diseaseReportingDate' => $fromDate,
            'returnToWorkDate'     => $toDate,
        ];

        foreach ($ledger->fields as $field) {
            if (array_key_exists($field->key, $data)) {
                $val = $data[$field->key];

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

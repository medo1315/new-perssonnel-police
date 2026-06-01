<?php

namespace App\Listeners;

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use Illuminate\Support\Facades\Log;

class WorkInjuriesSyncListener
{
    /**
     * Handle the event.
     * Triggered when a work-injuries-ledger entry is created/updated.
     * Syncs to disease-reporting-ledger and sick-leave-ledger.
     */
    public function handle($event): void
    {
        $entry = $event->entry;
        $ledger = $event->ledger;

        if (!$ledger) {
            $ledger = LedgerDefinition::find($entry->ledger_id);
        }

        if (!$ledger) {
            return;
        }

        // Only handle work-injuries-ledger
        if ($ledger->id !== 'work-injuries-ledger') {
            return;
        }

        $this->syncToDiseaseReporting($entry, $ledger);
        $this->syncToSickLeave($entry, $ledger);
    }

    /**
     * Handle delete event.
     * When a work-injuries-ledger entry is deleted, remove synced entries.
     */
    public function handleDeleted($event): void
    {
        $entry = $event->entry;
        $ledger = $event->ledger;

        if (!$ledger) {
            $ledger = LedgerDefinition::find($entry->ledger_id);
        }

        if (!$ledger || $ledger->id !== 'work-injuries-ledger') {
            return;
        }

        if (!$ledger->relationLoaded('fields')) {
            $ledger->load('fields');
        }

        $injuryDate = $this->getFieldValue($entry, $ledger, 'injuryDate');
        $person = $entry->person;

        if (!$person || !$injuryDate) {
            return;
        }

        // Delete from disease-reporting-ledger
        $this->deleteSyncedEntry('disease-reporting-ledger', 'diseaseReportingDate', $person->id, $injuryDate);

        // Delete from sick-leave-ledger
        $this->deleteSyncedEntry('sick-leave-ledger', 'fromDate', $person->id, $injuryDate);
    }

    /**
     * Delete a synced entry from a target ledger.
     */
    private function deleteSyncedEntry(string $targetLedgerId, string $dateFieldKey, $personId, $dateValue)
    {
        $targetLedger = LedgerDefinition::with('fields')->find($targetLedgerId);
        if (!$targetLedger) {
            return;
        }

        $dateField = $targetLedger->fields->where('key', $dateFieldKey)->first();
        if (!$dateField) {
            return;
        }

        $entry = LedgerEntry::where('ledger_id', $targetLedgerId)
            ->where('person_id', $personId)
            ->whereHas('values', function ($query) use ($dateField, $dateValue) {
                $query->where('field_id', $dateField->id)
                      ->where('value_date', $dateValue);
            })
            ->first();

        if ($entry) {
            $entry->values()->delete();
            $entry->delete();
            Log::info("WorkInjuriesSyncListener: Deleted entry from {$targetLedgerId} for person_id={$personId}");
        }
    }

    /**
     * Sync to disease-reporting-ledger
     */
    private function syncToDiseaseReporting(LedgerEntry $sourceEntry, LedgerDefinition $sourceLedger)
    {
        $person = $sourceEntry->person;
        if (!$person) {
            return;
        }

        $injuryDate = $this->getFieldValue($sourceEntry, $sourceLedger, 'injuryDate');
        $returnDate = $this->getFieldValue($sourceEntry, $sourceLedger, 'returnDate');

        if (!$injuryDate) {
            return;
        }

        $targetLedgerId = 'disease-reporting-ledger';
        $targetLedger = LedgerDefinition::with('fields')->find($targetLedgerId);

        if (!$targetLedger) {
            Log::error("WorkInjuriesSyncListener: Target ledger {$targetLedgerId} not found");
            return;
        }

        // Find existing entry by person and diseaseReportingDate
        $dateField = $targetLedger->fields->where('key', 'diseaseReportingDate')->first();
        if (!$dateField) {
            Log::error("WorkInjuriesSyncListener: Field 'diseaseReportingDate' not found in {$targetLedgerId}");
            return;
        }

        $existingEntry = LedgerEntry::where('ledger_id', $targetLedgerId)
            ->where('person_id', $person->id)
            ->whereHas('values', function ($query) use ($dateField, $injuryDate) {
                $query->where('field_id', $dateField->id)
                      ->where('value_date', $injuryDate);
            })
            ->first();

        // Map: work-injuries fields → disease-reporting fields
        $data = [
            'fullName'              => $person->name,
            'rank'                  => $person->rank?->title ?? ($person->rank?->name ?? ''),
            'workUnit'              => $person->subDepartment?->name ?? ($person->department?->name ?? ''),
            'policeNumber'          => (string)($person->police_number ?? ''),
            'diseaseReportingDate'  => $injuryDate,
            'returnToWorkDate'      => $returnDate,
        ];

        if ($existingEntry) {
            $this->updateEntryValues($existingEntry, $targetLedger, $data);
            Log::info("WorkInjuriesSyncListener: Updated disease-reporting for {$person->name}");
        } else {
            $lastSerial = LedgerEntry::where('ledger_id', $targetLedgerId)->max('serial_number') ?? 0;

            $newEntry = LedgerEntry::create([
                'ledger_id' => $targetLedgerId,
                'person_id' => $person->id,
                'serial_number' => $lastSerial + 1,
            ]);

            $this->updateEntryValues($newEntry, $targetLedger, $data);
            Log::info("WorkInjuriesSyncListener: Created disease-reporting for {$person->name}");
        }
    }

    /**
     * Sync to sick-leave-ledger
     */
    private function syncToSickLeave(LedgerEntry $sourceEntry, LedgerDefinition $sourceLedger)
    {
        $person = $sourceEntry->person;
        if (!$person) {
            return;
        }

        $injuryDate = $this->getFieldValue($sourceEntry, $sourceLedger, 'injuryDate');
        $returnDate = $this->getFieldValue($sourceEntry, $sourceLedger, 'returnDate');

        if (!$injuryDate) {
            return;
        }

        $targetLedgerId = 'sick-leave-ledger';
        $targetLedger = LedgerDefinition::with('fields')->find($targetLedgerId);

        if (!$targetLedger) {
            Log::error("WorkInjuriesSyncListener: Target ledger {$targetLedgerId} not found");
            return;
        }

        // Find existing entry by person and fromDate
        $dateField = $targetLedger->fields->where('key', 'fromDate')->first();
        if (!$dateField) {
            Log::error("WorkInjuriesSyncListener: Field 'fromDate' not found in {$targetLedgerId}");
            return;
        }

        $existingEntry = LedgerEntry::where('ledger_id', $targetLedgerId)
            ->where('person_id', $person->id)
            ->whereHas('values', function ($query) use ($dateField, $injuryDate) {
                $query->where('field_id', $dateField->id)
                      ->where('value_date', $injuryDate);
            })
            ->first();

        // Map: work-injuries fields → sick-leave fields
        $data = [
            'fullName' => $person->name,
            'rank'     => $person->rank?->title ?? ($person->rank?->name ?? ''),
            'workUnit' => $person->subDepartment?->name ?? ($person->department?->name ?? ''),
            'fromDate' => $injuryDate,
            'toDate'   => $returnDate,
        ];

        if ($existingEntry) {
            $this->updateEntryValues($existingEntry, $targetLedger, $data);
            Log::info("WorkInjuriesSyncListener: Updated sick-leave for {$person->name}");
        } else {
            $lastSerial = LedgerEntry::where('ledger_id', $targetLedgerId)->max('serial_number') ?? 0;

            $newEntry = LedgerEntry::create([
                'ledger_id' => $targetLedgerId,
                'person_id' => $person->id,
                'serial_number' => $lastSerial + 1,
            ]);

            $this->updateEntryValues($newEntry, $targetLedger, $data);
            Log::info("WorkInjuriesSyncListener: Created sick-leave for {$person->name}");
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

    private function updateEntryValues(LedgerEntry $entry, LedgerDefinition $ledger, array $data)
    {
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

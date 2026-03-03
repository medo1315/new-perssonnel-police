<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Spatie\Activitylog\Models\Activity;
use Illuminate\Support\Facades\DB;

class RestoreLedgerValues extends Command
{
    protected $signature = 'ledger:restore-values';
    protected $description = 'Restore ledger entry values from activity logs after re-seeding';

    public function handle()
    {
        $entries = LedgerEntry::all();
        $this->info("Found " . $entries->count() . " entries. Starting restoration...");
        
        $bar = $this->output->createProgressBar($entries->count());

        foreach ($entries as $entry) {
            // Find the 'created' log for this entry which contains full attributes
            $activity = Activity::where('subject_type', LedgerEntry::class)
                ->where('subject_id', $entry->id)
                ->where('event', 'created')
                ->latest()
                ->first();

            // If no created log, try to find any log to salvage something? 
            // Better to stick to 'created' as it has the 'attributes' map we manually created.
            if (!$activity) {
                 // Try searching by properties->attributes availability
                 $activity = Activity::where('subject_type', LedgerEntry::class)
                    ->where('subject_id', $entry->id)
                    ->get()
                    ->first(function($a) {
                        return !empty($a->properties['attributes']);
                    });
            }

            if (!$activity) {
                // $this->warn("No suitable activity found for entry {$entry->id}");
                $bar->advance();
                continue;
            }

            $properties = $activity->properties;
            $attributes = $properties['attributes'] ?? $properties['old'] ?? [];

            if (empty($attributes)) {
                $bar->advance();
                continue;
            }

            // Get current ledger definition
            $ledger = LedgerDefinition::with('fields')->find($entry->ledger_id);
            if (!$ledger) {
                // $this->error("Ledger not found for entry {$entry->id}");
                $bar->advance();
                continue;
            }

            // Map keys in attributes to current fields
            foreach ($attributes as $key => $value) {
                // Skip standard columns
                if (in_array($key, ['id', 'ledger_id', 'person_id', 'serial_number', 'team_id', 'created_at', 'updated_at', 'deleted_at'])) {
                    continue;
                }

                if ($value === null || $value === '') continue;

                // Match Label or Key
                // The log used ($field->label ?? $field->key)
                $field = $ledger->fields->first(function ($f) use ($key) {
                    return $f->label === $key || $f->key === $key;
                });

                if (!$field) {
                    continue;
                }

                // Prepare value for DB
                $dbValue = [
                    'entry_id' => $entry->id,
                    'field_id' => $field->id,
                    'value_string' => null,
                    'value_number' => null,
                    'value_date' => null,
                    'value_boolean' => null,
                    'value_json' => null,
                ];

                // Determine type and parse value
                $type = $field->type;
                
                if ($type === 'date') {
                    // Value in log is 'Y-m-d' string
                    $dbValue['value_date'] = $value; 
                } elseif ($type === 'number') {
                    if (is_numeric($value)) {
                         $dbValue['value_number'] = $value;
                    } else {
                         $dbValue['value_string'] = $value; 
                    }
                } elseif ($type === 'boolean') {
                    $dbValue['value_boolean'] = ($value === 'نعم' || $value === true || $value === 1 || $value === '1');
                } elseif ($type === 'multi-select' || $type === 'personnel-multi-select') {
                    // Value in log is JSON string
                     if (is_string($value) && ($json = json_decode($value, true))) {
                         $dbValue['value_json'] = $json;
                     } elseif (is_array($value)) {
                         $dbValue['value_json'] = $value;
                     } else {
                         $dbValue['value_string'] = $value;
                     }
                } else {
                    $dbValue['value_string'] = $value;
                }

                LedgerEntryValue::updateOrCreate(
                    ['entry_id' => $entry->id, 'field_id' => $field->id],
                    $dbValue
                );
            }
            $bar->advance();
        }

        $bar->finish();
        $this->info("\nRestoration complete.");
    }
}

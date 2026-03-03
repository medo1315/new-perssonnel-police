<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use App\Models\LedgerEntryValue;
use Illuminate\Database\Seeder;

class RemoveWorkTypeFieldSeeder extends Seeder
{
    /**
     * Remove the legacy work-type/place fields from training ledgers.
     * Also deletes any stored values for those fields and re-sorts 'workUnit'.
     */
    public function run(): void
    {
        $configs = [
            [
                'ledger_id' => 'periodic-training-completion-ledger',
                'field_key' => 'workType',
            ],
            [
                'ledger_id' => 'general-periodic-training-category-two-ledger',
                'field_key' => 'workPlace',
            ],
            [
                'ledger_id' => 'general-periodic-training-category-three-ledger',
                'field_key' => 'workPlace',
            ],
            [
                'ledger_id' => 'specialized-training-courses-ledger',
                'field_key' => 'workPlaceBeforeJoining',
            ],
        ];

        foreach ($configs as $config) {
            $ledgerId = $config['ledger_id'];
            $oldFieldKey = $config['field_key'];

            $this->command->warn("Processing ledger: {$ledgerId}");

            $field = LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $oldFieldKey)
                ->first();

            if (!$field) {
                $this->command->info("⚠ Field '{$oldFieldKey}' not found in '{$ledgerId}' - skipping removal.");
            } else {
                // Delete all stored values for this field
                $deletedValues = LedgerEntryValue::where('field_id', $field->id)->delete();
                $this->command->info("✓ Deleted {$deletedValues} entry value(s) for field '{$oldFieldKey}'.");

                // Delete the field itself
                $field->delete();
                $this->command->info("✓ Removed '{$oldFieldKey}' field from '{$ledgerId}'.");
            }

            // Re-sort workUnit field to position 3
            $workUnitField = LedgerField::where('ledger_id', $ledgerId)
                ->where('key', 'workUnit')
                ->first();

            if ($workUnitField) {
                $workUnitField->sort_order = 3;
                $workUnitField->save();
                $this->command->info("✓ Set 'workUnit' sort_order to 3 for '{$ledgerId}'.");
            } else {
                $this->command->warn("⚠ Field 'workUnit' not found in '{$ledgerId}' - skipping re-sort.");
            }
            
            $this->command->newLine();
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class ConsolidateTrainingLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'promotion-training-groups-ledger';
        $ledger = LedgerDefinition::find($ledgerId);

        if (!$ledger) {
            $this->command->error("Ledger '{$ledgerId}' not found.");
            return;
        }

        // Add 'location' field if it doesn't exist
        $locationField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'location')->first();
        if (!$locationField) {
            LedgerField::create([
                'ledger_id' => $ledgerId,
                'key' => 'location',
                'label' => 'مكانها',
                'type' => 'text',
                'sort_order' => 8.5, // Between endDate(8) and result(9)
                'required' => false
            ]);
        }

        // Ensure result field exists
        $resultField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'result')->first();
        if (!$resultField) {
            LedgerField::create([
                'ledger_id' => $ledgerId,
                'key' => 'result',
                'label' => 'النتيجة',
                'type' => 'text',
                'sort_order' => 9,
                'required' => false
            ]);
        }
        
        // Add 'notes' field if it doesn't exist
        $notesField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'notes')->first();
        if (!$notesField) {
            LedgerField::create([
                'ledger_id' => $ledgerId,
                'key' => 'notes',
                'label' => 'ملاحظات',
                'type' => 'textarea',
                'sort_order' => 10,
                'required' => false
            ]);
        }

        $this->command->info("Consolidated training ledger '{$ledgerId}' fields updated.");
    }
}

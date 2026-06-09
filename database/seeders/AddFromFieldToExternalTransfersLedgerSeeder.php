<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddFromFieldToExternalTransfersLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Adds a 'fromUnit' (من) field to the external transfers ledger after 'toUnit'.
     */
    public function run(): void
    {
        $ledgerId = 'external-departments-transfers-ledger';

        $ledger = LedgerDefinition::find($ledgerId);
        if (!$ledger) {
            $this->command->warn("Ledger '{$ledgerId}' not found. Skipping.");
            return;
        }

        // Check if fromUnit already exists
        $existing = LedgerField::where('ledger_id', $ledgerId)->where('key', 'fromUnit')->first();
        if ($existing) {
            $this->command->info("'fromUnit' field already exists. Ensuring correct sort order.");
        }

        // Find toUnit field
        $toUnitField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'toUnit')->first();
        $targetSortOrder = 7; // Default fallback sort order

        if ($toUnitField) {
            $targetSortOrder = $toUnitField->sort_order + 1;
        }

        // Shift subsequent fields
        $fieldsToShift = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', '!=', 'fromUnit')
            ->where('sort_order', '>=', $targetSortOrder)
            ->orderBy('sort_order', 'desc')
            ->get();

        foreach ($fieldsToShift as $field) {
            $field->update(['sort_order' => $field->sort_order + 1]);
        }

        // Create or update fromUnit field
        LedgerField::updateOrCreate(
            [
                'ledger_id' => $ledgerId,
                'key'       => 'fromUnit',
            ],
            [
                'label'      => 'من',
                'type'       => 'text',
                'required'   => false,
                'sort_order' => $targetSortOrder,
            ]
        );

        $this->command->info("Added 'fromUnit' field to '{$ledgerId}' after 'toUnit'.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddReturnDateToTransfersLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Adds a 'returnDate' (تاريخ العودة) field to the external transfers ledger.
     */
    public function run(): void
    {
        $ledgerId = 'external-departments-transfers-ledger';

        $ledger = LedgerDefinition::find($ledgerId);
        if (!$ledger) {
            $this->command->warn("Ledger '{$ledgerId}' not found. Skipping.");
            return;
        }

        $maxSortOrder = LedgerField::where('ledger_id', $ledgerId)->max('sort_order') ?? 0;

        LedgerField::updateOrCreate(
            [
                'ledger_id' => $ledgerId,
                'key'       => 'returnDate',
            ],
            [
                'label'      => 'تاريخ العودة',
                'type'       => 'date',
                'required'   => false,
                'sort_order' => $maxSortOrder + 1,
            ]
        );

        $this->command->info("Added 'returnDate' field to '{$ledgerId}'.");
    }
}

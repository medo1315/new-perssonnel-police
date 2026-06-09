<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddReturnDateToServiceTerminationLedgersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerIds = [
            'service-termination-ledger',
            'service-termination-retirement-ledger',
            'service-termination-death-ledger',
            'service-termination-resignation-ledger',
            'service-termination-evaluation-ledger',
            'service-termination-absence-ledger',
        ];

        foreach ($ledgerIds as $ledgerId) {
            $ledger = LedgerDefinition::find($ledgerId);
            if (!$ledger) {
                $this->command->warn("Ledger '{$ledgerId}' not found. Skipping.");
                continue;
            }

            // Find the maximum sort order of existing fields to place returnDate at the end
            $maxSortOrder = LedgerField::where('ledger_id', $ledgerId)->max('sort_order') ?? 0;
            $newSortOrder = $maxSortOrder + 1;

            // Update or create the returnDate field
            LedgerField::updateOrCreate(
                [
                    'ledger_id' => $ledgerId,
                    'key' => 'returnDate',
                ],
                [
                    'label' => 'تاريخ العودة',
                    'type' => 'date',
                    'required' => false,
                    'sort_order' => $newSortOrder,
                ]
            );

            $this->command->info("Added 'returnDate' field to '{$ledgerId}' (sort order: {$newSortOrder}).");
        }
    }
}

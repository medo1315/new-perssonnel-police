<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

class AddLastDecisionFieldsToSecretMonitoringSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'secret-observation-ledger';
        $ledger = LedgerDefinition::where('id', $ledgerId)->first();

        if (!$ledger) {
            $this->command->error("Ledger $ledgerId not found.");
            return;
        }

        // Add Last Decision Date
        LedgerField::updateOrCreate(
            ['ledger_id' => $ledgerId, 'key' => 'desertionDate'],
            [
                'label' => 'تاريخ آخر قرار',
                'type' => 'date',
                'required' => false,
                'sort_order' => 11,
            ]
        );

        $this->command->info('Last decision date field added to Secret Observation Ledger.');
    }
}

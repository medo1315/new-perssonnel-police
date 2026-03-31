<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateEvaluationsLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'evaluations-ledger';

        $fields = [
            'serialNumber' => 1,
            'policeNumber' => 2,
            'fullName' => 3,
            'workUnit' => 4, // Moved next to name
            'appointmentDate' => 5,
            'birthDate' => 6,
            'decisionDate' => 7,
            'decision' => 8,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Evaluations Ledger updated: Work Unit moved next to Full Name.");
    }
}

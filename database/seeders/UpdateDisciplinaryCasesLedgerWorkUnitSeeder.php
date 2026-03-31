<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateDisciplinaryCasesLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'disciplinary-cases-register-ledger';

        // 1. Delete 'entity' field
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'entity')
            ->delete();

        // 2. Reorder fields
        $fields = [
            'serialNumber' => 1,
            'fullName' => 2,
            'workUnit' => 3, // Moved next to name
            'rank' => 4,
            'referralDecision' => 5,
            'caseNumber' => 6,
            'registrationDate' => 7,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Disciplinary Cases Ledger updated: 'Entity' field removed and 'Work Unit' moved next to Full Name.");
    }
}

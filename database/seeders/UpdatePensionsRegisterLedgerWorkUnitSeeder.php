<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdatePensionsRegisterLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'pensions-register-ledger';

        $fields = [
            'serialNumber' => 1,
            'policeNumber' => 2,
            'fullName' => 3,
            'workUnit' => 4, // Moved next to name
            'birthDate' => 5,
            'serviceTerminationDate' => 6,
            'terminationReason' => 7,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Pensions Register Ledger updated: Work Unit moved next to Full Name.");
    }
}

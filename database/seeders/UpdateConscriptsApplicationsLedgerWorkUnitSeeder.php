<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateConscriptsApplicationsLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'conscripts-police-applications-ledger';

        $fields = [
            'serialNumber' => 1,
            'fullName' => 2,
            'workUnit' => 3, // Moved next to name
            'address' => 4,
            'politicalIssued' => 5,
            'criminalIssued' => 6,
            'politicalIncoming' => 7,
            'criminalIncoming' => 8,
            'politicalUrgent' => 9,
            'criminalUrgent' => 10,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Conscripts Police Applications Ledger updated: Work Unit moved next to Full Name.");
    }
}

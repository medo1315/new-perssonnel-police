<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class DeleteComplaintsLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'complaints-ledger';

        // Delete 'workUnit' field
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'workUnit')
            ->delete();

        $this->command->info("Complaints Ledger updated: Work Unit field removed.");
    }
}

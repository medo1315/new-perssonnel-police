<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class DeleteDailyConditionsLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'daily-conditions-ledger';

        // Delete 'workUnit' field
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'workUnit')
            ->delete();

        $this->command->info("Daily Conditions Ledger updated: Work Unit field removed.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class DeleteOutgoingMailLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'outgoing-mail-ledger';

        // Delete 'workUnit' field
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'workUnit')
            ->delete();

        $this->command->info("Outgoing Mail Ledger updated: Work Unit field removed.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateReserveTransferLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'reserve-transfer-ledger';

        // 1. Delete the duplicate workUnit field (the one at the end)
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'workUnit')
            ->delete();

        // 2. Reorder fields to place 'unit' (جهة العمل) next to 'fullName'
        $fields = [
            'serialNumber' => 1,
            'fullName' => 2,
            'unit' => 3, // Moved next to name
            'rank' => 4,
            'policeNumber' => 5,
            'birthDate' => 6,
            'appointmentDate' => 7,
            'transferDecisionNumber' => 8,
            'transferDecisionDate' => 9,
            'transferDate' => 10,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Reserve Transfer Ledger updated: Duplicate field removed and Work Unit moved next to Full Name.");
    }
}

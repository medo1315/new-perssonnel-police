<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateSecretObservationLedgerLabelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'secret-observation-ledger';

        // Update the label from 'الجهة الفرعية' to 'جهة العمل'
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'workUnit')
            ->update(['label' => 'جهة العمل']);

        $this->command->info("Secret Observation Ledger updated: Sub-Department renamed to Work Unit.");
    }
}

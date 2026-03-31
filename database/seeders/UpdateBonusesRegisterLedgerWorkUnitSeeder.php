<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateBonusesRegisterLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'bonuses-register-ledger';

        $fields = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'appointmentDate' => 6,
            'lastPromotionDate' => 7,
            'bonusGrantDate' => 8,
            'bonusAmount' => 9,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Bonuses Register Ledger updated: Work Unit moved next to Full Name.");
    }
}

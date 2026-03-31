<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateDeprivedPeriodicBonusesLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'deprived-periodic-bonuses-ledger';

        // 1. Rename 'رتبة' to 'الدرجة'
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'rank')
            ->update(['label' => 'الدرجة']);

        // 2. Reorder fields
        $fields = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'hirePromotionDate' => 6,
            'bonusDueDate' => 7,
            'bonusGrantDate' => 8,
            'delayPeriod' => 9,
            'reason' => 10,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Deprived Periodic Bonuses Ledger updated: Work Unit moved and Rank renamed to Degree.");
    }
}

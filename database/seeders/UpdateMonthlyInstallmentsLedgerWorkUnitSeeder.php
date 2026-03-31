<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateMonthlyInstallmentsLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'monthly-installments-ledger';

        $fields = [
            'serialNumber' => 1,
            'rank' => 2,
            'fullName' => 3,
            'workUnit' => 4,
            'amountPounds' => 5,
            'amountPiasters' => 6,
            'loanType' => 7,
            'installmentsCount' => 8,
            'startDate' => 9,
            'endDate' => 10,
            'january' => 11,
            'february' => 12,
            'march' => 13,
            'april' => 14,
            'may' => 15,
            'june' => 16,
            'july' => 17,
            'august' => 18,
            'september' => 19,
            'october' => 20,
            'november' => 21,
            'december' => 22,
        ];

        foreach ($fields as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Monthly Installments Ledger updated: Work Unit moved next to Full Name.");
    }
}

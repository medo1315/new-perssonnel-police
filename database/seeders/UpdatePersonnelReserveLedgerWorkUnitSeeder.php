<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdatePersonnelReserveLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'personnel-referred-to-reserve-ledger';

        $newOrder = [
            'serialNumber' => 1,
            'policeNumber' => 2,
            'fullName' => 3,
            'workUnit' => 4,
            'recruitmentDate' => 5,
            'entryDate' => 6,
            'exitDate' => 7,
            'injuryAction' => 8,
            'diagnosis' => 9,
        ];

        foreach ($newOrder as $key => $order) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $order]);
        }

        $this->command->info("Personnel Referred to Reserve Ledger updated: Work Unit moved next to Full Name.");
    }
}

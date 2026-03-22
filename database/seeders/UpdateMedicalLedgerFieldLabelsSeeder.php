<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UpdateMedicalLedgerFieldLabelsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Update label
        DB::table('ledger_fields')
            ->where('ledger_id', 'medical-decisions-ledger')
            ->where('key', 'lastDecisionDate')
            ->update(['label' => 'تاريخ القرار']);

        // Update sort order
        $order = [
            'serialNumber' => 0,
            'rank' => 1,
            'policeNumber' => 2,
            'fullName' => 3,
            'workUnit' => 4,
            'commissionResult' => 5,
            'removeFromWeaponsBan' => 6,
            'appointmentDate' => 7,
            'commissionPresentationDate' => 8,
            'announcementDate' => 9,
            'lastDecisionDate' => 10,
            'decisionDuration' => 11,
            'renewalDate' => 12,
        ];

        foreach ($order as $key => $sortOrder) {
            DB::table('ledger_fields')
                ->where('ledger_id', 'medical-decisions-ledger')
                ->where('key', $key)
                ->update(['sort_order' => $sortOrder]);
        }
    }
}

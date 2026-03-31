<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UpdateAlimonyLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $this->command->info('Updating alimony-ledger structure (Adding workUnit)...');

        // Target field order based on the updated php_ledger
        $fieldOrder = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5, // newly added
            'courtName' => 6,
            'caseNumber' => 7,
            'judgmentDate' => 8,
            'monthlyAmount' => 9,
            'beneficiaries' => 10,
        ];

        // Ensure workUnit exists
        $workUnitField = DB::table('ledger_fields')
            ->where('ledger_id', 'alimony-ledger')
            ->where('key', 'workUnit')
            ->first();

        if (!$workUnitField) {
            DB::table('ledger_fields')->insert([
                'ledger_id' => 'alimony-ledger',
                'key' => 'workUnit',
                'label' => 'جهة العمل',
                'type' => 'text',
                'sort_order' => 5,
                'required' => false,
                'is_active' => true,
                'is_summary' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $this->command->info("'workUnit' field added to alimony-ledger.");
        }

        // Apply new sort orders for all fields to enforce consistency
        foreach ($fieldOrder as $key => $sort_order) {
            DB::table('ledger_fields')
                ->where('ledger_id', 'alimony-ledger')
                ->where('key', $key)
                ->update(['sort_order' => $sort_order]);
        }

        $this->command->info('Alimony ledger structure updated successfully.');
    }
}

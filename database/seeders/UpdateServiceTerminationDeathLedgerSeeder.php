<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;

class UpdateServiceTerminationDeathLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'service-termination-death-ledger';

        // 1. Rename existing 'decisionNumberAndDate' key to 'decisionNumber' in LedgerField
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'decisionNumberAndDate')
            ->update([
                'key' => 'decisionNumber',
                'label' => 'رقم القرار'
            ]);

        // 2. Ensure decisionNumber has correct label if already renamed
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'decisionNumber')
            ->update([
                'label' => 'رقم القرار',
                'type' => 'text'
            ]);

        // 3. Create new decisionDate field
        LedgerField::updateOrCreate(
            ['ledger_id' => $ledgerId, 'key' => 'decisionDate'],
            [
                'label' => 'تاريخ القرار',
                'type' => 'date',
                'required' => false,
            ]
        );

        // 4. Reorder fields to place workUnit next to fullName, and include the new fields
        $fieldOrder = [
            'serialNumber',
            'rank',
            'policeNumber',
            'fullName',
            'workUnit', // moved here
            'birthDate',
            'serviceTerminationDate',
            'decisionNumber',
            'decisionDate', // new field
            'terminationReason',
            'notes'
        ];

        foreach ($fieldOrder as $index => $key) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $index]);
        }

        $this->command->info('Death Ledger updated successfully (Work Unit moved, Decision fields split).');
    }
}

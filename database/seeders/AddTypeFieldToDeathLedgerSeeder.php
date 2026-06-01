<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;

class AddTypeFieldToDeathLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'service-termination-death-ledger';

        // 1. Create the new 'type' field
        LedgerField::updateOrCreate(
            ['ledger_id' => $ledgerId, 'key' => 'type'],
            [
                'label' => 'النوع',
                'type' => 'select',
                'options' => [
                    ['value' => 'death', 'label' => 'وفاة'],
                    ['value' => 'injury', 'label' => 'اصابة'],
                    ['value' => 'martyrdom', 'label' => 'استشهاد'],
                ],
                'required' => true,
            ]
        );

        // 2. Reorder fields to place type after serialNumber
        $fieldOrder = [
            'serialNumber',
            'rank',
            'policeNumber',
            'fullName',
            'workUnit',
            'birthDate',
            'serviceTerminationDate',
            'decisionNumber',
            'decisionDate',
            'type', // moved after decision fields
            'terminationReason',
            'notes',
        ];

        foreach ($fieldOrder as $index => $key) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $index]);
        }

        $this->command->info('Death Ledger updated: added "type" field (وفاة / اصابة / استشهاد).');
    }
}

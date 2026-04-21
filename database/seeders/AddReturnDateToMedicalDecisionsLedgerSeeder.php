<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddReturnDateToMedicalDecisionsLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'medical-decisions-ledger';

        if (!LedgerDefinition::find($ledgerId)) {
            return;
        }

        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'removeFromWeaponsBan')
            ->update(['sort_order' => 15]);

        LedgerField::updateOrCreate(
            [
                'ledger_id' => $ledgerId,
                'key' => 'returnDate',
            ],
            [
                'label' => 'تاريخ انتهاء القرار',
                'type' => 'date',
                'required' => false,
                'sort_order' => 14,
            ]
        );
    }
}

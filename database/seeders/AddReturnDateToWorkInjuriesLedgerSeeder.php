<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddReturnDateToWorkInjuriesLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'work-injuries-ledger';

        if (!LedgerDefinition::find($ledgerId)) {
            return;
        }

        LedgerField::updateOrCreate(
            [
                'ledger_id' => $ledgerId,
                'key' => 'returnDate',
            ],
            [
                'label' => 'تاريخ العودة',
                'type' => 'date',
                'required' => false,
                'sort_order' => 20,
            ]
        );
    }
}

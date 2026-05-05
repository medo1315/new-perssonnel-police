<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddDecisionFieldToMedicalLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'medical-decisions-ledger';

        if (!LedgerDefinition::find($ledgerId)) {
            return;
        }

        // Set decision sort order to 9 (next to commissionPresentationDate which is 8)
        // First shift existing fields with sort_order >= 9
        LedgerField::where('ledger_id', $ledgerId)
            ->where('sort_order', '>=', 9)
            ->where('key', '!=', 'decision')
            ->increment('sort_order');

        LedgerField::updateOrCreate(
            [
                'ledger_id' => $ledgerId,
                'key' => 'decision',
            ],
            [
                'label' => 'القرار',
                'type' => 'textarea',
                'required' => false,
                'sort_order' => 9,
            ]
        );
    }
}

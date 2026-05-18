<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddHajjUmrahTypeFieldSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'hajj-umrah-ledger';

        if (!LedgerDefinition::find($ledgerId)) {
            return;
        }

        // Shift sort_order for fields that come after 'type' (which goes after fullName)
        // fullName is at sort_order 4, so type will be at 5.
        // Fields currently at 5+ need to shift to 6+.
        $fieldsToShift = ['workUnit', 'departureDate', 'returnDate', 'travelReason', 'decisionNumber', 'decisionDate'];
        foreach ($fieldsToShift as $key) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->increment('sort_order');
        }

        // Insert the type field
        LedgerField::updateOrCreate(
            [
                'ledger_id' => $ledgerId,
                'key' => 'type',
            ],
            [
                'label' => 'النوع',
                'type' => 'select',
                'required' => false,
                'sort_order' => 5,
                'options' => [
                    ['value' => 'hajj', 'label' => 'حج'],
                    ['value' => 'omrah', 'label' => 'عمرة'],
                ],
            ]
        );
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateDisciplinaryCasesLedgerFieldsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'disciplinary-cases-register-ledger';

        $ledger = LedgerDefinition::find($ledgerId);
        if (!$ledger) {
            $this->command->warn("Ledger '{$ledgerId}' not found. Skipping.");
            return;
        }

        // 1. Rename 'referralDecision' to 'referralDecisionNumber' if it exists
        $oldField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'referralDecision')->first();
        if ($oldField) {
            $oldField->update([
                'key' => 'referralDecisionNumber',
                'label' => 'رقم قرار الإحالة',
            ]);
            $this->command->info("Renamed 'referralDecision' key to 'referralDecisionNumber'.");
        }

        // 2. Ensure all fields exist and have correct properties and sort orders
        $fieldsConfig = [
            'serialNumber' => [
                'label' => 'م',
                'type' => 'number',
                'required' => true,
                'order' => 1,
            ],
            'fullName' => [
                'label' => 'الاســــــم',
                'type' => 'text',
                'required' => false,
                'order' => 2,
            ],
            'workUnit' => [
                'label' => 'جهة العمل',
                'type' => 'text',
                'required' => false,
                'order' => 3,
            ],
            'rank' => [
                'label' => 'الدرجة',
                'type' => 'text',
                'required' => false,
                'order' => 4,
            ],
            'referralDecisionNumber' => [
                'label' => 'رقم قرار الإحالة',
                'type' => 'text',
                'required' => false,
                'order' => 5,
            ],
            'referralDecisionDate' => [
                'label' => 'تاريخ قرار الإحالة',
                'type' => 'date',
                'required' => false,
                'order' => 6,
            ],
            'caseNumber' => [
                'label' => 'رقم الدعوي التأدبية الابتدائية',
                'type' => 'text',
                'required' => false,
                'order' => 7,
            ],
            'registrationDate' => [
                'label' => 'تاريخ قيد الدعوي التأدبية الابتدائية',
                'type' => 'date',
                'required' => false,
                'order' => 8,
            ],
        ];

        foreach ($fieldsConfig as $key => $config) {
            LedgerField::updateOrCreate(
                [
                    'ledger_id' => $ledgerId,
                    'key' => $key,
                ],
                [
                    'label' => $config['label'],
                    'type' => $config['type'],
                    'required' => $config['required'],
                    'sort_order' => $config['order'],
                ]
            );
        }

        // Remove old 'entity' field just in case
        LedgerField::where('ledger_id', $ledgerId)->where('key', 'entity')->delete();

        $this->command->info("Disciplinary Cases Register Ledger fields updated successfully!");
    }
}

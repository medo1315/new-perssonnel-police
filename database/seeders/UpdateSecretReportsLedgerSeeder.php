<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

class UpdateSecretReportsLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'secret-reports-ledger';
        
        // 1. Ensure Ledger Definition exists
        $ledger = LedgerDefinition::updateOrCreate(
            ['id' => $ledgerId],
            [
                'name' => 'دفتـــــــر التقاريــــــــــر السريــــــــــــة',
                'description' => 'تسجيل ومتابعة التقارير السرية.',
                'category' => 'دفاتر التقارير السرية',
            ]
        );

        // 2. Define/Update fields
        $fields = [
            ['key' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true, 'sort_order' => 0],
            ['key' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text', 'sort_order' => 1],
            ['key' => 'rank', 'label' => 'الدرجة', 'type' => 'text', 'sort_order' => 2],
            ['key' => 'fullName', 'label' => 'اســــــــــــــــــــــــم', 'type' => 'text', 'sort_order' => 3],
            ['key' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text', 'sort_order' => 4],
            ['key' => 'year', 'label' => 'عام', 'type' => 'text', 'sort_order' => 5],
            ['key' => 'score', 'label' => 'الدرجة', 'type' => 'number', 'sort_order' => 6],
            ['key' => 'evaluation', 'label' => 'التقدير', 'type' => 'text', 'sort_order' => 7],
            ['key' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea', 'sort_order' => 8],
        ];

        foreach ($fields as $fieldData) {
            LedgerField::updateOrCreate(
                ['ledger_id' => $ledgerId, 'key' => $fieldData['key']],
                [
                    'label' => $fieldData['label'],
                    'type' => $fieldData['type'],
                    'required' => $fieldData['required'] ?? false,
                    'sort_order' => $fieldData['sort_order'],
                ]
            );
        }

        $this->command->info('Secret Reports Ledger updated successfully with Work Unit field.');
    }
}

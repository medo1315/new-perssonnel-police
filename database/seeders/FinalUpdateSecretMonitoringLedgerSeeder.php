<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Support\Facades\DB;

class FinalUpdateSecretMonitoringLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'secret-observation-ledger';
        
        // 1. Ensure Ledger Definition exists with correct name
        $ledger = LedgerDefinition::updateOrCreate(
            ['id' => $ledgerId],
            [
                'name' => 'دفتر قيد الأفراد الموضوعين تحت الملاحظة السرية',
                'description' => 'تسجيل ومتابعة الأفراد الموضوعين تحت الرقابة والمتابعة الأمنية السرية.',
                'category' => 'دفاتر شئون المنحرفين',
            ]
        );

        // 2. Define/Update fields
        $fields = [
            ['key' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true, 'sort_order' => 0],
            ['key' => 'rank', 'label' => 'الدرجة', 'type' => 'text', 'sort_order' => 1],
            ['key' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text', 'sort_order' => 2],
            ['key' => 'fullName', 'label' => 'الاسم', 'type' => 'text', 'sort_order' => 3],
            ['key' => 'workUnit', 'label' => 'الجهة الفرعية', 'type' => 'text', 'sort_order' => 4],
            ['key' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date', 'sort_order' => 5],
            ['key' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text', 'sort_order' => 6],
            ['key' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date', 'sort_order' => 7],
            ['key' => 'desertionDate', 'label' => 'تاريخ آخر قرار', 'type' => 'date', 'sort_order' => 8],
            ['key' => 'observationReasons', 'label' => 'أسباب الملاحظة', 'type' => 'textarea', 'sort_order' => 9],
            ['key' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea', 'sort_order' => 10],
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

        $this->command->info('Secret Monitoring Ledger updated successfully with Sub-department label and all fields.');
    }
}

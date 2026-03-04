<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

class UpdateSecretObservationLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $old = LedgerDefinition::where('id', 'secret-observation-ledger')->first();
        if ($old) {
            $this->command->info('Old ledger found, deleting...');
            $old->fields()->delete();
            $old->delete();
            $this->command->info('Old ledger deleted.');
        }

        // 1. تعريف الدفتر أو تحديثه إذا كان موجوداً
        $ledger = LedgerDefinition::updateOrCreate(
            ['id' => 'secret-observation-ledger'],
            [
                'name'        => 'دفتر قيد الأفراد الموضوعين تحت الملاحظة السرية',
                'description' => 'تسجيل ومتابعة الأفراد الموضوعين تحت الملاحظة السرية.',
                'category'    => 'دفاتر شئون المنحرفين',
            ]
        );

        // 2. تعريف الحقول مع فصل رقم القرار وتاريخه
        $fields = [
            ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
            ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
            ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
            ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
            ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
            ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
            // تم الفصل هنا
            ['id' => 'decisionNumber', 'label' => 'رقم قرار الوضع', 'type' => 'text'],
            ['id' => 'decisionDate', 'label' => 'تاريخ قرار الوضع', 'type' => 'date'],
            ['id' => 'desertionDate', 'label' => 'تاريخ آخر قرار', 'type' => 'date'],
            ['id' => 'observationReasons', 'label' => 'أسباب الوضع تحت الملاحظة', 'type' => 'textarea'],
        ];

        foreach ($fields as $index => $field) {
            LedgerField::updateOrCreate(
                [
                    'ledger_id' => $ledger->id,
                    'key'       => $field['id'],
                ],
                [
                    'label'      => $field['label'],
                    'type'       => $field['type'],
                    'required'   => $field['required'] ?? false,
                    'sort_order' => $index,
                ]
            );
        }

        $this->command->info('Secret Observation Ledger updated safely with separated decision number and date.');
    }
}

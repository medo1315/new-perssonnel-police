<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

class UpdateForeignMinistrySecondmentLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. تعريف الدفتر أو تحديثه إذا كان موجوداً
        $ledger = LedgerDefinition::updateOrCreate(
            ['id' => 'foreign-ministry-secondment-ledger'],
            [
                'name'        => 'دفتر ندب وزارة الخارجية',
                'description' => 'تسجيل ومتابعة ندب وزارة الخارجية ومأموريات قوات حفظ السلام.',
                'category'    => 'دفاتر الحج والعمرة والإعارة',
            ]
        );

        // 2. تعريف الحقول
        $fields = [
            ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
            ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
            ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
            ['id' => 'fullName', 'label' => 'اســــــم', 'type' => 'text'],
            ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
            ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
            ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
            ['id' => 'secondmentStartDate', 'label' => 'من', 'type' => 'date'],
            ['id' => 'secondmentEndDate', 'label' => 'إلى', 'type' => 'date'],
            ['id' => 'delegatedUnit', 'label' => 'الجهة المنتدب إليها', 'type' => 'text'],
            ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
        ];

        // 3. الحصول على الحقول الحالية ومسح التي لم تعد موجودة
        $newFieldKeys = collect($fields)->pluck('id')->toArray();
        $ledger->fields()->whereNotIn('key', $newFieldKeys)->delete();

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

        $this->command->info('Foreign Ministry Secondment Ledger updated successfully with new field and name.');
    }
}

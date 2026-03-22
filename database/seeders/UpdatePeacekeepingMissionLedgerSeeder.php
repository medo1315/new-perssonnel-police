<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

class UpdatePeacekeepingMissionLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledger = LedgerDefinition::where('id', 'peacekeeping-mission-ledger')->first();
        if (!$ledger) {
            $this->command->error('Ledger not found: peacekeeping-mission-ledger');
            return;
        }

        // الحقول بالترتيب الجديد المطلوب: الجهة بعد الاسم، وحذف جهة العمل
        $fields = [
            ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
            ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
            ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
            ['id' => 'fullName', 'label' => 'الأسم', 'type' => 'text'],
            ['id' => 'destinationEntity', 'label' => 'الجهة', 'type' => 'text'],
            ['id' => 'travelDate', 'label' => 'تاريخ السفر', 'type' => 'date'],
            ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
            ['id' => 'ministerialDecisionNumber', 'label' => 'رقم القرار الوزاري', 'type' => 'text'],
            ['id' => 'country', 'label' => 'الدولة', 'type' => 'text'],
            ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
        ];

        // مسح الحقول التي لم تعد مطلوبة (مثل جهة العمل)
        $newFieldKeys = collect($fields)->pluck('id')->toArray();
        $ledger->fields()->whereNotIn('key', $newFieldKeys)->delete();

        // تحديث أو إنشاء الحقول بالترتيب الجديد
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

        $this->command->info('Peacekeeping Mission Ledger updated: "Resolution/Destination" moved after Name, and "Work Unit" removed.');
    }
}

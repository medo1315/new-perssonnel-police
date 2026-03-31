<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;

class UpdateServiceTerminationAbsenceLedgerWorkUnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'service-termination-absence-ledger';

        // 1. نقوم بتحديث أو إنشاء حقل "جهة العمل"
        LedgerField::updateOrCreate(
            ['ledger_id' => $ledgerId, 'key' => 'workUnit'],
            [
                'label' => 'جهة العمل',
                'type' => 'text',
                'required' => false,
            ]
        );

        // 2. نرتب الحقول بحيث يكون "جهة العمل" مباشرة بعد "الاسم رباعياً"
        $fieldOrder = [
            'serialNumber',
            'rank',
            'policeNumber',
            'fullName',
            'workUnit', // تم نقل جهة العمل هنا
            'birthDate',
            'hireDate',
            'absenceDate',
            'firstWarningDate',
            'secondWarningDate',
            'thirdWarningDate',
            'memoDate',
            'ministryNotificationNumber',
            'ministryNotificationDate',
            'terminationDecisionNumber',
            'terminationDecisionDate',
            'executionDate',
            'notes' // الحقول الإضافية مثل ملاحظات إن وجدت
        ];

        foreach ($fieldOrder as $index => $key) {
            // نقوم بتحديث الـ sort_order لكل حقل لضمان الترتيب الجديد
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $index]);
        }

        $this->command->info('Service Termination Absence Ledger updated with Work Unit next to Full Name.');
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;

class UpdateLeaveBalanceLedgerLabelsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'leave-balance-ledger';
        
        // استخدام Non-Breaking Space لمنع نزول الكلمات على سطرين
        $nbsp = "\xC2\xA0"; 

        $fields = [
            'policeNumber' => 'رقم' . $nbsp . 'الشرطة',
            'birthDate' => 'تاريخ' . $nbsp . 'الميلاد',
            'appointmentDate' => 'تاريخ' . $nbsp . 'التعيين',
            'workUnit' => 'جهة' . $nbsp . 'العمل',
            'serviceEndDate' => 'تاريخ' . $nbsp . 'نهاية' . $nbsp . 'الخدمة',
            'terminationReason' => 'سبب' . $nbsp . 'الإنهاء',
            'receiptDate' => 'تاريخ' . $nbsp . 'الإستلام',
            
            // تطويل بعض الكلمات المفردة عشان الشكل يكون متناسق مع العرض
            'fullName' => 'الاســـــــــــــــــم',
            'entitled' => 'المقـــــــــرر',
            'granted' => 'الممنـــــــــوح',
            'remaining' => 'الوفـــــــــر',
            'received' => 'المستلـــــــــم',
        ];

        foreach ($fields as $key => $label) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['label' => $label]);
        }

        $this->command->info('Leave Balance Ledger labels updated successfully.');
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateSecretReportsAppealLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'secret-reports-appeal-ledger';

        // Order and key changes
        $fieldsConfig = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'previousReportGrade' => 6,
            'appealedReportGrade' => 7,
            'appealDate' => 8,
            'appealResult' => 9,
        ];

        foreach ($fieldsConfig as $key => $order) {
            $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
            
            if ($field) {
                $field->update([
                    'sort_order' => $order,
                    'type' => ($key === 'appealResult') ? 'textarea' : $field->type,
                    'label' => match($key) {
                        'fullName' => 'الاســـــــــم رباعيـــــــــا',
                        'workUnit' => 'جهة العمل',
                        default => $field->label
                    }
                ]);
            } else {
                $type = (str_contains($key, 'Date')) ? 'date' : (($key === 'serialNumber') ? 'number' : (($key === 'appealResult') ? 'textarea' : 'text'));
                
                LedgerField::create([
                    'ledger_id' => $ledgerId,
                    'key' => $key,
                    'label' => match($key) {
                        'serialNumber' => 'م',
                        'rank' => 'الدرجة',
                        'policeNumber' => 'رقم الشرطة',
                        'fullName' => 'الاســـــــــم رباعيـــــــــا',
                        'workUnit' => 'جهة العمل',
                        'previousReportGrade' => 'درجة التقرير السري السابق',
                        'appealedReportGrade' => 'درجة التقرير المتظلم منه',
                        'appealDate' => 'تاريخ التظلم',
                        'appealResult' => 'نتيجة التظلم',
                        default => $key
                    },
                    'type' => $type,
                    'sort_order' => $order,
                    'required' => ($key === 'serialNumber')
                ]);
            }
        }

        $this->command->info("Secret Reports Appeal Ledger updated: Work Unit next to Name.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateProbationPeriodLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'probation-period-ledger';

        // Order and key changes
        $fieldsConfig = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'confirmationDate' => 6,
            'firstPeriodEndDate' => 7,
            'secondPeriodEndDate' => 8,
        ];

        foreach ($fieldsConfig as $key => $order) {
            $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
            
            if ($field) {
                $field->update([
                    'sort_order' => $order,
                    'label' => match($key) {
                        'fullName' => 'الاســـــــــم رباعيـــــــــا',
                        'workUnit' => 'جهة العمل',
                        default => $field->label
                    }
                ]);
            } else {
                $type = (str_contains($key, 'Date')) ? 'date' : (($key === 'serialNumber') ? 'number' : 'text');
                
                LedgerField::create([
                    'ledger_id' => $ledgerId,
                    'key' => $key,
                    'label' => match($key) {
                        'serialNumber' => 'م',
                        'rank' => 'الدرجة',
                        'policeNumber' => 'رقم الشرطة',
                        'fullName' => 'الاســـــــــم رباعيـــــــــا',
                        'workUnit' => 'جهة العمل',
                        'confirmationDate' => 'تاريخ التثبيت',
                        'firstPeriodEndDate' => 'مد فترة أولي تنتهي في',
                        'secondPeriodEndDate' => 'مد فترة ثانية تنتهي في',
                        default => $key
                    },
                    'type' => $type,
                    'sort_order' => $order,
                    'required' => ($key === 'serialNumber')
                ]);
            }
        }

        $this->command->info("Probation Ledger updated: Work Unit next to Name.");
    }
}

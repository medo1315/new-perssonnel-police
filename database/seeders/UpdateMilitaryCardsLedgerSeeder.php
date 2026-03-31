<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateMilitaryCardsLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'military-cards-ledger';

        // Order fields: ensuring workUnit is next to Name
        $fieldsConfig = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'appointmentDate' => 6,
            'lastPromotionDate' => 7,
            'cardNumber' => 8,
            'issuanceDate' => 9,
            'expirationDate' => 10,
            'receiptDate' => 11,
            'signature' => 12,
        ];

        foreach ($fieldsConfig as $key => $order) {
            $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
            
            if ($field) {
                $field->update([
                    'sort_order' => $order,
                    'type' => ($key === 'workUnit') ? 'text' : $field->type,
                ]);
            } else {
                $type = (str_contains($key, 'Date')) ? 'date' : (($key === 'serialNumber') ? 'number' : 'text');
                
                $labels = [
                    'serialNumber' => 'م',
                    'rank' => 'الدرجة',
                    'policeNumber' => 'رقم الشرطة',
                    'fullName' => 'الاســـــــــم رباعيـــــــــا',
                    'workUnit' => 'جهة العمل',
                    'appointmentDate' => 'تاريخ التعيين',
                    'lastPromotionDate' => 'تاريخ آخر ترقية',
                    'cardNumber' => 'رقم البطاقة',
                    'issuanceDate' => 'تاريخ صدورها',
                    'expirationDate' => 'تاريخ انتهائها',
                    'receiptDate' => 'تاريخ استلامه',
                    'signature' => 'توقيع الفرد',
                ];

                LedgerField::create([
                    'ledger_id' => $ledgerId,
                    'key' => $key,
                    'label' => $labels[$key] ?? $key,
                    'type' => $type,
                    'sort_order' => $order,
                    'required' => ($key === 'serialNumber')
                ]);
            }
        }

        $this->command->info("Military Cards Ledger updated: Work Unit next to Name.");
    }
}

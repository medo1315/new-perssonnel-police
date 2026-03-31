<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdatePromotionTrainingLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgers = [
            'promotion-training-groups-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'groupType' => 6, 'startDate' => 7, 'endDate' => 8, 'result' => 9
            ],
            'educational-teams-assistants-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'teamType' => 6, 'location' => 7, 'durationFrom' => 8, 'durationTo' => 9, 'result' => 10
            ],
            'educational-teams-soldiers-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'teamType' => 6, 'location' => 7, 'durationFrom' => 8, 'durationTo' => 9, 'result' => 10
            ],
            'educational-teams-officers-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'teamType' => 6, 'location' => 7, 'durationFrom' => 8, 'durationTo' => 9, 'result' => 10
            ],
        ];

        foreach ($ledgers as $ledgerId => $fieldsConfig) {
            // Delete old teamUnit field if it exists
            LedgerField::where('ledger_id', $ledgerId)->where('key', 'teamUnit')->delete();

            foreach ($fieldsConfig as $key => $order) {
                $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
                
                if ($field) {
                    $field->update([
                        'sort_order' => $order,
                    ]);
                } else {
                    $type = (str_contains($key, 'Date') || str_contains($key, 'duration')) ? 'date' : (($key === 'serialNumber') ? 'number' : 'text');
                    
                    $labels = [
                        'serialNumber' => 'م',
                        'rank' => 'الدرجة',
                        'policeNumber' => 'رقم الشرطة',
                        'fullName' => 'الأســـــم رباعيا',
                        'workUnit' => 'جهة العمل',
                        'teamType' => 'نوع الفرقة',
                        'groupType' => 'نوع الفرقة',
                        'location' => 'مكانها',
                        'durationFrom' => 'من',
                        'durationTo' => 'الي',
                        'startDate' => 'تاريخ ابتداء الفرقة',
                        'endDate' => 'تاريخ إنتهاء الفرقة',
                        'result' => 'النتيجة',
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
        }

        $this->command->info("Promotion Training ledgers updated: Work Units moved next to Names.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class FixCandidateLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgers = [
            'officers-candidates-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'birthDate' => 6, 'appointmentDate' => 7, 'decisionNumber' => 8, 'decisionDate' => 9, 'batch' => 10
            ],
            'assistants-candidates-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'appointmentDate' => 6, 'decisionNumber' => 7, 'decisionDate' => 8
            ]
        ];

        foreach ($ledgers as $ledgerId => $fieldsConfig) {
            foreach ($fieldsConfig as $key => $order) {
                $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
                
                if ($field) {
                    $field->update([
                        'sort_order' => $order,
                    ]);
                } else {
                    $type = (str_contains($key, 'Date')) ? 'date' : (($key === 'serialNumber') ? 'number' : 'text');
                    
                    $labels = [
                        'serialNumber' => 'م',
                        'rank' => 'الدرجة',
                        'policeNumber' => 'رقم الشرطة',
                        'fullName' => 'الأســـــم رباعيا',
                        'workUnit' => 'جهة العمل',
                        'birthDate' => 'تاريخ الميلاد',
                        'appointmentDate' => 'تاريخ التعيين',
                        'decisionNumber' => 'رقم القرار',
                        'decisionDate' => 'تاريخ القرار',
                        'batch' => 'الدفعة',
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

        $this->command->info("Candidate ledgers updated: Work Units moved next to Names.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class FixVacationAndRemainingLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgers = [
            'emergency-leave-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'fullName' => 3, 'workUnit' => 4, 'fromDate' => 5, 'toDate' => 6
            ],
            'sick-leave-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'fullName' => 3, 'workUnit' => 4, 'fromDate' => 5, 'toDate' => 6
            ],
            'special-leave-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workplace' => 5, 'appointmentDate' => 6, 'approvalDate' => 7, 'leaveReason' => 8, 'durationFrom' => 9, 'durationTo' => 10, 'decisionNumber' => 11, 'decisionDate' => 12
            ],
            'leave-balance-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'birthDate' => 6, 'appointmentDate' => 7, 'serviceEndDate' => 8, 'terminationReason' => 9, 'entitled' => 10, 'granted' => 11, 'remaining' => 12, 'received' => 13, 'receiptDate' => 14
            ],
            'disease-reporting-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'lightWork' => 6, 'followUpResult' => 7, 'diseaseReportingDate' => 8, 'medicalCommissionDiagnosis' => 9, 'medicalExaminationDate' => 10, 'returnToWorkDate' => 11
            ]
        ];

        foreach ($ledgers as $ledgerId => $fieldsConfig) {
            foreach ($fieldsConfig as $key => $order) {
                // Update label for decisionNumber since it was "رقم وتاريخ القرار"
                if ($ledgerId === 'special-leave-ledger' && $key === 'decisionNumber') {
                    LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->update(['label' => 'رقم القرار']);
                }

                $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
                
                $type = match($key) {
                    'leaveReason', 'terminationReason', 'followUpResult', 'medicalCommissionDiagnosis' => 'textarea',
                    'decisionDate' => 'date',
                    default => null
                };

                if ($field) {
                    $updateData = ['sort_order' => $order];
                    if ($type) $updateData['type'] = $type;
                    $field->update($updateData);
                } else {
                    $labels = [
                        'workUnit' => 'جهة العمل',
                        'workplace' => 'الجهة',
                        'fullName' => 'الاســــــــــــم رباعــــــيا',
                        'decisionNumber' => 'رقم القرار',
                        'decisionDate' => 'تاريخ القرار',
                    ];
                    
                    LedgerField::create([
                        'ledger_id' => $ledgerId,
                        'key' => $key,
                        'label' => $labels[$key] ?? $key,
                        'type' => $type ?? 'text',
                        'sort_order' => $order,
                    ]);
                }
            }
        }

        $this->command->info("Vacation and medical ledgers updated: Splits and reordering complete.");
    }
}

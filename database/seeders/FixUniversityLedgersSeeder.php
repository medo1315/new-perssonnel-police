<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class FixUniversityLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgers = [
            'university-enrollment-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'birthDate' => 6, 'hireDate' => 7, 'enrolledQualification' => 8, 'enrollmentApprovalDate' => 9, 'enrollmentEntity' => 10, 'academicYearOne' => 11, 'academicYearTwo' => 12, 'academicYearThree' => 13, 'academicYearFour' => 14, 'sector' => 15, 'certificateVerificationNumber' => 16
            ],
            'high-qualifications-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'appointmentDate' => 6, 'qualification' => 7, 'qualificationDate' => 8, 'issuingAuthority' => 9, 'sector' => 10
            ]
        ];

        foreach ($ledgers as $ledgerId => $fieldsConfig) {
            foreach ($fieldsConfig as $key => $order) {
                $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
                
                $type = match($key) {
                    'enrolledQualification', 'qualification' => 'textarea',
                    default => null
                };

                if ($field) {
                    $updateData = ['sort_order' => $order];
                    if ($type) $updateData['type'] = $type;
                    $field->update($updateData);
                } else {
                    $labels = [
                        'workUnit' => 'جهة العمل',
                        'fullName' => ($ledgerId === 'university-enrollment-ledger') ? 'الاســـــــــم رباعيـــــــــا' : 'الاســـــــــم رباعيــــــيا',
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

        $this->command->info("University and High Qualifications ledgers updated: Work Units moved next to Names.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class FixPenaltiesLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgers = [
            'minor-penalties-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'fullName' => 3, 'workUnit' => 4, 'violationType' => 5, 'penalty' => 6, 'penaltyDate' => 7, 'penaltySignature' => 8, 'executionClause' => 9, 'executionDate' => 10, 'inventoryNumber' => 11
            ],
            'major-penalties-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'date' => 6, 'violationDescription' => 7, 'penalty' => 8
            ],
            'penalties-clearance-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'appointmentDate' => 6, 'penaltiesCount' => 7, 'lastPenaltyDate' => 8, 'sentPapersNumber' => 9, 'sentPapersDate' => 10, 'clearanceDecisionNumber' => 11, 'clearanceDecisionDate' => 12, 'issuingAuthority' => 13
            ],
        ];

        foreach ($ledgers as $ledgerId => $fieldsConfig) {
            
            // For minor penalties, explicitly remove policeNumber if it exists
            if ($ledgerId === 'minor-penalties-ledger') {
                LedgerField::where('ledger_id', $ledgerId)->where('key', 'policeNumber')->delete();
            }

            foreach ($fieldsConfig as $key => $order) {
                $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
                
                $type = match($key) {
                    'violationDescription' => 'icon',
                    'violationType' => ($ledgerId === 'minor-penalties-ledger') ? 'icon' : 'text',
                    'executionClause' => ($ledgerId === 'minor-penalties-ledger') ? 'icon' : 'text',
                    'workUnit' => 'text',
                    default => null
                };

                if ($field) {
                    $updateData = ['sort_order' => $order, 'label' => match($key) {
                        'fullName' => 'الاســـــــــم رباعيـــــــــا',
                        'workUnit' => 'جهة العمل',
                        default => $field->label
                    }];
                    if ($type) $updateData['type'] = $type;
                    $field->update($updateData);
                } else {
                    $type = (str_contains($key, 'Date') || $key === 'date') ? 'date' : (($key === 'serialNumber' || $key === 'penaltiesCount') ? 'number' : ($type ?? 'text'));
                    
                    $labels = [
                        'serialNumber' => 'م',
                        'rank' => 'الدرجة',
                        'policeNumber' => 'رقم الشرطة',
                        'fullName' => 'الاســـــــــم رباعيـــــــــا',
                        'workUnit' => 'جهة العمل',
                        'violationType' => 'نوع المخالفة',
                        'penalty' => 'الجزاء',
                        'penaltyDate' => 'تاريخ الجزاء',
                        'date' => 'تاريخ الجزاء',
                        'violationDescription' => 'وصف المخالفة',
                        'appointmentDate' => 'تاريخ التعيين',
                        'penaltiesCount' => 'عدد الجزاءات',
                        'lastPenaltyDate' => 'تاريخ آخر جزاء',
                        'sentPapersNumber' => 'رقم الأوراق المرسلة',
                        'sentPapersDate' => 'تاريخ الأوراق المرسلة',
                        'clearanceDecisionNumber' => 'رقم قرار محو الجزاءات',
                        'clearanceDecisionDate' => 'تاريخ قرار محو الجزاءات',
                        'issuingAuthority' => 'الجهة المصدرة لقرار المحو',
                        'executionClause' => 'بند التنفيذ',
                        'penaltySignature' => 'توقيع الجزاء',
                        'executionDate' => 'تاريخ التنفيذ',
                        'inventoryNumber' => 'رقم الحصر',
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

        $this->command->info("Penalties ledgers updated: Violation types/descriptions/clauses now use icons.");
    }
}

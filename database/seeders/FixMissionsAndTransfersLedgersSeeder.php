<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class FixMissionsAndTransfersLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgers = [
            'internal-mission-ledger' => [
                'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'location' => 6, 'travelDate' => 7, 'returnDate' => 8
            ],
            'external-mission-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'location' => 6, 'travelDate' => 7, 'returnDate' => 8
            ],
            'daily-mission-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'location' => 6, 'travelDate' => 7, 'returnDate' => 8, 'actionsTaken' => 9
            ],
            'peacekeeping-mission-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'destinationEntity' => 6, 'travelDate' => 7, 'returnDate' => 8, 'ministerialDecisionNumber' => 9, 'country' => 10, 'notes' => 11
            ],
            'internal-transfers-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'fromUnit' => 5, 'toUnit' => 6, 'decisionNumber' => 7, 'transferDate' => 8, 'executionDate' => 9
            ],
            'external-departments-transfers-ledger' => [
                 'serialNumber' => 1, 'rank' => 2, 'policeNumber' => 3, 'fullName' => 4, 'workUnit' => 5, 'toUnit' => 6, 'decisionNumber' => 7, 'year' => 8, 'transferReasons' => 9, 'transferDate' => 10
            ],
        ];

        foreach ($ledgers as $ledgerId => $fieldsConfig) {
            foreach ($fieldsConfig as $key => $order) {
                $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
                
                $type = match($key) {
                    'actionsTaken', 'notes', 'transferReasons' => 'textarea',
                    default => null
                };

                if ($field) {
                    $updateData = ['sort_order' => $order];
                    if ($type) $updateData['type'] = $type;
                    $field->update($updateData);
                } else {
                    $labels = [
                        'workUnit' => ($ledgerId === 'internal-transfers-ledger') ? 'الجهة المنقول منها' : 'جهة العمل',
                        'fromUnit' => 'الجهة المنقول منها',
                        'destinationEntity' => 'الجهة المنتدب إليها',
                        'fullName' => 'الأســـــم رباعيا',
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

        $this->command->info("Missions and Transfers ledgers updated: Work Units moved next to Names.");
    }
}

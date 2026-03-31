<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UpdateServiceTerminationRetirementLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'service-termination-retirement-ledger';

        // Delete old combined field
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'decisionNumberAndDate')
            ->delete();

        // Update sort orders for existing fields
        $fieldsConfig = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'birthDate' => 6,
            'serviceTerminationDate' => 7,
            'decisionNumber' => 8,
            'decisionDate' => 9,
            'terminationReason' => 10,
        ];

        foreach ($fieldsConfig as $key => $order) {
            $field = LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->first();

            if ($field) {
                $field->update(['sort_order' => $order]);
            } else {
                // If it doesn't exist (like the new split fields), create them
                $type = ($key === 'decisionDate') ? 'date' : (($key === 'terminationReason') ? 'textarea' : 'text');
                $label = match($key) {
                    'decisionNumber' => 'رقم القرار',
                    'decisionDate' => 'تاريخ القرار',
                    'workUnit' => 'جهة العمل',
                    default => 'Field'
                };

                LedgerField::create([
                    'ledger_id' => $ledgerId,
                    'key' => $key,
                    'label' => $label,
                    'type' => $type,
                    'sort_order' => $order,
                    'required' => ($key === 'serialNumber')
                ]);
            }
        }

        $this->command->info("Retirement Ledger updated successfully (Work Unit moved, Decision fields split).");
    }
}

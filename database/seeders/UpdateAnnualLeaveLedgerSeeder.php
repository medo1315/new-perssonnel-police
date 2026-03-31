<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateAnnualLeaveLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'annual-leave-ledger';

        // Update fields: ensuring all exists and have proper order (without policeNumber)
        $fieldsConfig = [
            'serialNumber' => 1,
            'rank' => 2,
            'fullName' => 3,
            'workUnit' => 4,
            'fromDate' => 5,
            'toDate' => 6,
        ];

        // First, ensure we remove policeNumber if it exists
        LedgerField::where('ledger_id', $ledgerId)->where('key', 'policeNumber')->delete();

        foreach ($fieldsConfig as $key => $order) {
            $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
            
            if ($field) {
                $field->update([
                    'sort_order' => $order,
                ]);
            } else {
                // If the field doesn't exist (like workUnit), we add it
                $type = ($key === 'fromDate' || $key === 'toDate') ? 'date' : (($key === 'serialNumber') ? 'number' : 'text');
                
                $labels = [
                    'serialNumber' => 'م',
                    'rank' => 'الدرجات',
                    'fullName' => 'الاســــــــــــم رباعــــــيا',
                    'workUnit' => 'جهة العمل',
                    'fromDate' => 'من',
                    'toDate' => 'إلي',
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

        $this->command->info("Annual Leave Ledger updated: Work Unit next to Name, and Police Number removed.");
    }
}

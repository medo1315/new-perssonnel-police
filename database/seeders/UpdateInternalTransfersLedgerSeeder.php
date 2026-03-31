<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use App\Models\LedgerEntryValue;
use Illuminate\Database\Seeder;

class UpdateInternalTransfersLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'internal-transfers-ledger';

        // Order and key changes
        $fieldsConfig = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'toUnit' => 6,
            'decisionNumber' => 7,
            'transferDate' => 8,
            'executionDate' => 9,
        ];

        // 1. Check for old fromUnit
        $oldField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'fromUnit')->first();
        $newField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'workUnit')->first();

        if ($oldField && $newField) {
            // Merge values from old to new
            LedgerEntryValue::where('field_id', $oldField->id)->update(['field_id' => $newField->id]);
            $oldField->delete();
            $this->command->info("Merged fromUnit data into workUnit and deleted old field.");
        } elseif ($oldField && !$newField) {
            // Just rename
            $oldField->update(['key' => 'workUnit', 'label' => 'جهة العمل المنقول منها', 'sort_order' => 5]);
            $this->command->info("Renamed fromUnit to workUnit.");
        }

        // 2. Ensure all fields are correctly ordered
        foreach ($fieldsConfig as $key => $order) {
            $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
            
            if ($field) {
                $field->update([
                    'sort_order' => $order,
                    'label' => match($key) {
                        'workUnit' => 'جهة العمل المنقول منها',
                        'toUnit' => 'الجهة المنقول إليها',
                        'fullName' => 'الأســـــم رباعيا',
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
                        'fullName' => 'الأســـــم رباعيا',
                        'workUnit' => 'جهة العمل المنقول منها',
                        'toUnit' => 'الجهة المنقول إليها',
                        'decisionNumber' => 'رقم القرار',
                        'transferDate' => 'تاريخ النقل',
                        'executionDate' => 'تاريخ التنفيذ',
                        default => $key
                    },
                    'type' => $type,
                    'sort_order' => $order,
                    'required' => ($key === 'serialNumber')
                ]);
            }
        }

        $this->command->info("Internal Transfers Ledger updated: Work Unit next to Name.");
    }
}

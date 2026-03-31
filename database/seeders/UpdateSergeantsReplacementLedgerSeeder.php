<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use App\Models\LedgerEntryValue;
use Illuminate\Database\Seeder;

class UpdateSergeantsReplacementLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'police-sergeants-replacement-ledger';

        // Order and key changes
        $fieldsConfig = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'birthDate' => 6,
            'approvalDate' => 7,
            'assignedWork' => 8,
            'decisionDate' => 9,
            'firstEvaluationDate' => 10,
            'secondEvaluationDate' => 11,
            'thirdEvaluationDate' => 12,
            'fourthEvaluationDate' => 13,
        ];

        // 1. Check for old affiliatedEntity
        $oldField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'affiliatedEntity')->first();
        $newField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'workUnit')->first();

        if ($oldField && $newField) {
            // Merge values from old to new
            LedgerEntryValue::where('field_id', $oldField->id)->update(['field_id' => $newField->id]);
            $oldField->delete();
            $this->command->info("Merged affiliatedEntity data into workUnit and deleted old field.");
        } elseif ($oldField && !$newField) {
            // Just rename
            $oldField->update(['key' => 'workUnit', 'label' => 'جهة العمل', 'sort_order' => 5]);
            $this->command->info("Renamed affiliatedEntity to workUnit.");
        }

        // 2. Ensure all fields are correctly ordered
        foreach ($fieldsConfig as $key => $order) {
            $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
            
            if ($field) {
                $field->update([
                    'sort_order' => $order,
                    'label' => match($key) {
                        'workUnit' => 'جهة العمل',
                        'fullName' => 'الاســـــــــم رباعيـــــــــا',
                        'assignedWork' => 'العمل المسند إليه',
                        default => $field->label
                    }
                ]);
            } else {
                $type = (str_contains($key, 'Date')) ? 'date' : (($key === 'serialNumber') ? 'number' : 'text');
                
                $labels = [
                    'serialNumber' => 'م',
                    'rank' => 'الدرجة',
                    'policeNumber' => 'رقم الشرطة',
                    'fullName' => 'الاســـــــــم رباعيـــــــــا',
                    'workUnit' => 'جهة العمل',
                    'birthDate' => 'تاريخ الميلاد',
                    'approvalDate' => 'تاريخ الموافقة',
                    'assignedWork' => 'العمل المسند إليه',
                    'decisionDate' => 'تاريخ صدور القرار',
                    'firstEvaluationDate' => 'تاريخ التقييم الأول',
                    'secondEvaluationDate' => 'تاريخ التقييم الثاني',
                    'thirdEvaluationDate' => 'تاريـخ التقييم الثالث',
                    'fourthEvaluationDate' => 'تاريخ التقييم الرابع',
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

        $this->command->info("Replacement Ledger updated successfully: Work Unit next to Name.");
    }
}

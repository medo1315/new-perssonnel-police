<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use App\Models\LedgerEntryValue;
use Illuminate\Database\Seeder;

class FixPeriodicTrainingLedgersSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Handle Category 1 specific rename from workPlace to workUnit
        $cat1 = 'general-periodic-training-category-one-ledger';
        $oldWorkPlace = LedgerField::where('ledger_id', $cat1)->where('key', 'workPlace')->first();
        $newWorkUnit = LedgerField::where('ledger_id', $cat1)->where('key', 'workUnit')->first();
        
        if ($oldWorkPlace && $newWorkUnit) {
            LedgerEntryValue::where('field_id', $oldWorkPlace->id)->update(['field_id' => $newWorkUnit->id]);
            $oldWorkPlace->delete();
        } elseif ($oldWorkPlace && !$newWorkUnit) {
            $oldWorkPlace->update(['key' => 'workUnit', 'label' => 'جهة العمل']);
        }

        $ledgers = [
            'general-periodic-training-category-one-ledger',
            'general-periodic-training-category-two-ledger',
            'general-periodic-training-category-three-ledger'
        ];

        foreach ($ledgers as $ledgerId) {
            $keys = [
                'serialNumber', 'rank', 'policeNumber', 'fullName', 'workUnit', 'weapon',
                'basicTrainingFrom', 'basicTrainingTo',
                'course1Month', 'course1Date', 'course1Score',
                'course2Month', 'course2Date', 'course2Score',
                'course3Month', 'course3Date', 'course3Score',
                'course4Month', 'course4Date', 'course4Score',
                'course5Month', 'course5Date', 'course5Score',
                'course6Month', 'course6Date', 'course6Score',
                'course7Month', 'course7Date', 'course7Score',
                'course8Month', 'course8Date', 'course8Score',
                'course9Month', 'course9Date', 'course9Score'
            ];

            foreach ($keys as $index => $key) {
                $order = $index + 1;
                $field = LedgerField::where('ledger_id', $ledgerId)->where('key', $key)->first();
                if ($field) {
                    $field->update([
                        'sort_order' => $order,
                        'label' => match($key) {
                            'fullName' => 'الاســـــــــم رباعيـــــــــا',
                            'workUnit' => 'جهة العمل',
                            default => $field->label
                        }
                    ]);
                } else {
                    $type = (str_contains($key, 'Date') || str_contains($key, 'From') || str_contains($key, 'To')) ? 'date' : ((str_contains($key, 'Score') || $key === 'serialNumber') ? 'number' : 'text');
                    
                    LedgerField::create([
                        'ledger_id' => $ledgerId,
                        'key' => $key,
                        'label' => match($key) {
                            'serialNumber' => 'م',
                            'rank' => 'الدرجة',
                            'policeNumber' => 'رقم الشرطة',
                            'fullName' => 'الاســـــــــم رباعيـــــــــا',
                            'workUnit' => 'جهة العمل',
                            'weapon' => 'السلاح',
                            default => $key 
                        },
                        'type' => $type,
                        'sort_order' => $order,
                        'required' => ($key === 'serialNumber')
                    ]);
                }
            }
        }

        $this->command->info("Periodic Training ledgers updated: Replaced workPlace with workUnit, placed it next to name, and added police number.");
    }
}

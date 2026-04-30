<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;
use App\Models\LedgerEntryValue;

class RemoveWorkUnitFromCulturalParadeLedgerSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'cultural-parade-ledger';
        
        $field = LedgerField::where('ledger_id', $ledgerId)->where('key', 'workUnit')->first();
        
        if ($field) {
            LedgerEntryValue::where('field_id', $field->id)->delete();
            $field->delete();
            $this->command->info("Removed 'workUnit' field and its values from '{$ledgerId}'.");
        } else {
            $this->command->info("'workUnit' field not found in '{$ledgerId}'.");
        }
    }
}

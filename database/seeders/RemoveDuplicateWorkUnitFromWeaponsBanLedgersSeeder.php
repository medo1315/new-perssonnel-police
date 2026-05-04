<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;
use App\Models\LedgerEntryValue;

class RemoveDuplicateWorkUnitFromWeaponsBanLedgersSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerIds = [
            'weapons-ban-criminal-ledger',
            'weapons-ban-medical-ledger',
            'weapons-ban-political-ledger',
        ];

        foreach ($ledgerIds as $ledgerId) {
            $field = LedgerField::where('ledger_id', $ledgerId)->where('key', 'workUnit')->first();

            if ($field) {
                LedgerEntryValue::where('field_id', $field->id)->delete();
                $field->delete();
                $this->command->info("Removed duplicate 'workUnit' field and its values from '{$ledgerId}'.");
            } else {
                $this->command->info("'workUnit' field not found in '{$ledgerId}'.");
            }
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class FixHajjUmrahTypeFieldStorageSeeder extends Seeder
{
    public function run(): void
    {
        $typeField = LedgerField::where('ledger_id', 'hajj-umrah-ledger')
            ->where('key', 'type')
            ->first();

        if (!$typeField) {
            return;
        }

        // Find all type values stored in value_json instead of value_string
        $entries = LedgerEntryValue::where('field_id', $typeField->id)
            ->whereNull('value_string')
            ->whereNotNull('value_json')
            ->get();

        foreach ($entries as $entry) {
            $json = $entry->value_json;
            if (is_array($json) && isset($json['value'])) {
                $entry->value_string = $json['value'];
                $entry->save();
            } elseif (is_string($json)) {
                $entry->value_string = $json;
                $entry->save();
            }
        }
    }
}

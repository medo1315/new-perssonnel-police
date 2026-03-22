<?php
use Illuminate\Support\Facades\DB;

$person = DB::table('personnel')->where('name', 'LIKE', '%أحمد لطفي إبراهيم النجار%')->first();
if (!$person) {
    echo "Person not found";
    exit;
}

$entry = DB::table('ledger_entries')
    ->where('ledger_id', 'medical-decisions-ledger')
    ->where('person_id', $person->id)
    ->first();

if (!$entry) {
    echo "Entry not found for " . $person->name;
    exit;
}

echo "Entry ID: " . $entry->id . "\n";
$values = DB::table('ledger_entry_values')->where('entry_id', $entry->id)->get();
foreach ($values as $val) {
    $field = DB::table('ledger_fields')->where('id', $val->field_id)->first();
    echo "Field: " . ($field ? $field->key : $val->field_id) . " | Value Date: " . $val->value_date . " | Value String: " . $val->value_string . "\n";
}

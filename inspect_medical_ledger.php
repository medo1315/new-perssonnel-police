<?php
use Illuminate\Support\Facades\DB;

$ledgerId = 'medical-decisions-ledger';
$fields = DB::table('ledger_fields')->where('ledger_id', $ledgerId)->get();

echo "FIELDS FOR $ledgerId:\n";
foreach ($fields as $f) {
    echo "- ID: {$f->id} | Key: {$f->key} | Label: {$f->label}\n";
}

$entries = DB::table('ledger_entries')->where('ledger_id', $ledgerId)->limit(5)->get();
echo "\nLAST 5 ENTRIES:\n";
foreach ($entries as $e) {
    echo "\nEntry ID: {$e->id}\n";
    $vals = DB::table('ledger_entry_values')->where('entry_id', $e->id)->get();
    foreach ($vals as $v) {
        $f = $fields->where('id', $v->field_id)->first();
        $fKey = $f ? $f->key : "UNKNOWN(" . $v->field_id . ")";
        echo "  - {$fKey}: Date[{$v->value_date}] String[{$v->value_string}]\n";
    }
}

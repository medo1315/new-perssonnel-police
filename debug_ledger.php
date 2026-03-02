<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerField;
use App\Models\Personnel;
use App\Models\Team;

$ledgerId = 'promotion-training-groups-ledger';
$ledgerDef = LedgerDefinition::with('fields')->find($ledgerId);

echo "Ledger: " . ($ledgerDef ? $ledgerDef->name : "NOT FOUND") . "\n";
if ($ledgerDef) {
    echo "Fields:\n";
    foreach ($ledgerDef->fields as $field) {
        echo "- ID: {$field->id}, Key: {$field->key}, Label: {$field->label}\n";
    }
}

// Check some persons from the image
$policeNumbers = ['712934', '714291', '328028', '328355'];
foreach ($policeNumbers as $num) {
    $p = Personnel::where('police_number', $num)->first();
    if ($p) {
        echo "\nPerson: {$p->name} ({$num})\n";
        $entries = LedgerEntry::where('person_id', $p->id)->where('ledger_id', $ledgerId)->get();
        echo "Entries in '{$ledgerId}': " . $entries->count() . "\n";
        foreach ($entries as $entry) {
            echo "  Entry ID: {$entry->id}, Serial: {$entry->serial_number}, Team ID: " . ($entry->team_id ?? "NULL") . "\n";
            $val = $entry->values()->whereHas('field', function($q) { $q->where('key', 'result'); })->first();
            echo "  Result Value: " . ($val ? ($val->value_string ?? "EMPTY STRING") : "NOT FOUND") . "\n";
        }
    } else {
        echo "\nPerson with number {$num} not found.\n";
    }
}

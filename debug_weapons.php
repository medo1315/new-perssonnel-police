<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\LedgerEntry;
use App\Models\LedgerDefinition;
use Illuminate\Support\Facades\DB;

$ledgers = [
    'weapons-ban-medical-ledger',
    'weapons-ban-criminal-ledger',
    'weapons-ban-political-ledger'
];

foreach ($ledgers as $id) {
    echo "--- Ledger: $id ---\n";
    $ledger = LedgerDefinition::with('fields')->find($id);
    if (!$ledger) {
        echo "Not found!\n";
        continue;
    }

    $liftDateField = $ledger->fields->where('key', 'liftDate')->first();
    echo "LiftDate Field ID: " . ($liftDateField ? $liftDateField->id : 'NOT FOUND') . "\n";

    $entries = LedgerEntry::where('ledger_id', $id)->with('values')->get();
    echo "Total Entries: " . $entries->count() . "\n";

    foreach ($entries as $entry) {
        $val = $entry->values->where('field_id', $liftDateField->id)->first();
        $dateVal = $val ? ($val->value_date ?? $val->value_string ?? 'NULL') : 'NO VALUE';
        echo "ID: {$entry->id}, Person: {$entry->person_id}, LiftDate: {$dateVal}\n";
    }
}

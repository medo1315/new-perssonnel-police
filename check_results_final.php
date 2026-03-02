<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use App\Models\Team;

$ledgerId = 'promotion-training-groups-ledger';
$resultField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'result')->first();

echo "Result Field ID: " . ($resultField ? $resultField->id : "NOT FOUND") . "\n";

$entries = LedgerEntry::where('ledger_id', $ledgerId)->get();
echo "Found " . $entries->count() . " entries in ledger '{$ledgerId}'\n";

foreach ($entries as $entry) {
    echo "Entry ID: {$entry->id}, Person ID: {$entry->person_id}, Team ID: " . ($entry->team_id ?? "NULL") . "\n";
    $val = LedgerEntryValue::where('entry_id', $entry->id)->where('field_id', $resultField->id)->first();
    echo "  - Result Value: " . ($val ? "'{$val->value_string}'" : "NOT FOUND") . "\n";
}

$activeTeams = Team::where('status', 'active')->get();
echo "\nActive Teams: " . $activeTeams->count() . "\n";
foreach ($activeTeams as $t) {
    echo "Team ID: {$t->id}, Name: {$t->name}, Type: {$t->type}\n";
}

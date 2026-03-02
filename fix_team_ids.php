<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\Team;

$entries = LedgerEntry::whereNull('team_id')->get();
echo "Found " . $entries->count() . " entries with NULL team_id\n";

foreach ($entries as $entry) {
    // Try to find a matching team by looking at the values
    $groupTypeVal = LedgerEntryValue::where('entry_id', $entry->id)
        ->whereHas('field', function($q) { $q->where('key', 'groupType'); })
        ->first();
    
    if ($groupTypeVal) {
        $val = $groupTypeVal->value_string;
        // The value is usually "$team->name . ($team->type ? ' - ' . $team->type : '')"
        // Try exact match or partial
        $team = Team::all()->first(function($t) use ($val) {
            $expected = $t->name . ($t->type ? ' - ' . $t->type : '');
            return $expected === $val;
        });

        if ($team) {
            $entry->team_id = $team->id;
            $entry->save();
            echo "Linked Entry {$entry->id} (Serial {$entry->serial_number}) to Team: {$team->name}\n";
        } else {
            // Try matching only by name if type is missing or different
            $team = Team::where('name', $val)->first();
            if ($team) {
                $entry->team_id = $team->id;
                $entry->save();
                echo "Linked Entry {$entry->id} (Serial {$entry->serial_number}) to Team (Name Only): {$team->name}\n";
            }
        }
    }

    // Try Mission Ledger linkage
    $destVal = LedgerEntryValue::where('entry_id', $entry->id)
        ->whereHas('field', function($q) { $q->where('key', 'destinationEntity'); })
        ->first();
    if ($destVal && !$entry->team_id) {
        $team = Team::where('name', $destVal->value_string)->first();
        if ($team) {
            $entry->team_id = $team->id;
            $entry->save();
            echo "Linked Mission Entry {$entry->id} to Team: {$team->name}\n";
        }
    }
}
echo "Done.\n";

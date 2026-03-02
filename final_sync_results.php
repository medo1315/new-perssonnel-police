<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use App\Models\Team;

echo "Starting Manual Final Sync...\n";

$teams = Team::all(); // Sync for all teams, active or archived

foreach ($teams as $team) {
    echo "Processing Team: {$team->name} (ID: {$team->id})...\n";
    
    $ledgerId = ($team->type === 'un_mission') ? 'peacekeeping-mission-ledger' : 'promotion-training-groups-ledger';
    $ledgerDef = LedgerDefinition::find($ledgerId);
    
    if (!$ledgerDef) {
        echo "  - Ledger definition {$ledgerId} not found. Skipping.\n";
        continue;
    }

    $resultKey = 'result';
    $decisionKey = 'ministerialDecisionNumber';
    
    $resultField = $ledgerDef->fields->where('key', $resultKey)->first();
    $decisionField = $ledgerDef->fields->where('key', $decisionKey)->first();
    $fieldToUpdate = ($ledgerId === 'peacekeeping-mission-ledger') ? $decisionField : $resultField;

    if (!$fieldToUpdate) {
        echo "  - Sync field not found in ledger {$ledgerId}. Skipping.\n";
        continue;
    }

    $members = $team->personnel()->withPivot('result')->get();
    echo "  - Found " . $members->count() . " members.\n";

    foreach ($members as $member) {
        $result = $member->pivot->result;
        if (empty($result)) {
            // echo "    * Member {$member->name} has no result in pivot. Skipping.\n";
            continue;
        }

        $entry = LedgerEntry::where('ledger_id', $ledgerId)
            ->where('person_id', $member->id)
            ->where('team_id', $team->id)
            ->first();

        if ($entry) {
            LedgerEntryValue::updateOrCreate(
                [
                    'entry_id' => $entry->id,
                    'field_id' => $fieldToUpdate->id,
                ],
                [
                    'value_string' => (string)$result,
                ]
            );
            echo "    + Synced result '{$result}' for {$member->name} (Entry: {$entry->id})\n";
        } else {
            echo "    ! No ledger entry found for {$member->name} linked to Team ID {$team->id}\n";
        }
    }
}

echo "\nSync Complete.\n";

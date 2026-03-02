<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\Personnel;
use App\Models\Team;

$ledgerId = 'promotion-training-groups-ledger';
$ledgerDef = LedgerDefinition::with('fields')->find($ledgerId);

echo "Ledger: " . ($ledgerDef ? $ledgerDef->name : "NOT FOUND") . "\n";
$resultField = $ledgerDef->fields->where('key', 'result')->first();
echo "Result Field ID: " . ($resultField ? $resultField->id : "NOT FOUND") . "\n";

// Check the team "تنشيطية لفض الشغب"
$teamName = 'تنشيطية لفض الشغب';
$teams = Team::where('status', 'active')->get();
foreach ($teams as $team) {
    echo "\nActive Team Found: ID={$team->id}, Name={$team->name}\n";
    
    $members = $team->personnel()->withPivot('result')->get();
    echo "Members in Team: " . $members->count() . "\n";
    
    foreach ($members as $member) {
        echo " - Member: {$member->name} ({$member->police_number}), Result in Pivot: " . ($member->pivot->result ?? "NULL") . "\n";
        
        // Find Ledger Entry
        $entry = LedgerEntry::where('ledger_id', $ledgerId)
            ->where('person_id', $member->id)
            ->where('team_id', $team->id)
            ->first();
        
        if ($entry) {
            echo "   Ledger Entry ID: {$entry->id} FOUND for Team ID {$team->id}\n";
            if ($resultField) {
                $val = LedgerEntryValue::where('entry_id', $entry->id)
                    ->where('field_id', $resultField->id)
                    ->first();
                echo "   Ledger Result Value: " . ($val ? ($val->value_string ?? "EMPTY STRING") : "NOT FOUND") . "\n";
                
                // FORCE SYNC TEST
                if ($member->pivot->result && (!$val || $val->value_string !== $member->pivot->result)) {
                    echo "   !!! MISMATCH !!! Attempting force sync...\n";
                    LedgerEntryValue::updateOrCreate(
                        ['entry_id' => $entry->id, 'field_id' => $resultField->id],
                        ['value_string' => (string)$member->pivot->result]
                    );
                    echo "   Force sync done.\n";
                }
            }
        } else {
            echo "   Ledger Entry NOT FOUND for Team ID {$team->id}. Checking entries for this person in this ledger...\n";
            $anyEntry = LedgerEntry::where('ledger_id', $ledgerId)
                ->where('person_id', $member->id)
                ->get();
            foreach ($anyEntry as $ae) {
                echo "     Alternative Entry Found: ID={$ae->id}, Team ID=" . ($ae->team_id ?? "NULL") . "\n";
            }
        }
    }
}

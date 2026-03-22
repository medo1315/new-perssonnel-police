<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$ledger = DB::table('ledger_definitions')->where('id', 'medical-decisions-ledger')->first();
$lastDecisionField = DB::table('ledger_fields')->where('ledger_id', 'medical-decisions-ledger')->where('key', 'lastDecisionDate')->first();
$announcementField = DB::table('ledger_fields')->where('ledger_id', 'medical-decisions-ledger')->where('key', 'announcementDate')->first();
$durationField = DB::table('ledger_fields')->where('ledger_id', 'medical-decisions-ledger')->where('key', 'decisionDuration')->first();
$renewalField = DB::table('ledger_fields')->where('ledger_id', 'medical-decisions-ledger')->where('key', 'renewalDate')->first();

if ($ledger && $lastDecisionField && $announcementField && $durationField && $renewalField) {
    $entries = DB::table('ledger_entries')->where('ledger_id', 'medical-decisions-ledger')->get();
    $count = 0;
    foreach ($entries as $entry) {
        $announcementVal = DB::table('ledger_entry_values')->where('entry_id', $entry->id)->where('field_id', $announcementField->id)->first();
        if ($announcementVal && ($announcementVal->value_date || $announcementVal->value_string)) {
            $date = $announcementVal->value_date ?: $announcementVal->value_string;
            
            // Sync lastDecisionDate
            DB::table('ledger_entry_values')->updateOrInsert(
                ['entry_id' => $entry->id, 'field_id' => $lastDecisionField->id],
                ['value_date' => $date, 'value_string' => $date, 'updated_at' => now()]
            );

            // Calculate renewal date (+6 months)
            $renewalDate = date('Y-m-d', strtotime($date . ' + 6 months'));
            DB::table('ledger_entry_values')->updateOrInsert(
                ['entry_id' => $entry->id, 'field_id' => $renewalField->id],
                ['value_date' => $renewalDate, 'value_string' => $renewalDate, 'updated_at' => now()]
            );

            // Set decisionDuration to 6 (Arabic)
            DB::table('ledger_entry_values')->updateOrInsert(
                ['entry_id' => $entry->id, 'field_id' => $durationField->id],
                ['value_string' => '٦', 'value_number' => 6, 'updated_at' => now()]
            );

            $count++;
        }
    }
    echo "Done syncing $count entries with dates, duration, and renewal dates.";
} else {
    echo "Ledger or fields not found.";
}

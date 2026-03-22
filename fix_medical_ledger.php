<?php
use Illuminate\Support\Facades\DB;

$ledgerId = 'medical-decisions-ledger';
$fields = DB::table('ledger_fields')->where('ledger_id', $ledgerId)->get()->keyBy('key');

$lastDecisionField = $fields->get('lastDecisionDate');
$announcementField = $fields->get('announcementDate');
$commissionField = $fields->get('commissionPresentationDate');
$durationField = $fields->get('decisionDuration');
$renewalField = $fields->get('renewalDate');

if (!$lastDecisionField || !$announcementField) {
    echo "Required fields not found.";
    exit;
}

$entries = DB::table('ledger_entries')->where('ledger_id', $ledgerId)->get();
$fixedCount = 0;
$renewalCount = 0;

foreach ($entries as $entry) {
    $vals = DB::table('ledger_entry_values')->where('entry_id', $entry->id)->get()->keyBy('field_id');
    
    $lastDecisionVal = $vals->get($lastDecisionField->id);
    $announcementVal = $vals->get($announcementField->id);
    $commissionVal = $commissionField ? $vals->get($commissionField->id) : null;
    
    $dateToUse = null;
    
    // 1. If Last Decision is empty, try to get from Announcement or Commission
    if (!$lastDecisionVal || (!$lastDecisionVal->value_date && !$lastDecisionVal->value_string)) {
        if ($announcementVal && ($announcementVal->value_date || $announcementVal->value_string)) {
            $dateToUse = $announcementVal->value_date ?: $announcementVal->value_string;
        } elseif ($commissionVal && ($commissionVal->value_date || $commissionVal->value_string)) {
            $dateToUse = $commissionVal->value_date ?: $commissionVal->value_string;
        }
        
        if ($dateToUse) {
            DB::table('ledger_entry_values')->updateOrInsert(
                ['entry_id' => $entry->id, 'field_id' => $lastDecisionField->id],
                ['value_date' => $dateToUse, 'value_string' => $dateToUse, 'updated_at' => now()]
            );
            $fixedCount++;
            // Update the local lastDecisionVal for subsequent renewal calculation
            $lastDecisionVal = (object)['value_date' => $dateToUse, 'value_string' => $dateToUse];
        }
    } else {
        $dateToUse = $lastDecisionVal->value_date ?: $lastDecisionVal->value_string;
    }

    // 2. Sync others from Last Decision if they are empty
    if ($dateToUse) {
        // Sync Announcement
        if (!$announcementVal || (!$announcementVal->value_date && !$announcementVal->value_string)) {
            DB::table('ledger_entry_values')->updateOrInsert(
                ['entry_id' => $entry->id, 'field_id' => $announcementField->id],
                ['value_date' => $dateToUse, 'value_string' => $dateToUse, 'updated_at' => now()]
            );
        }
        // Sync Commission
        if ($commissionField && (!$commissionVal || (!$commissionVal->value_date && !$commissionVal->value_string))) {
            DB::table('ledger_entry_values')->updateOrInsert(
                ['entry_id' => $entry->id, 'field_id' => $commissionField->id],
                ['value_date' => $dateToUse, 'value_string' => $dateToUse, 'updated_at' => now()]
            );
        }
    }

    // 3. Calculate Renewal Date
    if ($dateToUse && $durationField && $renewalField) {
        $durVal = $vals->get($durationField->id);
        if ($durVal && $durVal->value_string) {
            $months = (int) filter_var($durVal->value_string, FILTER_SANITIZE_NUMBER_INT);
            if ($months > 0) {
                $renewDate = date('Y-m-d', strtotime("+$months months", strtotime($dateToUse)));
                DB::table('ledger_entry_values')->updateOrInsert(
                    ['entry_id' => $entry->id, 'field_id' => $renewalField->id],
                    ['value_date' => $renewDate, 'value_string' => $renewDate, 'updated_at' => now()]
                );
                $renewalCount++;
            }
        }
    }
}

echo "Fixed dates for $fixedCount entries. Calculated renewal for $renewalCount entries.";

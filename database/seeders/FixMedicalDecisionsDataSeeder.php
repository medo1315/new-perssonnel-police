<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\LedgerEntry;
use App\Models\LedgerField;
use App\Models\LedgerEntryValue;

class FixMedicalDecisionsDataSeeder extends Seeder
{
    public function run()
    {
        $ledgerId = 'medical-decisions-ledger';
        
        // Find field IDs
        $announcementDateFieldId = LedgerField::where('ledger_id', $ledgerId)->where('key', 'announcementDate')->value('id');
        $lastDecisionDateFieldId = LedgerField::where('ledger_id', $ledgerId)->where('key', 'lastDecisionDate')->value('id');
        $decisionDurationFieldId = LedgerField::where('ledger_id', $ledgerId)->where('key', 'decisionDuration')->value('id');
        $renewalDateFieldId = LedgerField::where('ledger_id', $ledgerId)->where('key', 'renewalDate')->value('id');

        if (!$announcementDateFieldId || !$lastDecisionDateFieldId || !$decisionDurationFieldId || !$renewalDateFieldId) {
            echo "Required fields not found.\n";
            return;
        }

        $entries = LedgerEntry::where('ledger_id', $ledgerId)->get();

        foreach ($entries as $entry) {
            // 1. Get announcementDate value
            $announcementDate = LedgerEntryValue::where('entry_id', $entry->id)
                ->where('field_id', $announcementDateFieldId)
                ->value('value_date');
            
            if ($announcementDate) {
                // Ensure date is a string if it comes as object
                $dateStr = $announcementDate instanceof \DateTime ? $announcementDate->format('Y-m-d') : (string)$announcementDate;

                // 2. Set lastDecisionDate = announcementDate
                LedgerEntryValue::updateOrCreate(
                    ['entry_id' => $entry->id, 'field_id' => $lastDecisionDateFieldId],
                    ['value_date' => $dateStr]
                );

                // 3. Set decisionDuration = 6
                LedgerEntryValue::updateOrCreate(
                    ['entry_id' => $entry->id, 'field_id' => $decisionDurationFieldId],
                    ['value_number' => 6]
                );

                // 4. Calculate and set renewalDate (lastDecisionDate + 6 months)
                try {
                    $startDate = new \DateTime($dateStr);
                    $startDate->modify('+6 months');
                    $renewalDate = $startDate->format('Y-m-d');
                    
                    LedgerEntryValue::updateOrCreate(
                        ['entry_id' => $entry->id, 'field_id' => $renewalDateFieldId],
                        ['value_date' => $renewalDate]
                    );
                } catch (\Exception $e) {
                    echo "Error processing entry ID {$entry->id}: " . $e->getMessage() . "\n";
                }
            }
        }
    }
}

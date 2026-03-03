<?php

namespace App\Listeners;

use App\Events\LedgerEntryCreated;
use App\Models\Personnel;
use Illuminate\Support\Facades\Log;

class UpdateRankListener
{
    /**
     * Handle the event.
     */
    public function handle($event): void
    {
        $entry = $event->entry;
        $ledger = $event->ledger;

        // Only handle promotions-ledger
        if ($ledger->id !== 'promotions-ledger') {
            return;
        }

        try {
            // Get the new_rank field ID
            $newRankField = $ledger->fields->where('key', 'new_rank')->first();
            if (!$newRankField) {
                Log::warning("UpdateRankListener: new_rank field not found in promotions-ledger");
                return;
            }

            // Get the value recorded for this field in the entry
            $newRankValue = $entry->values->where('field_id', $newRankField->id)->first();
            
            if ($newRankValue && ($rankId = $newRankValue->value_string)) {
                $person = $entry->person;
                if ($person) {
                    $person->rank_id = $rankId;
                    $person->save();
                    Log::info("UpdateRankListener: Updated rank for person ID {$person->id} to rank ID {$rankId}");
                }
            }
        } catch (\Exception $e) {
            Log::error("UpdateRankListener Error: " . $e->getMessage());
        }
    }
}

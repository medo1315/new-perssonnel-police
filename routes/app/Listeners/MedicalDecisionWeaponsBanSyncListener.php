<?php

namespace App\Listeners;

use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Models\LedgerEntry;
use Illuminate\Support\Facades\Log;

class MedicalDecisionWeaponsBanSyncListener
{
    /**
     * Handle ledger entry created event
     */
    public function handleCreated(LedgerEntryCreated $event)
    {
        $this->syncWeaponsBan($event->entry, $event->ledger);
    }

    /**
     * Handle ledger entry updated event
     */
    public function handleUpdated(LedgerEntryUpdated $event)
    {
        $this->syncWeaponsBan($event->entry, $event->ledger);
    }

    /**
     * Sync weapons ban status based on medical decision
     */
    protected function syncWeaponsBan($entry, $ledger)
    {
        // Only process medical-decisions-ledger
        if ($ledger->id !== 'medical-decisions-ledger') {
            return;
        }

        // Check if person_id exists
        if (!$entry->person_id) {
            return;
        }

        // Get the removeFromWeaponsBan field value
        $removeFromWeaponsBanField = $ledger->fields->firstWhere('key', 'removeFromWeaponsBan');
        if (!$removeFromWeaponsBanField) {
            return;
        }

        $removeFromWeaponsBanValue = $entry->values
            ->where('field_id', $removeFromWeaponsBanField->id)
            ->first();

        $shouldRemove = $removeFromWeaponsBanValue && $removeFromWeaponsBanValue->value_boolean === true;

        if ($shouldRemove) {
            // Find and delete all entries for this person in weapons-ban-medical-ledger
            $weaponsBanEntries = LedgerEntry::where('ledger_id', 'weapons-ban-medical-ledger')
                ->where('person_id', $entry->person_id)
                ->get();

            foreach ($weaponsBanEntries as $weaponsBanEntry) {
                try {
                    $weaponsBanEntry->delete();
                    Log::info("Removed person {$entry->person_id} from weapons-ban-medical-ledger due to medical decision");
                } catch (\Exception $e) {
                    Log::error("Failed to remove person {$entry->person_id} from weapons-ban-medical-ledger: " . $e->getMessage());
                }
            }
        }
    }

    /**
     * Register the listeners for the subscriber.
     */
    public function subscribe($events)
    {
        $events->listen(
            LedgerEntryCreated::class,
            [MedicalDecisionWeaponsBanSyncListener::class, 'handleCreated']
        );

        $events->listen(
            LedgerEntryUpdated::class,
            [MedicalDecisionWeaponsBanSyncListener::class, 'handleUpdated']
        );
    }
}

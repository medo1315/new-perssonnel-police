<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\LedgerEntry;
use App\Models\LedgerDefinition;
use App\Http\Controllers\LedgersController;
use Illuminate\Support\Facades\DB;

class UpdateLedgerEntriesStatus extends Command
{
    protected $signature = 'ledger:update-status';
    protected $description = 'Update the current_status field for all ledger entries based on dates and archive state';

    public function handle()
    {
        $this->info('Starting status update...');
        
        $controller = app(LedgersController::class);
        $ledgers = LedgerDefinition::all();
        $today = date('Y-m-d');

        foreach ($ledgers as $ledger) {
            $this->info("Processing ledger: {$ledger->name}");
            
            LedgerEntry::where('ledger_id', $ledger->id)
                ->chunkById(200, function ($entries) use ($controller, $ledger, $today) {
                    foreach ($entries as $entry) {
                        // We use the same logic as syncDateDrivenArchiveState but exposed for the command
                        $this->syncEntryStatus($controller, $ledger, $entry, $today);
                    }
                });
        }

        $this->info('Update complete!');
    }

    private function syncEntryStatus($controller, $ledger, $entry, $today)
    {
        // Use reflection or just replicate the logic for efficiency
        $isArchived = $entry->is_archived;
        
        // This part replicates usesDateDrivenArchiveLedger logic
        $isDateDriven = in_array($ledger->id, [
            'annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 
            'special-leave-ledger', 'absent-personnel-ledger', 'suspended-personnel-ledger',
            'disease-reporting-ledger', 'internal-mission-ledger', 'external-mission-ledger',
            'peacekeeping-mission-ledger', 'internal-delegation-ledger', 'external-delegation-ledger',
            'foreign-ministry-secondment-ledger',
            'external-departments-transfers-ledger',
            'service-termination-ledger', 'service-termination-retirement-ledger',
            'service-termination-death-ledger', 'service-termination-resignation-ledger',
            'service-termination-evaluation-ledger', 'service-termination-absence-ledger'
        ]);

        if ($isDateDriven) {
            // Find the date field that triggers archive
            $dateField = DB::table('ledger_fields')
                ->where('ledger_id', $ledger->id)
                ->whereIn('key', ['toDate', 'returnDate', 'returnToWorkDate', 'durationTo', 'suspensionExtensionTo', 'delegationTo', 'secondmentEndDate'])
                ->first();
            
            if ($dateField) {
                $val = DB::table('ledger_entry_values')
                    ->where('entry_id', $entry->id)
                    ->where('field_id', $dateField->id)
                    ->value('value_date');
                
                if ($val && $val <= $today) {
                    $isArchived = true;
                }
            }
        }

        $status = $isArchived ? 'archive' : 'active';
        
        if ($entry->current_status !== $status || $entry->is_archived !== (bool)$isArchived) {
            $entry->current_status = $status;
            $entry->is_archived = $isArchived;
            $entry->save();
        }
    }
}

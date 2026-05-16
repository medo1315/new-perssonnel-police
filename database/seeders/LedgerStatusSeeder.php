<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerEntry;
use App\Models\LedgerDefinition;
use Illuminate\Support\Facades\DB;

class LedgerStatusSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $today = date('Y-m-d');
        $ledgers = LedgerDefinition::all();

        foreach ($ledgers as $ledger) {
            // Find the date field that triggers archive for this specific ledger
            $dateField = DB::table('ledger_fields')
                ->where('ledger_id', $ledger->id)
                ->whereIn('key', [
                    'toDate', 
                    'returnDate', 
                    'returnToWorkDate', 
                    'durationTo', 
                    'suspensionExtensionTo', 
                    'delegationTo', 
                    'secondmentEndDate'
                ])
                ->first();

            LedgerEntry::where('ledger_id', $ledger->id)
                ->chunkById(200, function ($entries) use ($ledger, $today, $dateField) {
                    foreach ($entries as $entry) {
                        $isArchived = (bool)$entry->is_archived;

                        // Check date-driven archive logic
                        if ($dateField) {
                            $val = DB::table('ledger_entry_values')
                                ->where('entry_id', $entry->id)
                                ->where('field_id', $dateField->id)
                                ->value('value_date');
                            
                            if ($val && $val <= $today) {
                                $isArchived = true;
                            }
                        }

                        $status = $isArchived ? 'archive' : 'active';
                        
                        // Update if needed
                        if ($entry->current_status !== $status || $entry->is_archived !== $isArchived) {
                            $entry->update([
                                'current_status' => $status,
                                'is_archived' => $isArchived
                            ]);
                        }
                    }
                });
        }
    }
}

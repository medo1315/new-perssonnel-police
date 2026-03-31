<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RefineMissionsAndSalariesLedgersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $this->command->info('Starting refinement of Missions and Salaries ledgers...');

        // 1. Remove 'workUnit' field from 'peacekeeping-mission-ledger'
        $this->command->info('Cleaning up peacekeeping-mission-ledger...');
        
        $peacekeepingWorkUnit = DB::table('ledger_fields')
            ->where('ledger_id', 'peacekeeping-mission-ledger')
            ->where('key', 'workUnit')
            ->first();

        if ($peacekeepingWorkUnit) {
            // Delete associated values first
            DB::table('ledger_entry_values')
                ->where('field_id', $peacekeepingWorkUnit->id)
                ->delete();
            
            // Delete the field itself
            DB::table('ledger_fields')
                ->where('id', $peacekeepingWorkUnit->id)
                ->delete();
                
            $this->command->info("Deleted 'workUnit' field from peacekeeping-mission-ledger.");
        } else {
            $this->command->info("'workUnit' field not found or already deleted in peacekeeping-mission-ledger.");
        }

        // 2. Reorder fields in 'additional-salaries-ledger' to place 'workUnit' next to 'fullName'
        $this->command->info('Reordering additional-salaries-ledger fields...');
        
        // Define the target order
        $salariesFieldOrder = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5, // Moved next to fullName
            'salaryType' => 6,
            'salaryDate' => 7,
            'salaryPiasters' => 8,
            'salaryPounds' => 9,
        ];

        // Ensure workUnit exists if it doesn't already
        $salariesWorkUnit = DB::table('ledger_fields')
            ->where('ledger_id', 'additional-salaries-ledger')
            ->where('key', 'workUnit')
            ->first();
            
        if (!$salariesWorkUnit) {
            DB::table('ledger_fields')->insert([
                'ledger_id' => 'additional-salaries-ledger',
                'key' => 'workUnit',
                'label' => 'جهة العمل',
                'type' => 'text',
                'sort_order' => 5, // Positioned next to fullName
                'required' => false,
                'is_active' => true,
                'is_summary' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $this->command->info("Inserted 'workUnit' into additional-salaries-ledger.");
        }

        // Apply new sort orders
        foreach ($salariesFieldOrder as $key => $sort_order) {
            DB::table('ledger_fields')
                ->where('ledger_id', 'additional-salaries-ledger')
                ->where('key', $key)
                ->update(['sort_order' => $sort_order]);
        }
        $this->command->info('Reordered fields in additional-salaries-ledger.');
        
        // 3. Make sure other mission ledgers have workUnit and correctly ordered
        $missionLedgers = [
            'internal-mission-ledger',
            'external-mission-ledger',
            'daily-mission-ledger'
        ];
        
        foreach ($missionLedgers as $ledgerId) {
            $fields = DB::table('ledger_fields')
                ->where('ledger_id', $ledgerId)
                ->orderBy('sort_order')
                ->get();
                
            $hasWorkUnit = $fields->where('key', 'workUnit')->first();
            if ($hasWorkUnit) {
               // We will just re-order workUnit next to fullName if it exists.
               $fullNameField = $fields->where('key', 'fullName')->first();
               if ($fullNameField) {
                   // Ensure it's immediately after fullName
                   $targetSortOrder = $fullNameField->sort_order + 1;
                   
                   // Shift everything else down if needed
                   if ($hasWorkUnit->sort_order != $targetSortOrder) {
                       DB::table('ledger_fields')
                           ->where('ledger_id', $ledgerId)
                           ->where('sort_order', '>=', $targetSortOrder)
                           ->where('key', '!=', 'workUnit')
                           ->increment('sort_order');
                           
                       DB::table('ledger_fields')
                           ->where('ledger_id', $ledgerId)
                           ->where('key', 'workUnit')
                           ->update(['sort_order' => $targetSortOrder]);
                           
                       $this->command->info("Reordered workUnit next to fullName in {$ledgerId}.");
                   }
               }
            } else {
               $this->command->info("No workUnit in {$ledgerId}, skipping reordering.");
            }
        }

        $this->command->info('Finished ledger refinement.');
    }
}

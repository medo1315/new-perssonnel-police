<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddWorkUnitFieldSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * 
     * This seeder ensures all ledgers have a 'workUnit' field (جهة العمل).
     * It fetches all ledgers and adds the field if it doesn't exist.
     */
    public function run(): void
    {
        // Fetch all ledger definitions
        $ledgers = LedgerDefinition::with('fields')->get();
        
        $addedCount = 0;
        $skippedCount = 0;
        
        foreach ($ledgers as $ledger) {
            // Check if this ledger already has a 'workUnit' field
            $hasWorkUnit = $ledger->fields->contains('key', 'workUnit');
            
            if ($hasWorkUnit) {
                $this->command->info("✓ Ledger '{$ledger->name}' already has workUnit field - skipped");
                $skippedCount++;
                continue;
            }
            
            // Get the maximum sort_order for this ledger
            $maxSortOrder = $ledger->fields->max('sort_order') ?? 0;
            
            // Create the workUnit field
            LedgerField::create([
                'ledger_id' => $ledger->id,
                'key' => 'workUnit',
                'label' => 'جهة العمل',
                'type' => 'text',
                'sort_order' => $maxSortOrder + 1,
                'required' => false,
            ]);
            
            $this->command->info("✓ Added workUnit field to ledger: {$ledger->name}");
            $addedCount++;
        }
        
        $this->command->newLine();
        $this->command->info("========================================");
        $this->command->info("Summary:");
        $this->command->info("- Total ledgers: " . $ledgers->count());
        $this->command->info("- Fields added: {$addedCount}");
        $this->command->info("- Already had field: {$skippedCount}");
        $this->command->info("========================================");
    }
}

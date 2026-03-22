<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CleanupMedicalLedgerFieldsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * This seeder removes non-essential fields from the medical decisions ledger 
     * to save space and streamline the UI.
     */
    public function run(): void
    {
        $ledgerId = 'medical-decisions-ledger';
        
        // The fields we decided to remove to save horizontal space in the table
        $fieldsToDelete = [
            'decision259',
            'lightWorkDecision',
            'mentalPatientsDecision',
            'medicalCommitteeDecision66'
        ];

        foreach ($fieldsToDelete as $fieldKey) {
            // Find the field
            $field = DB::table('ledger_fields')
                ->where('ledger_id', $ledgerId)
                ->where('key', $fieldKey)
                ->first();

            if ($field) {
                // 1. Delete all values associated with this field first
                DB::table('ledger_entry_values')->where('field_id', $field->id)->delete();
                
                // 2. Delete the field definition itself
                DB::table('ledger_fields')->where('id', $field->id)->delete();
                
                $this->command->info("✓ Removed field: {$fieldKey}");
            } else {
                $this->command->warn("⚠ Field not found: {$fieldKey}");
            }
        }
    }
}

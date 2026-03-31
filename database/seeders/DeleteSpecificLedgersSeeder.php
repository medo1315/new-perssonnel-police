<?php

namespace Database\Seeders;

use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DeleteSpecificLedgersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * This seeder deletes specific ledgers that are no longer needed.
     */
    public function run(): void
    {
        $ledgerIds = [
            'assistants-officers-promotions-ledger',
            'officers-promotions-ledger',
            'promotions-assistants-ledger',
            'promotions-deputies-ledger',
            'promotions-soldiers-ledger'
        ];

        foreach ($ledgerIds as $id) {
            $ledger = LedgerDefinition::find($id);
            if ($ledger) {
                // Delete everything related to this ledger
                $entries = LedgerEntry::where('ledger_id', $id)->get();
                foreach ($entries as $entry) {
                    LedgerEntryValue::where('entry_id', $entry->id)->delete();
                    LedgerEntry::where('id', $entry->id)->delete();
                }
                LedgerField::where('ledger_id', $id)->delete();
                $ledger->delete();
                $this->command->info("Deleted ledger: {$id}");
            } else {
                $this->command->warn("Ledger not found in DB: {$id}");
            }
        }
    }
}

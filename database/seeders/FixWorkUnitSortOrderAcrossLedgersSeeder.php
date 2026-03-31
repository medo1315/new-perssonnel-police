<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class FixWorkUnitSortOrderAcrossLedgersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgers = [
            'service-termination-ledger',
            'service-termination-death-ledger',
            'service-termination-absence-ledger',
            'service-termination-evaluation-ledger',
            'service-termination-retirement-ledger',
            'service-termination-resignation-ledger',
        ];

        foreach ($ledgers as $ledgerId) {
            // Get all fields for this ledger
            $fields = LedgerField::where('ledger_id', $ledgerId)->orderBy('sort_order')->get();
            
            if ($fields->isEmpty()) continue;

            $newOrder = [];
            $currentOrder = 1;
            
            // First, find and place serialNumber, rank, policeNumber, fullName
            $priorityKeys = ['serialNumber', 'rank', 'policeNumber', 'fullName'];
            foreach ($priorityKeys as $key) {
                $field = $fields->where('key', $key)->first();
                if ($field) {
                    $newOrder[$field->id] = $currentOrder++;
                }
            }

            // Next, place workUnit or workplace or unit
            $workKeys = ['workUnit', 'workplace', 'unit'];
            foreach ($workKeys as $key) {
                $field = $fields->where('key', $key)->first();
                if ($field) {
                    $newOrder[$field->id] = $currentOrder++;
                }
            }

            // Finally, place the rest
            foreach ($fields as $field) {
                if (!isset($newOrder[$field->id])) {
                    $newOrder[$field->id] = $currentOrder++;
                }
            }

            // Update in DB
            foreach ($newOrder as $id => $order) {
                LedgerField::where('id', $id)->update(['sort_order' => $order]);
            }
        }

        $this->command->info("Work Unit / Workplace positions fixed across all service termination ledgers.");
    }
}

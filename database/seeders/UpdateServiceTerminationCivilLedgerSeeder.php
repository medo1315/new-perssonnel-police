<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateServiceTerminationCivilLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'service-termination-ledger';

        // Get current fields
        $fields = LedgerField::where('ledger_id', $ledgerId)->get();

        if ($fields->isEmpty()) {
            $this->command->warn("Ledger $ledgerId not found.");
            return;
        }

        // New sort orders
        $newOrder = [
            'serialNumber' => 1,
            'rank' => 2,
            'policeNumber' => 3,
            'fullName' => 4,
            'workUnit' => 5,
            'birthDate' => 6,
            'appointmentDate' => 7,
            'terminationDecisionNumber' => 8,
            'terminationDate' => 9,
            'terminationReason' => 10,
        ];

        foreach ($fields as $field) {
            if (isset($newOrder[$field->key])) {
                LedgerField::where('id', $field->id)->update(['sort_order' => $newOrder[$field->key]]);
            }
        }

        $this->command->info("Service Termination Civil Jobs Ledger updated: Work Unit moved next to Full Name.");
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class RunLatestUpdatesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call([
            AddTypeFieldToDeathLedgerSeeder::class,
            PromotionsLedgerRenameSeeder::class,
            PromotionsLedgerFixSeeder::class,
            UpdateSecretReportsLedgerSeeder::class,
            AddIncomingMailLedgerSeeder::class,
            AddUnpaidLeaveLedgerSeeder::class,
            AddReturnDateToServiceTerminationLedgersSeeder::class,
            AddReturnDateToTransfersLedgerSeeder::class,
            AddFromFieldToExternalTransfersLedgerSeeder::class,
            UpdateDisciplinaryCasesLedgerFieldsSeeder::class,
        ]);

        $this->command->info('✅ All latest updates ran successfully!');
    }
}

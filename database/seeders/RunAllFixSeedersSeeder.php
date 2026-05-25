<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class RunAllFixSeedersSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AddReturnDateToMedicalDecisionsLedgerSeeder::class,
            AddReturnDateToWorkInjuriesLedgerSeeder::class,
            UpdateMilitaryCardsLedgerSeeder::class,
            DashboardTestPermissionsSeeder::class,
            UpdateMedicalLedgerFieldsSeeder::class,
            AddOutgoingMailLedgerAttachmentSeeder::class,
            RemoveWorkUnitFromCulturalParadeLedgerSeeder::class,
            RemoveDuplicateWorkUnitFromWeaponsBanLedgersSeeder::class,
            AddHajjUmrahTypeFieldSeeder::class,
            FixHajjUmrahTypeFieldStorageSeeder::class,
            ConsolidateTrainingLedgersSeeder::class,
            RemoveActionsTakenFromDailyMissionLedgerSeeder::class,
            AddDecisionFieldToMedicalLedgerSeeder::class,
        ]);

        $this->command->info('All Fix seeders ran successfully!');
    }
}

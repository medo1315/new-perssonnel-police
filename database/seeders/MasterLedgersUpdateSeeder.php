<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class MasterLedgersUpdateSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $this->call([
            DeleteComplaintsLedgerWorkUnitSeeder::class,
            DeleteDailyConditionsLedgerWorkUnitSeeder::class,
            DeleteOutgoingMailLedgerWorkUnitSeeder::class,
            AddOutgoingMailLedgerAttachmentSeeder::class,
            DeleteSpecificLedgersSeeder::class,
            FixCandidateLedgersSeeder::class,
            FixMissionsAndTransfersLedgersSeeder::class,
            FixPenaltiesLedgersSeeder::class,
            FixPeriodicTrainingLedgersSeeder::class,
            FixUniversityLedgersSeeder::class,
            FixVacationAndRemainingLedgersSeeder::class,
            FixWorkUnitSortOrderAcrossLedgersSeeder::class,
            RefineMissionsAndSalariesLedgersSeeder::class,
            AddReturnDateToMedicalDecisionsLedgerSeeder::class,
            AddReturnDateToWorkInjuriesLedgerSeeder::class,
            UpdateAlimonyLedgerWorkUnitSeeder::class,
            UpdateAnnualLeaveLedgerSeeder::class,
            UpdateBonusesRegisterLedgerWorkUnitSeeder::class,
            UpdateConscriptsApplicationsLedgerWorkUnitSeeder::class,
            UpdateDeprivedPeriodicBonusesLedgerSeeder::class,
            UpdateDisciplinaryCasesLedgerWorkUnitSeeder::class,
            UpdateEmergencyLeaveLedgerSeeder::class,
            UpdateEvaluationsLedgerWorkUnitSeeder::class,
            UpdateInternalTransfersLedgerSeeder::class,
            UpdateLeaveBalanceLedgerLabelsSeeder::class,
            UpdateMilitaryCardsLedgerSeeder::class,
            UpdateMonthlyInstallmentsLedgerWorkUnitSeeder::class,
            UpdatePensionsRegisterLedgerWorkUnitSeeder::class,
            UpdatePersonnelReserveLedgerWorkUnitSeeder::class,
            UpdateProbationPeriodLedgerSeeder::class,
            UpdatePromotionTrainingLedgersSeeder::class,
            UpdateReserveTransferLedgerWorkUnitSeeder::class,
            UpdateSecretObservationLedgerLabelSeeder::class,
            UpdateSecretReportsAppealLedgerSeeder::class,
            UpdateSecretReportsLedgerSeeder::class,
            UpdateSergeantsReplacementLedgerSeeder::class,
            UpdateServiceTerminationAbsenceLedgerWorkUnitSeeder::class,
            UpdateServiceTerminationCivilLedgerSeeder::class,
            UpdateServiceTerminationDeathLedgerSeeder::class,
            UpdateServiceTerminationEvaluationLedgerSeeder::class,
            UpdateServiceTerminationRetirementLedgerSeeder::class,
            UpdateTerminationReasonToTextAreaSeeder::class,
        ]);
        
        $this->command->info('All ledger updates seeded successfully!');
    }
}

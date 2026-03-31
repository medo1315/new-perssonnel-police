<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;

class UpdateServiceTerminationEvaluationLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerId = 'service-termination-evaluation-ledger';

        // 1. Remove the duplicated field if it exists
        LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'workUnit')
            ->delete();

        // 2. Ensure the existing field has the correct key (workplace) and is in the right place
        $fieldOrder = [
            'serialNumber',
            'rank',
            'policeNumber',
            'fullName',
            'workplace', // This is the field we want to keep and move
            'birthDate',
            'appointmentDate',
            'terminationDecisionNumber',
            'terminationDecisionDate',
            'pensionFileNumber',
            'pensionFileDate',
            'availableLeaveFileNumber',
            'availableLeaveFileDate',
            'actualServiceYears',
            'notes'
        ];

        foreach ($fieldOrder as $index => $key) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $key)
                ->update(['sort_order' => $index]);
        }

        $this->command->info('Evaluation Ledger fixed: Duplicated field removed and workplace moved next to Full Name.');
    }
}

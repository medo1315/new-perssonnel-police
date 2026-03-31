<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class UpdateTerminationReasonToTextAreaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $fields = [
            'terminationReason',
            'injuryReason',
            'suspensionReason',
            'leaveReason',
            'delegationReason',
            'travelReason',
            'transferReasons',
            'postponementReason',
            'promotionReason'
        ];

        LedgerField::whereIn('key', $fields)
            ->update(['type' => 'textarea']);

        $this->command->info("Updated reason-type fields to 'textarea' in all ledgers for better long-form support.");
    }
}

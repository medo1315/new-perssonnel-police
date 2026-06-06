<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;

class UpdateMailLedgersCopybookLabelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Update copybook field label for incoming mail ledger
        LedgerField::where('ledger_id', 'incoming-mail-ledger')
            ->where('key', 'copybookNumber')
            ->update(['label' => 'رقم وصفحة دفتر الكوبيا']);

        // Update copybook field label for outgoing mail ledger
        LedgerField::where('ledger_id', 'outgoing-mail-ledger')
            ->where('key', 'copybookNumber')
            ->update(['label' => 'رقم وصفحة دفتر الكوبيا']);

        $this->command?->info('Mail ledgers copybook field labels updated to "رقم وصفحة دفتر الكوبيا" successfully.');
    }
}

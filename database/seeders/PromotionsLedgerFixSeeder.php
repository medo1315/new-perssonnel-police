<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;
use Illuminate\Support\Facades\DB;

class PromotionsLedgerFixSeeder extends Seeder
{
    /**
     * Add missing fields to the promotions-ledger.
     * Run: php artisan db:seed --class=PromotionsLedgerFixSeeder
     */
    public function run(): void
    {
        $ledgerId = 'promotions-ledger';

        // Add 'workUnit' field if it doesn't already exist
        $exists = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'workUnit')
            ->exists();

        if (!$exists) {
            // Get current max sort_order
            $maxOrder = LedgerField::where('ledger_id', $ledgerId)->max('sort_order') ?? 0;

            LedgerField::create([
                'ledger_id'  => $ledgerId,
                'key'        => 'workUnit',
                'label'      => 'جهة العمل',
                'type'       => 'text',
                'required'   => false,
                'sort_order' => $maxOrder + 1,
            ]);

            $this->command->info('✅ تم إضافة حقل "جهة العمل" إلى دفتر الترقيات.');
        } else {
            $this->command->info('ℹ️  حقل "جهة العمل" موجود بالفعل في دفتر الترقيات.');
        }
    }
}

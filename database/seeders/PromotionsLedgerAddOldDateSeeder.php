<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerField;
use Illuminate\Support\Facades\DB;

class PromotionsLedgerAddOldDateSeeder extends Seeder
{
    /**
     * Add old_promotion_date field to the promotions-ledger.
     * Run: php artisan db:seed --class=PromotionsLedgerAddOldDateSeeder
     */
    public function run(): void
    {
        $ledgerId = 'promotions-ledger';

        // Add 'old_promotion_date' field if it doesn't already exist
        $exists = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'old_promotion_date')
            ->exists();

        if (!$exists) {
            // Get current max sort_order
            $maxOrder = LedgerField::where('ledger_id', $ledgerId)->max('sort_order') ?? 0;

            LedgerField::create([
                'ledger_id'  => $ledgerId,
                'key'        => 'old_promotion_date',
                'label'      => 'تاريخ الترقية السابق',
                'type'       => 'date',
                'required'   => false,
                'sort_order' => $maxOrder + 1,
            ]);

            $this->command->info('✅ تم إضافة حقل "تاريخ الترقية السابق" إلى دفتر الترقيات.');
        } else {
            $this->command->info('ℹ️  حقل "تاريخ الترقية السابق" موجود بالفعل في دفتر الترقيات.');
        }
    }
}

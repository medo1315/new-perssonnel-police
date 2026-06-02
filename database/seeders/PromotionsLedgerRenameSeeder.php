<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;

class PromotionsLedgerRenameSeeder extends Seeder
{
    /**
     * Rename promotions-ledger from "سجل الترقيات (تحديث الرتب)" to "سجل الترقيات (تحديث الدرجات)"
     * Run: php artisan db:seed --class=PromotionsLedgerRenameSeeder
     */
    public function run(): void
    {
        $updated = LedgerDefinition::where('id', 'promotions-ledger')
            ->update([
                'name' => 'سجل الترقيات (تحديث الدرجات)',
            ]);

        if ($updated) {
            $this->command->info('✅ تم تحديث اسم دفتر الترقيات بنجاح.');
        } else {
            $this->command->warn('⚠️  لم يتم العثور على دفتر الترقيات أو الاسم مُحدَّث بالفعل.');
        }
    }
}

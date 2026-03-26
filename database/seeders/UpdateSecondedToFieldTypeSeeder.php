<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UpdateSecondedToFieldTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ledgerIds = [
            'internal-delegation-ledger',
            'external-delegation-ledger',
            'foreign-ministry-secondment-ledger'
        ];

        DB::table('ledger_fields')
            ->whereIn('ledger_id', $ledgerIds)
            ->where('key', 'delegatedUnit')
            ->update(['type' => 'default-sub-departments-select']);
        DB::table('ledger_fields')
            ->whereIn('ledger_id', $ledgerIds)
            ->whereIn('key', ['departureDate', 'returnDate'])
            ->delete();
        $this->command->info('Updated delegatedUnit field type to default-sub-departments-select for secondment ledgers.');
    }
}

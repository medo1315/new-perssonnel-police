<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('ledger_fields')
            ->where('key', 'decisionDate')
            ->whereIn('ledger_id', [
                'internal-delegation-ledger',
                'external-delegation-ledger',
                'foreign-ministry-secondment-ledger'
            ])
            ->update(['label' => 'تاريخ القرار']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('ledger_fields')
            ->where('key', 'decisionDate')
            ->whereIn('ledger_id', [
                'internal-delegation-ledger',
                'external-delegation-ledger',
                'foreign-ministry-secondment-ledger'
            ])
            ->update(['label' => 'تاريخه']);
    }
};

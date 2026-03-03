<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ledger_entry_values', function (Blueprint $table) {
            // Composite index covering the most common join pattern in status queries
            $table->index(['entry_id', 'field_id', 'value_date'], 'lev_entry_field_date_idx');
        });
    }

    public function down(): void
    {
        Schema::table('ledger_entry_values', function (Blueprint $table) {
            $table->dropIndex('lev_entry_field_date_idx');
        });
    }
};

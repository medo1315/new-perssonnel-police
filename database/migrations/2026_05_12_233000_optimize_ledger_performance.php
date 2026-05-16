<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Add indexes to ledger_entry_values for faster lookups
        Schema::table('ledger_entry_values', function (Blueprint $table) {
            if (!Schema::hasColumn('ledger_entry_values', 'entry_id') || !Schema::hasColumn('ledger_entry_values', 'field_id')) return;
            
            // Check if index exists before adding (using raw query for compatibility)
            $existingIndexes = collect(DB::select("SHOW INDEX FROM ledger_entry_values"))->pluck('Key_name')->toArray();

            if (!in_array('idx_entry_field', $existingIndexes)) {
                $table->index(['entry_id', 'field_id'], 'idx_entry_field');
            }
            
            if (!in_array('ledger_entry_values_value_date_index', $existingIndexes)) {
                $table->index('value_date');
            }
        });

        // 2. Add performance indexes to ledger_entries
        Schema::table('ledger_entries', function (Blueprint $table) {
            $existingIndexes = collect(DB::select("SHOW INDEX FROM ledger_entries"))->pluck('Key_name')->toArray();

            if (!in_array('ledger_entries_ledger_id_is_archived_index', $existingIndexes)) {
                $table->index(['ledger_id', 'is_archived']);
            }
            if (!in_array('ledger_entries_serial_number_index', $existingIndexes)) {
                $table->index('serial_number');
            }
            
            // 3. Add static status field for caching active/archive status (Req #4)
            if (!Schema::hasColumn('ledger_entries', 'current_status')) {
                $table->string('current_status', 20)->nullable()->index(); // 'active', 'archive'
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('ledger_entry_values', function (Blueprint $table) {
            $table->dropIndex('idx_entry_field');
            $table->dropIndex(['value_date']);
        });

        Schema::table('ledger_entries', function (Blueprint $table) {
            $table->dropIndex(['ledger_id', 'is_archived']);
            $table->dropIndex(['serial_number']);
            $table->dropColumn('current_status');
        });
    }
};

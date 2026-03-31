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
        Schema::table('ledger_entry_values', function (Blueprint $table) {
            $table->dropIndex(['field_id', 'value_string']);
            $table->text('value_string')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('ledger_entry_values', function (Blueprint $table) {
            $table->string('value_string')->nullable()->change();
            $table->index(['field_id', 'value_string']);
        });
    }
};

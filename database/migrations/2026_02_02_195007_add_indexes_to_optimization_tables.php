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
        Schema::table('personnel', function (Blueprint $table) {
            $table->index('name');
            $table->index('rank_id');
            $table->index('department_id');
            $table->index('sub_department_id');
        });

        Schema::table('ledger_definitions', function (Blueprint $table) {
            $table->index('category');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('personnel', function (Blueprint $table) {
            $table->dropIndex(['name']);
            $table->dropIndex(['rank_id']);
            $table->dropIndex(['department_id']);
            $table->dropIndex(['sub_department_id']);
        });

        Schema::table('ledger_definitions', function (Blueprint $table) {
            $table->dropIndex(['category']);
        });
    }
};

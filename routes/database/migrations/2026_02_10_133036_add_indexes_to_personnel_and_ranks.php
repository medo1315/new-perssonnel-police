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
            $table->index('police_number');
            $table->index('hire_date');
            $table->index('last_promotion_date');
        });

        Schema::table('ranks', function (Blueprint $table) {
            $table->index(['rank_category_id', 'order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('personnel', function (Blueprint $table) {
            $table->dropIndex(['police_number']);
            $table->dropIndex(['hire_date']);
            $table->dropIndex(['last_promotion_date']);
        });

        Schema::table('ranks', function (Blueprint $table) {
            $table->dropIndex(['rank_category_id', 'order']);
        });
    }
};

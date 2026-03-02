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
        Schema::table('ranks', function (Blueprint $table) {
            $table->integer('order')->default(0)->after('rank_category_id');
        });

        Schema::table('rank_categories', function (Blueprint $table) {
            $table->integer('order')->default(0)->after('title');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('ranks', function (Blueprint $table) {
            $table->dropColumn('order');
        });

        Schema::table('rank_categories', function (Blueprint $table) {
            $table->dropColumn('order');
        });
    }
};

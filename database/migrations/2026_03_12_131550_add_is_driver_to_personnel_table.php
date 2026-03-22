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
            $table->boolean('is_driver')->default(false)->after('license_expiry_date');
        });

        // Update existing drivers
        \DB::table('personnel')
            ->whereNotNull('license_start_date')
            ->orWhereNotNull('license_expiry_date')
            ->update(['is_driver' => true]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('personnel', function (Blueprint $table) {
            $table->dropColumn('is_driver');
        });
    }
};

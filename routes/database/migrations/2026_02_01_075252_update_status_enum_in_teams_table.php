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
        DB::statement("ALTER TABLE teams MODIFY COLUMN status ENUM('active', 'completed', 'archived') NOT NULL DEFAULT 'active'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // We cannot easily revert if there are 'completed' rows, but we can try to revert the schema definition.
        // Warning: This might fail or truncate data if there are 'completed' status rows.
        DB::statement("ALTER TABLE teams MODIFY COLUMN status ENUM('active', 'archived') NOT NULL DEFAULT 'active'");
    }
};

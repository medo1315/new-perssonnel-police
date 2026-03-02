<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ledger_entries', function (Blueprint $table) {
            $table->id();

            $table->string('ledger_id');  // دفتر ايه
            $table->unsignedBigInteger('person_id')->nullable();  // اختياري دلوقتي
            $table->unsignedInteger('serial_number')->nullable();  // "م"

            $table->timestamps();

            $table
                ->foreign('ledger_id')
                ->references('id')
                ->on('ledger_definitions')
                ->cascadeOnDelete();

            $table->index(['ledger_id', 'person_id']);
            $table->index(['ledger_id', 'serial_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ledger_entries');
    }
};

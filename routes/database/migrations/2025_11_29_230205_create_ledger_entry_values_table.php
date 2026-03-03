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
        Schema::create('ledger_entry_values', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('entry_id');
            $table->unsignedBigInteger('field_id');

            $table->string('value_string')->nullable();
            $table->decimal('value_number', 15, 4)->nullable();
            $table->date('value_date')->nullable();
            $table->boolean('value_boolean')->nullable();
            $table->json('value_json')->nullable();

            $table->timestamps();

            $table
                ->foreign('entry_id')
                ->references('id')
                ->on('ledger_entries')
                ->cascadeOnDelete();

            $table
                ->foreign('field_id')
                ->references('id')
                ->on('ledger_fields')
                ->cascadeOnDelete();

            $table->index(['field_id', 'value_string']);
            $table->index(['field_id', 'value_number']);
            $table->index(['field_id', 'value_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ledger_entry_values');
    }
};

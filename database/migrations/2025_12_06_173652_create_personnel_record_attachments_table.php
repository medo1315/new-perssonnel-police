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
        Schema::create('personnel_record_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('personnel_record_id')->constrained('personnel_records')->cascadeOnDelete();
            $table->string('file_name');
            $table->string('stored_name');
            $table->string('file_type');
            $table->integer('file_size');
            $table->string('file_url');
            $table->integer('compressed_size');
            $table->enum('is_compressed',['true','false']);
            $table->string('storage_path');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('personnel_record_attachments');
    }
};

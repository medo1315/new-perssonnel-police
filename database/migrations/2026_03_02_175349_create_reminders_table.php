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
        // Schema::create('reminders', function (Blueprint $table) {
        //     $table->id();
        //     $table->foreignId('user_id')->constrained()->onDelete('cascade');
        //     $table->foreignId('person_id')->nullable()->constrained('personnel')->onDelete('cascade');
        //     $table->string('title');
        //     $table->text('description')->nullable();
        //     $table->dateTime('remind_at');
        //     $table->enum('frequency', ['once', 'daily', 'weekly', 'monthly', 'yearly'])->default('once');
        //     $table->boolean('is_active')->default(true);
        //     $table->dateTime('last_notified_at')->nullable();
        //     $table->string('related_model_type')->nullable();
        //     $table->unsignedBigInteger('related_model_id')->nullable();
        //     $table->timestamps();
        // });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reminders');
    }
};

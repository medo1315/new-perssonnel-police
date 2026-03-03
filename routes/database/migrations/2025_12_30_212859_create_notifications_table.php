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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['info', 'warning', 'success', 'error']);
            $table->string('title');
            $table->text('message');
            $table->string('category', 50); // personnel, alert, etc.
            $table->boolean('read')->default(false);
            $table->unsignedBigInteger('user_id')->nullable(); // Target user (optional)
            $table->unsignedBigInteger('actor_id')->nullable(); // User who triggered the event
            $table->string('related_model_type', 100)->nullable();
            $table->unsignedBigInteger('related_model_id')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
            
            $table->index(['user_id', 'read']);
            $table->index('created_at');
            $table->index('category');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};

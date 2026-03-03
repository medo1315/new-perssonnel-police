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
            // Make rank_id nullable
            $table->foreignId('rank_id')->nullable()->change();
            
            // Make police_number nullable and remove unique constraint
            $table->dropUnique(['police_number']);
            $table->string('police_number')->nullable()->change();
            
            // Make birth_date and hire_date nullable
            $table->date('birth_date')->nullable()->change();
            $table->date('hire_date')->nullable()->change();
            
            // Make department_id nullable
            $table->foreignId('department_id')->nullable()->change();
            
            // Make national_id nullable and remove unique constraint
            $table->dropUnique(['national_id']);
            $table->string('national_id')->nullable()->change();
            
            // Make gender, religion, marital_status nullable
            $table->string('gender')->nullable()->change();
            $table->string('religion')->nullable()->change();
            $table->string('marital_status')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('personnel', function (Blueprint $table) {
            // Revert changes
            $table->foreignId('rank_id')->nullable(false)->change();
            $table->string('police_number')->nullable(false)->unique()->change();
            $table->date('birth_date')->nullable(false)->change();
            $table->date('hire_date')->nullable(false)->change();
            $table->foreignId('department_id')->nullable(false)->change();
            $table->string('national_id')->nullable(false)->unique()->change();
            $table->enum('gender', ['male', 'female'])->default('male')->change();
            $table->enum('religion', ['muslim', 'christian'])->default('muslim')->change();
            $table->enum('marital_status', ['single', 'married', 'married_with_dependents'])->default('single')->change();
        });
    }
};

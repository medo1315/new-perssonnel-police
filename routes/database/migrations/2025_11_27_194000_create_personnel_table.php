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
        Schema::create('personnel', function (Blueprint $table) {
            $table->id();
            
            // Basic Info
            $table->string('name');
            $table->foreignId('rank_id')->constrained('ranks');
            $table->string('police_number')->unique();
            $table->date('birth_date');
            $table->date('hire_date');
            $table->string('image')->nullable();
            
            // Job Info
            $table->string('assigned_work')->nullable();
            $table->foreignId('department_id')->constrained('departments');
            $table->foreignId('sub_department_id')->nullable()->constrained('sub_departments');
            $table->boolean('officer_candidate_nominee')->default(false);
            $table->string('batch_number')->nullable();
            $table->string('seniority_order')->nullable();
            $table->integer('seniority_graduation_year')->nullable();
            $table->string('seniority_additional_field')->nullable();
            $table->string('insurance_number')->nullable();
            $table->date('confirmation_decision_date')->nullable();
            $table->boolean('first_extension')->default(false);
            $table->boolean('second_extension')->default(false);
            $table->date('confirmation_date_after_extension')->nullable();
            $table->boolean('military_trustees')->default(false);
            $table->date('trustees_appointment')->nullable();
            $table->string('trustees_batch_number')->nullable();
            $table->string('trustees_seniority_order')->nullable();
            $table->integer('trustees_seniority_graduation_year')->nullable();
            $table->string('trustees_seniority_additional_field')->nullable();
            $table->date('trustees_confirmation_date')->nullable();
            $table->boolean('trustees_first_extension')->default(false);
            $table->boolean('trustees_second_extension')->default(false);
            $table->date('trustees_confirmation_after_extension')->nullable();
            $table->text('job_notes')->nullable();
            
            // Personal Info
            $table->string('national_id')->unique();
            $table->string('mother_name')->nullable();
            $table->string('birth_place')->nullable();
            $table->foreignId('governorate_id')->nullable()->constrained('governates');
            $table->enum('gender', ['male', 'female'])->default('male');
            $table->enum('religion', ['muslim', 'christian'])->default('muslim');
            $table->enum('marital_status', ['single', 'married', 'married_with_dependents'])->default('single');
            $table->integer('children_count')->default(0);
            $table->string('phone1')->nullable();
            $table->string('phone2')->nullable();
            $table->string('blood_type')->nullable();
            $table->text('detailed_address')->nullable();
            $table->string('id_card_image')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('personnel');
    }
};

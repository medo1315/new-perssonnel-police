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
        Schema::create('ledger_fields', function (Blueprint $table) {
            $table->id();
            $table->string('ledger_id', 191)->charset('utf8')->collation('utf8_unicode_ci');  // تقليل الطول مع charset مناسب
            $table->string('key', 100)->charset('utf8')->collation('utf8_unicode_ci');  // تحديد طول أقصى 100 حرف مع charset مناسب
            $table->string('label');
            $table->string('type');  // text, number, date, textarea, select ...
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('required')->default(false);
            $table->timestamps();

            $table
                ->foreign('ledger_id')
                ->references('id')
                ->on('ledger_definitions')
                ->cascadeOnDelete();

            $table->unique(['ledger_id', 'key']);  // مفيش field مكرر بنفس الاسم في نفس الدفتر
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ledger_fields');
    }
};

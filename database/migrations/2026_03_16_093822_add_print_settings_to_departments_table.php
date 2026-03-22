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
        Schema::table('departments', function (Blueprint $table) {
            $table->string('header_right_type')->default('image')->after('default');
            $table->string('header_right_content')->nullable()->after('header_right_type');
            $table->string('header_left_type')->default('image')->after('header_right_content');
            $table->string('header_left_content')->nullable()->after('header_left_type');
            $table->string('header_center_text')->nullable()->after('header_left_content');
            $table->text('footer_text')->nullable()->after('header_center_text');
            $table->json('signatures')->nullable()->after('footer_text');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('departments', function (Blueprint $table) {
            $table->dropColumn([
                'header_right_type',
                'header_right_content',
                'header_left_type',
                'header_left_content',
                'header_center_text',
                'footer_text',
                'signatures'
            ]);
        });
    }
};

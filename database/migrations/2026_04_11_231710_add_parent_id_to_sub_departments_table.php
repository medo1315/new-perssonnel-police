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
        if (! Schema::hasTable('sub_departments')) {
            return;
        }

        if (! Schema::hasColumn('sub_departments', 'parent_id')) {
            Schema::table('sub_departments', function (Blueprint $table) {
                $table->foreignId('parent_id')->nullable()->after('department_id')->constrained('sub_departments')->nullOnDelete()->index();
            });

            return;
        }

        if (! Schema::hasIndex('sub_departments', ['parent_id'])) {
            Schema::table('sub_departments', function (Blueprint $table) {
                $table->index('parent_id');
            });
        }

        if ($this->parentForeignKeyName() === null) {
            Schema::table('sub_departments', function (Blueprint $table) {
                $table->foreign('parent_id')->references('id')->on('sub_departments')->nullOnDelete();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('sub_departments') || ! Schema::hasColumn('sub_departments', 'parent_id')) {
            return;
        }

        $foreignKeyName = $this->parentForeignKeyName();

        Schema::table('sub_departments', function (Blueprint $table) use ($foreignKeyName) {
            if ($foreignKeyName !== null) {
                $table->dropForeign($foreignKeyName);
            }

            $table->dropColumn('parent_id');
        });
    }

    private function parentForeignKeyName(): ?string
    {
        foreach (Schema::getForeignKeys('sub_departments') as $foreignKey) {
            if ($foreignKey['columns'] === ['parent_id']) {
                return $foreignKey['name'];
            }
        }

        return null;
    }
};

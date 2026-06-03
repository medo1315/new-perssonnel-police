<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Index on teams.type — used in whereIn('teams.type', $typeNames)
        Schema::table('teams', function (Blueprint $table) {
            if (!$this->hasIndex('teams', 'teams_type_index')) {
                $table->index('type', 'teams_type_index');
            }
        });

        // Indexes on personnel — used in department_id / sub_department_id filters
        Schema::table('personnel', function (Blueprint $table) {
            if (!$this->hasIndex('personnel', 'personnel_department_id_index')) {
                $table->index('department_id', 'personnel_department_id_index');
            }
            if (!$this->hasIndex('personnel', 'personnel_sub_department_id_index')) {
                $table->index('sub_department_id', 'personnel_sub_department_id_index');
            }
            // Composite index for filtering + ordering
            if (!$this->hasIndex('personnel', 'personnel_dept_rank_name_index')) {
                $table->index(['department_id', 'rank_id', 'name'], 'personnel_dept_rank_name_index');
            }
        });

        // Indexes on team_personnel pivot — used in whereHas('teams', ...)
        Schema::table('team_personnel', function (Blueprint $table) {
            if (!$this->hasIndex('team_personnel', 'tp_personnel_id_index')) {
                $table->index('personnel_id', 'tp_personnel_id_index');
            }
            if (!$this->hasIndex('team_personnel', 'tp_team_id_index')) {
                $table->index('team_id', 'tp_team_id_index');
            }
        });
    }

    public function down(): void
    {
        Schema::table('teams', function (Blueprint $table) {
            $table->dropIndex('teams_type_index');
        });

        Schema::table('personnel', function (Blueprint $table) {
            $table->dropIndex('personnel_department_id_index');
            $table->dropIndex('personnel_sub_department_id_index');
            $table->dropIndex('personnel_dept_rank_name_index');
        });

        Schema::table('team_personnel', function (Blueprint $table) {
            $table->dropIndex('tp_personnel_id_index');
            $table->dropIndex('tp_team_id_index');
        });
    }

    private function hasIndex(string $table, string $indexName): bool
    {
        $indexes = \DB::select("SHOW INDEX FROM `{$table}` WHERE Key_name = ?", [$indexName]);
        return !empty($indexes);
    }
};

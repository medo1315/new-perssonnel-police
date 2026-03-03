<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Department;
use Illuminate\Support\Facades\DB;

class DepartmentsFromExcelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $departments = [
            'السائقين',
            'الامن',
            'إ.التدريب',
            'المركز الرابع',
            'الحملة',
            'المركز الاول',
            'المعهد',
            'الاشغال',
            'الاتصال',
            'السجن',
            'المطبخ',
            'المالية',
            'ش.إدارية',
            'التجنيد',
            'المركز الثانى',
            'الفرن',
            'السلاح',
            'العهده',
            'المركز الثالث',
            'الوكلاء',
            'المركز الخامس',
            'انتداب',
            'انتداب الكهرباء',
            'العلاقات',
            'ش.ضباط',
            'المدير',
        ];

        $this->command->info("Creating departments from Excel data...");
        $created = 0;
        $skipped = 0;

        foreach ($departments as $deptName) {
            $existing = Department::where('name', $deptName)->first();
            
            if ($existing) {
                $this->command->warn("Department already exists: $deptName");
                $skipped++;
                continue;
            }

            Department::create([
                'name' => $deptName,
                'default' => false,
            ]);

            $created++;
        }

        $this->command->info("Departments created: $created");
        $this->command->info("Departments skipped: $skipped");
    }
}

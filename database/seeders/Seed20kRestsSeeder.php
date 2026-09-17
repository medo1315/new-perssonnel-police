<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Personnel;
use App\Models\Rank;
use App\Models\RankCategory;
use App\Models\SubDepartment;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class Seed20kRestsSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ensure default department exists
        $department = Department::where('default', true)->first();
        if (!$department) {
            $department = Department::create([
                'name' => 'الجهة الرئيسية العامة',
                'default' => true,
            ]);
        }
        $defaultDeptId = $department->id;

        // 2. Ensure sub-departments exist
        $subDepts = SubDepartment::where('department_id', $defaultDeptId)->get();
        if ($subDepts->isEmpty()) {
            $subDeptNames = ['كتيبة الأولى', 'كتيبة الثانية', 'سرية التدخل السريع', 'إدارة العمليات', 'قسم الدعم الفني'];
            foreach ($subDeptNames as $name) {
                SubDepartment::create([
                    'department_id' => $defaultDeptId,
                    'name' => $name,
                ]);
            }
            $subDepts = SubDepartment::where('department_id', $defaultDeptId)->get();
        }
        $subDeptIds = $subDepts->pluck('id')->toArray();

        // 3. Ensure ranks exist
        $rank = Rank::first();
        if (!$rank) {
            $category = RankCategory::create(['title' => 'الأفراد', 'order' => 1, 'icon' => 'user', 'color' => 'blue']);
            $ranks = ['عريف', 'رقيب', 'رقيب أول', 'مساعد', 'مساعد أول'];
            foreach ($ranks as $index => $title) {
                Rank::create([
                    'title' => $title,
                    'rank_category_id' => $category->id,
                    'order' => $index + 1,
                    'icon' => 'user',
                    'color' => 'blue',
                ]);
            }
        }
        $rankIds = Rank::pluck('id')->toArray();

        // 4. Ensure personnel exist
        $personnelIds = Personnel::pluck('id')->toArray();
        if (count($personnelIds) < 50) {
            if (isset($this->command)) {
                $this->command->info("Creating sample personnel for testing...");
            }
            $firstNames = ['محمد', 'أحمد', 'محمود', 'علي', 'حسين', 'حسن', 'عبدالله', 'إبراهيم', 'مصطفى', 'خالد', 'عمر', 'طارق', 'وليد', 'ياسر', 'هشام'];
            $fatherNames = ['السيد', 'عبدالرحمن', 'فتحي', 'فاروق', 'كامل', 'توفيق', 'مجدي', 'سامي', 'صلاح', 'صبري'];
            $lastNames = ['أحمد', 'علي', 'ابراهيم', 'مصطفى', 'الشريف', 'النجار', 'الحسيني', 'سعيد', 'رضا'];

            $newPersonnel = [];
            $now = now()->toDateTimeString();

            for ($p = 1; $p <= 200; $p++) {
                $name = $firstNames[array_rand($firstNames)] . ' ' . $fatherNames[array_rand($fatherNames)] . ' ' . $lastNames[array_rand($lastNames)];
                $newPersonnel[] = [
                    'department_id' => $defaultDeptId,
                    'sub_department_id' => $subDeptIds[array_rand($subDeptIds)],
                    'rank_id' => $rankIds[array_rand($rankIds)],
                    'name' => $name,
                    'police_number' => rand(100000, 999999),
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            DB::table('personnel')->insert($newPersonnel);
            $personnelIds = Personnel::pluck('id')->toArray();
        }

        $totalToSeed = 20000;
        $chunkSize = 1000;
        $now = now()->toDateTimeString();
        $personnelCount = count($personnelIds);

        if (isset($this->command)) {
            $this->command->info("Seeding {$totalToSeed} rest records for {$personnelCount} personnel...");
        }

        $records = [];
        for ($i = 0; $i < $totalToSeed; $i++) {
            $personId = $personnelIds[array_rand($personnelIds)];

            // Random dates spanning past 2 years and upcoming days
            $startOffsetDays = rand(-730, 30);
            $duration = rand(1, 14);

            $fromDate = Carbon::today()->addDays($startOffsetDays)->format('Y-m-d');
            $toDate = Carbon::parse($fromDate)->addDays($duration - 1)->format('Y-m-d');

            $records[] = [
                'department_id' => $defaultDeptId,
                'personnel_id' => $personId,
                'from_date' => $fromDate,
                'to_date' => $toDate,
                'created_at' => $now,
                'updated_at' => $now,
            ];

            if (count($records) >= $chunkSize) {
                DB::table('rests')->insert($records);
                $records = [];
            }
        }

        if (!empty($records)) {
            DB::table('rests')->insert($records);
        }

        if (isset($this->command)) {
            $this->command->info("Successfully seeded {$totalToSeed} rest records!");
        }
    }
}

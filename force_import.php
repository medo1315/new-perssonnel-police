<?php

require __DIR__ . '/vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use App\Models\Personnel;
use App\Models\Rank;
use App\Models\Department;

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();
$highestRow = $worksheet->getHighestRow();

$ranks = Rank::all()->keyBy('title');
$departments = Department::all()->keyBy('name');

$rankMapping = [
    'أ.ش ثالث' => 'امين شرطة ثالث',
    'أ.ش ثان' => 'امين شرطة ثان',
    'أ.ش أول' => 'امين شرطة اول',
    'أ.ش ممتاز' => 'امين شرطة ممتاز',
    'أ.ش ممتاز أول' => 'امين ممتاز اول',
    'أ.ش ممتاز ثان' => 'امين ممتاز ثان',
    'مساعد ثالث' => 'مساعد شرطة ثالث',
    'مساعد ثان' => 'مساعد شرطة ثان',
    'مساعد أول' => 'مساعد شرطة اول',
    'مساعد ممتاز' => 'مساعد شرطة ممتاز',
    'معاون ثالث' => 'معاون امن ثالث',
    'معاون ثان' => 'معاون امن ثان',
    'معاون أول' => 'معاون امن اول',
    'معاون ممتاز' => 'معاون امن ممتاز',
    'جندى أول' => 'جندي',
    'جندى' => 'جندي',
    'رقيب أول' => 'رقيب أول',
    'رقيب' => 'رقيب',
    'عريف' => 'عريف',
    'مساعد أول' => 'مساعد شرطة اول'
];

echo "Final Comprehensive Import...\n";

$added = 0;
$skipped = 0;

for ($row = 3; $row <= $highestRow; $row++) {
    $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
    $id = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
    $police = trim($worksheet->getCell('D' . $row)->getValue() ?? '');
    
    if (empty($name) || empty($id)) {
        continue;
    }

    // Check if EXACT combination exists
    $exists = Personnel::where('national_id', $id)->exists();
    
    if (!$exists) {
        $rankName = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
        $deptName = trim($worksheet->getCell('O' . $row)->getValue() ?? '');
        
        $mappedRank = $rankMapping[$rankName] ?? $rankName;
        $rank = $ranks->get($mappedRank) ?? $ranks->first(fn($r) => str_contains($r->title, $mappedRank));
        $dept = $departments->get($deptName) ?? $departments->first(fn($d) => str_contains($d->name, $deptName));

        if ($rank && $dept) {
            $birthDateValue = $worksheet->getCell('F' . $row)->getValue();
            $hireDateValue = $worksheet->getCell('G' . $row)->getValue();
            $birthDate = is_numeric($birthDateValue) ? Date::excelToDateTimeObject($birthDateValue)->format('Y-m-d') : null;
            $hireDate = is_numeric($hireDateValue) ? Date::excelToDateTimeObject($hireDateValue)->format('Y-m-d') : null;

            try {
                Personnel::create([
                    'name' => $name,
                    'rank_id' => $rank->id,
                    'police_number' => $police,
                    'national_id' => $id,
                    'birth_date' => $birthDate,
                    'hire_date' => $hireDate,
                    'department_id' => $dept->id,
                    'assigned_work' => trim($worksheet->getCell('R' . $row)->getValue() ?? null),
                    'phone1' => trim($worksheet->getCell('P' . $row)->getValue() ?? null),
                    'detailed_address' => trim($worksheet->getCell('Q' . $row)->getValue() ?? null),
                ]);
                $added++;
                echo "Added Row $row: $name\n";
            } catch (\Exception $e) {
                // If still failing (e.g. police_number duplicate), skip
                $skipped++;
            }
        } else {
            $skipped++;
        }
    }
}

echo "\nSummary:\n";
echo "Successfully added: $added\n";
echo "Total records in DB: " . Personnel::count() . "\n";

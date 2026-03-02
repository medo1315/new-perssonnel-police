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
];

echo "Final Import Process...\n";

$imported = 0;
for ($row = 3; $row <= $highestRow; $row++) {
    $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
    $rankName = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
    $policeNumber = trim($worksheet->getCell('D' . $row)->getValue() ?? '');
    $nationalId = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
    $birthDateValue = $worksheet->getCell('F' . $row)->getValue();
    $hireDateValue = $worksheet->getCell('G' . $row)->getValue();
    $departmentName = trim($worksheet->getCell('O' . $row)->getValue() ?? '');
    $phone = trim($worksheet->getCell('P' . $row)->getValue() ?? '');
    $address = trim($worksheet->getCell('Q' . $row)->getValue() ?? '');
    $assignedWork = trim($worksheet->getCell('R' . $row)->getValue() ?? '');

    if (empty($name) || empty($nationalId)) continue;

    // Check if exists
    $exists = Personnel::where('national_id', $nationalId)
                      ->orWhere('police_number', $policeNumber)
                      ->exists();

    if (!$exists) {
        $mappedRank = $rankMapping[$rankName] ?? $rankName;
        $rank = $ranks->get($mappedRank) ?? $ranks->first(fn($r) => str_contains($r->title, $mappedRank));
        $dept = $departments->get($departmentName) ?? $departments->first(fn($d) => str_contains($d->name, $departmentName));

        if ($rank && $dept) {
            $birthDate = is_numeric($birthDateValue) ? Date::excelToDateTimeObject($birthDateValue)->format('Y-m-d') : null;
            $hireDate = is_numeric($hireDateValue) ? Date::excelToDateTimeObject($hireDateValue)->format('Y-m-d') : null;

            Personnel::create([
                'name' => $name,
                'rank_id' => $rank->id,
                'police_number' => $policeNumber,
                'national_id' => $nationalId,
                'birth_date' => $birthDate,
                'hire_date' => $hireDate,
                'department_id' => $dept->id,
                'assigned_work' => $assignedWork ?: null,
                'phone1' => $phone ?: null,
                'detailed_address' => $address ?: null,
            ]);
            $imported++;
            echo "Imported Row $row: $name\n";
        }
    }
}

echo "\nDone! Total new individuals added: $imported\n";
echo "Total individuals now: " . Personnel::count() . "\n";

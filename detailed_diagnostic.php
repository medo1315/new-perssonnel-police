<?php

require __DIR__ . '/vendor/autoload.php';

use PhpOffice\PhpSpreadsheet\IOFactory;

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();
$highestRow = $worksheet->getHighestRow();

$existingNationalIds = \App\Models\Personnel::pluck('national_id')->toArray();
$existingPoliceNumbers = \App\Models\Personnel::pluck('police_number')->toArray();

$processed = 0;
$emptyRows = 0;
$duplicateInExcel = 0;
$alreadyInDB = 0;
$missingRank = 0;
$missingDept = 0;
$otherError = 0;

$excelIds = [];
$excelPolice = [];

$ranks = \App\Models\Rank::all()->keyBy('title');
$departments = \App\Models\Department::all()->keyBy('name');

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

echo "Detailed Diagnostic:\n";
echo "--------------------\n";

for ($row = 3; $row <= $highestRow; $row++) {
    $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
    $nationalId = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
    $policeNumber = trim($worksheet->getCell('D' . $row)->getValue() ?? '');
    $rankName = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
    $deptName = trim($worksheet->getCell('O' . $row)->getValue() ?? '');

    if (empty($name) || empty($nationalId)) {
        $emptyRows++;
        continue;
    }

    // Check Excel Duplicates
    if (isset($excelIds[$nationalId])) {
        $duplicateInExcel++;
        continue;
    }
    $excelIds[$nationalId] = true;

    // Check DB Duplicates
    if (in_array($nationalId, $existingNationalIds) || in_array($policeNumber, $existingPoliceNumbers)) {
        $alreadyInDB++;
        continue;
    }

    // Check Rank
    $mappedRank = $rankMapping[$rankName] ?? $rankName;
    $rank = $ranks->get($mappedRank);
    if (!$rank) {
        $rank = $ranks->first(function($r) use ($mappedRank) {
            return str_contains($r->title, $mappedRank) || str_contains($mappedRank, $r->title);
        });
    }
    if (!$rank) {
        $missingRank++;
        echo "Row $row: Rank '$rankName' not found.\n";
        continue;
    }

    // Check Dept
    $dept = $departments->get($deptName);
    if (!$dept) {
        $dept = $departments->first(function($d) use ($deptName) {
            return str_contains($d->name, $deptName) || str_contains($deptName, $d->name);
        });
    }
    if (!$dept) {
        $missingDept++;
        echo "Row $row: Dept '$deptName' not found.\n";
        continue;
    }

    $processed++;
}

echo "\nSummary:\n";
echo "Total Rows Checked: " . ($highestRow - 2) . "\n";
echo "Empty/Invalid Rows: $emptyRows\n";
echo "Duplicates in Excel: $duplicateInExcel\n";
echo "Already in Database: $alreadyInDB\n";
echo "Missing Rank Mapping: $missingRank\n";
echo "Missing Dept Mapping: $missingDept\n";
echo "New Personnel Found: $processed\n";

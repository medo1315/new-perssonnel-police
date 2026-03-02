<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "=== Ranks in Database ===\n";
$ranks = \App\Models\Rank::pluck('title')->toArray();
foreach ($ranks as $rank) {
    echo "- $rank\n";
}

echo "\n=== Departments in Database ===\n";
$departments = \App\Models\Department::pluck('name')->toArray();
foreach ($departments as $dept) {
    echo "- $dept\n";
}

echo "\n=== Unique Ranks in Excel ===\n";
use PhpOffice\PhpSpreadsheet\IOFactory;

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();
$highestRow = $worksheet->getHighestRow();

$excelRanks = [];
$excelDepts = [];

for ($row = 3; $row <= $highestRow; $row++) {
    $rank = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
    $dept = trim($worksheet->getCell('O' . $row)->getValue() ?? '');
    
    if (!empty($rank)) {
        $excelRanks[$rank] = true;
    }
    if (!empty($dept)) {
        $excelDepts[$dept] = true;
    }
}

foreach (array_keys($excelRanks) as $rank) {
    echo "- $rank\n";
}

echo "\n=== Unique Departments in Excel ===\n";
foreach (array_keys($excelDepts) as $dept) {
    echo "- $dept\n";
}

<?php

require __DIR__ . '/vendor/autoload.php';

use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();
$highestRow = $worksheet->getHighestRow();

echo "Total rows in Excel: $highestRow\n";
echo "Data rows (excluding headers): " . ($highestRow - 2) . "\n\n";

// Get existing personnel
$existingNationalIds = \App\Models\Personnel::pluck('national_id')->toArray();
$existingPoliceNumbers = \App\Models\Personnel::pluck('police_number')->toArray();

echo "Existing personnel in DB: " . count($existingNationalIds) . "\n\n";

// Check for missing personnel
$missing = [];
$duplicates = [];

for ($row = 3; $row <= $highestRow; $row++) {
    $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
    $nationalId = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
    $policeNumber = trim($worksheet->getCell('D' . $row)->getValue() ?? '');
    
    if (empty($name) || empty($nationalId)) {
        continue;
    }
    
    if (!in_array($nationalId, $existingNationalIds) && !in_array($policeNumber, $existingPoliceNumbers)) {
        $rankName = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
        $deptName = trim($worksheet->getCell('O' . $row)->getValue() ?? '');
        $missing[] = "Row $row: $name | Rank: $rankName | Dept: $deptName | ID: $nationalId";
    }
}

echo "Missing personnel: " . count($missing) . "\n\n";

if (count($missing) > 0) {
    echo "List of missing personnel:\n";
    foreach ($missing as $m) {
        echo "$m\n";
    }
}

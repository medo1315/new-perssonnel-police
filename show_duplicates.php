<?php

require __DIR__ . '/vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();
$highestRow = $worksheet->getHighestRow();

$nationalIds = [];
$duplicates = [];

echo "Scanning for duplicates in Excel...\n";

for ($row = 3; $row <= $highestRow; $row++) {
    $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
    $id = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
    
    if (empty($id)) continue;
    
    if (isset($nationalIds[$id])) {
        $duplicates[] = [
            'row' => $row,
            'name' => $name,
            'id' => $id,
            'original_row' => $nationalIds[$id]
        ];
    } else {
        $nationalIds[$id] = $row;
    }
}

if (count($duplicates) > 0) {
    echo "\nFound " . count($duplicates) . " duplicate rows in Excel:\n";
    foreach ($duplicates as $d) {
        echo "- Row {$d['row']}: {$d['name']} (Same ID as Row {$d['original_row']})\n";
    }
} else {
    echo "\nNo duplicates found in Excel based on National ID.\n";
}

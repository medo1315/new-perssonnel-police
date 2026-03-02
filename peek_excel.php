<?php
require __DIR__ . '/vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();

echo "Header Row (Row 2):\n";
for ($col = 'A'; $col <= 'Z'; $col++) {
    $val = $worksheet->getCell($col . '2')->getValue();
    if ($val) echo "$col: $val\n";
}

echo "\nData Row (Row 3):\n";
for ($col = 'A'; $col <= 'Z'; $col++) {
    $val = $worksheet->getCell($col . '3')->getValue();
    echo "$col: $val\n";
}

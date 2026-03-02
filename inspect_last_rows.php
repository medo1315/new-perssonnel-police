<?php

require __DIR__ . '/vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();
$highestRow = $worksheet->getHighestRow();

echo "Inspecting last rows (362 to $highestRow):\n";
echo "------------------------------------------\n";

for ($row = 362; $row <= $highestRow; $row++) {
    $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
    $id = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
    echo "Row $row: Name: '$name' | ID: '$id'\n";
}

<?php
require __DIR__ . '/vendor/autoload.php';

use PhpOffice\PhpSpreadsheet\IOFactory;

try {
    $filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
    
    echo "Reading Excel file...\n";
    $spreadsheet = IOFactory::load($filePath);
    $worksheet = $spreadsheet->getActiveSheet();
    
    // Get highest row and column
    $highestRow = $worksheet->getHighestRow();
    $highestColumn = $worksheet->getHighestColumn();
    
    echo "Total Rows: $highestRow\n";
    echo "Highest Column: $highestColumn\n\n";
    
    // Display first 20 rows
    echo "First 20 rows:\n";
    echo str_repeat("=", 100) . "\n";
    
    for ($row = 1; $row <= min(20, $highestRow); $row++) {
        echo "Row $row: ";
        $rowData = [];
        for ($col = 'A'; $col <= $highestColumn; $col++) {
            $value = $worksheet->getCell($col . $row)->getValue();
            if ($value !== null && $value !== '') {
                $rowData[] = "$col: $value";
            }
        }
        echo implode(' | ', $rowData) . "\n";
    }
    
    echo "\n" . str_repeat("=", 100) . "\n";
    echo "Column Headers (Row 1):\n";
    for ($col = 'A'; $col <= $highestColumn; $col++) {
        $value = $worksheet->getCell($col . '1')->getValue();
        if ($value !== null && $value !== '') {
            echo "$col: $value\n";
        }
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

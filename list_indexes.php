<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "Indexes on personnel table:\n";
$indexes = DB::select('SHOW INDEX FROM personnel');
foreach ($indexes as $index) {
    echo "Key_name: " . $index->Key_name . " | Column_name: " . $index->Column_name . " | Non_unique: " . $index->Non_unique . PHP_EOL;
}

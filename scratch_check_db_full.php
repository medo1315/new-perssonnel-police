<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;

$tables = ['ranks', 'departments', 'sub_departments'];
foreach ($tables as $table) {
    try {
        $columns = Schema::getColumnListing($table);
        echo "Table $table: " . implode(', ', $columns) . "\n";
    } catch (\Exception $e) {
        echo "Table $table Error: " . $e->getMessage() . "\n";
    }
}

<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Personnel;

echo "--- Personnel Data Verification ---\n";
echo "Total Records: " . Personnel::count() . "\n";
echo "Records with excel_m: " . Personnel::whereNotNull('excel_m')->where('excel_m', '!=', '')->count() . "\n";

echo "\nSample Records (First 5):\n";
$samples = Personnel::orderBy('id')->limit(5)->get();
foreach ($samples as $person) {
    echo "ID: {$person->id} | excel_m: {$person->excel_m} | Name: {$person->name}\n";
}

echo "\n--- End of Verification ---\n";

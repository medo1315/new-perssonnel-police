<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$total = \App\Models\Personnel::count();
echo "Total Records: $total\n";

$uniqueIDs = \App\Models\Personnel::whereNotNull('national_id')->distinct('national_id')->count();
echo "Unique National IDs: $uniqueIDs\n";

$uniquePolice = \App\Models\Personnel::whereNotNull('police_number')->distinct('police_number')->count();
echo "Unique Police Numbers: $uniquePolice\n";

$nullIDs = \App\Models\Personnel::whereNull('national_id')->count();
echo "Null National IDs: $nullIDs\n";

$nullPolice = \App\Models\Personnel::whereNull('police_number')->count();
echo "Null Police Numbers: $nullPolice\n";

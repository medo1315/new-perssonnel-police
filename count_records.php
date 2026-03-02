<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$count = \App\Models\Personnel::count();
echo "Total Personnel in Database: $count\n";

$departments = \App\Models\Department::count();
echo "Total Departments: $departments\n";

$ranks = \App\Models\Rank::count();
echo "Total Ranks: $ranks\n";

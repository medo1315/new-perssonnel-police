<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$personnel = \App\Models\Personnel::limit(5)->get();
foreach ($personnel as $p) {
    echo "ID: {$p->id} | Excel M: {$p->excel_m} | Name: {$p->name}\n";
}

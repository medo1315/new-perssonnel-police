<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$governates = \App\Models\Governate::all();
foreach ($governates as $g) {
    echo $g->id . ': ' . $g->governate_name . "\n";
}

<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

echo "Checking ledger_entries columns:\n";
$columns = Schema::getColumnListing('ledger_entries');
print_r($columns);

echo "\nChecking personnel columns:\n";
$columnsP = Schema::getColumnListing('personnel');
print_r($columnsP);

<?php

use App\Models\LedgerDefinition;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$ledgers = LedgerDefinition::where('name', 'like', '%أجازة%')
    ->orWhere('name', 'like', '%راحة%')
    ->orWhere('name', 'like', '%مرضية%')
    ->orWhere('name', 'like', '%بدل%')
    ->get();

foreach ($ledgers as $ledger) {
    echo "ID: " . $ledger->id . "\n";
    echo "Name: " . $ledger->name . "\n";
    echo "-------------------\n";
}

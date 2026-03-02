<?php

use App\Models\LedgerDefinition;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$ledgers = LedgerDefinition::all();

foreach ($ledgers as $ledger) {
    echo $ledger->id . "\n";
}

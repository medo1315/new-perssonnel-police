<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerField;

$fields = LedgerField::where('ledger_id', 'secret-observation-ledger')->get();
foreach ($fields as $f) {
    echo $f->key . " (" . $f->type . ") => " . $f->name . "\n";
}

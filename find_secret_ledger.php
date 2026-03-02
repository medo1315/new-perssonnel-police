<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerDefinition;

$ledgers = LedgerDefinition::all();
foreach ($ledgers as $l) {
    if (str_contains($l->name, 'الملاحظة') || str_contains($l->name, 'سرية')) {
        echo $l->id . " => " . $l->name . "\n";
    }
}

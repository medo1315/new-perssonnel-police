<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

foreach (App\Models\LedgerDefinition::all() as $l) {
    $keys = $l->fields->pluck('key')->toArray();
    if (in_array('fromDate', $keys) && in_array('toDate', $keys)) {
        echo $l->id . " -> " . $l->name . "\n";
    }
}

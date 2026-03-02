<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

foreach (App\Models\LedgerDefinition::all() as $l) {
    if (str_contains($l->name, 'أجازة') || str_contains($l->name, 'اجازة') || str_contains($l->name, 'راحة')) {
        echo $l->id . " -> " . $l->name . "\n";
    }
}

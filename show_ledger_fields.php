<?php

use App\Models\LedgerDefinition;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$ledger = LedgerDefinition::with('fields')->find('sick-leave-ledger');

if ($ledger) {
    echo "Ledger: " . $ledger->name . "\n";
    foreach ($ledger->fields as $field) {
        echo "Field: " . $field->name . " | Key: " . $field->key . " | Type: " . $field->type . "\n";
    }
} else {
    echo "Ledger not found.\n";
}

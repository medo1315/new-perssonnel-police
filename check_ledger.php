<?php
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$ledger = LedgerDefinition::where('id', 'cultural-parade-ledger')->first();
if (!$ledger) {
    echo "Ledger not found\n";
    exit;
}

echo "Fields for Cultural Parade Ledger:\n";
foreach ($ledger->fields as $field) {
    echo "- ID: {$field->id}, Key: {$field->key}, Label: {$field->label}\n";
}

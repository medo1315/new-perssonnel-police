<?php
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$ledger = LedgerDefinition::where('id', 'cultural-parade-ledger')->first();
if ($ledger) {
    echo "Found ledger: {$ledger->name}\n";
    $field = $ledger->fields()->where('key', 'fullName')->first();
    if ($field) {
        echo "Deleting field: {$field->label} (ID: {$field->id})\n";
        $field->delete();
        echo "Deleted successfully.\n";
    } else {
        echo "Field 'fullName' not found for this ledger.\n";
    }
} else {
    echo "Ledger 'cultural-parade-ledger' not found.\n";
}

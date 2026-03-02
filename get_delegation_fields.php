<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerField;

$ledgers = ['internal-delegation-ledger', 'external-delegation-ledger'];
$data = [];

foreach ($ledgers as $id) {
    $data[$id] = LedgerField::where('ledger_id', $id)->get(['key', 'label', 'type'])->toArray();
}

echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n";

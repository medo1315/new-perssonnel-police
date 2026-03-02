<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerField;
use Illuminate\Support\Facades\DB;

$ledgerId = 'secret-observation-ledger';

// Add decisionNumber and decisionDate if they don't exist
$fields = [
    [
        'ledger_id' => $ledgerId,
        'key' => 'decisionNumber',
        'label' => 'رقم القرار',
        'type' => 'text',
        'sort_order' => 10,
        'required' => false,
    ],
    [
        'ledger_id' => $ledgerId,
        'key' => 'decisionDate',
        'label' => 'تاريخ القرار',
        'type' => 'date',
        'sort_order' => 11,
        'required' => false,
    ],
];

foreach ($fields as $fieldData) {
    LedgerField::updateOrCreate(
        ['ledger_id' => $fieldData['ledger_id'], 'key' => $fieldData['key']],
        $fieldData
    );
}

echo "Fields updated successfully.\n";

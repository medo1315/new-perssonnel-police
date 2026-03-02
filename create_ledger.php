<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerDefinition;

echo "Starting ledger creation...\n";

$ledger = LedgerDefinition::updateOrCreate(
    ['id' => 'person-cultural-parade-ledger'],
    [
        'name' => 'سجل الطابور الثقافي للأفراد',
        'category' => 'النشاط الثقافي',
        'description' => 'سجل متابعة مشاركة الفرد في الطابور الثقافي بشكل فردي'
    ]
);

$fields = [
    ['key' => 'topic', 'label' => 'موضوع الطابور', 'type' => 'text', 'sort_order' => 1],
    ['key' => 'date', 'label' => 'التاريخ', 'type' => 'date', 'sort_order' => 2],
    ['key' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea', 'sort_order' => 3]
];

foreach ($fields as $f) {
    $ledger->fields()->updateOrCreate(['key' => $f['key']], $f);
}

echo "Ledger created successfully: " . $ledger->id . "\n";

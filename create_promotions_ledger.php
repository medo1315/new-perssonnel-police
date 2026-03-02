<?php
use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use App\Models\Rank;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Create Promotions Ledger
$ledger = LedgerDefinition::updateOrCreate(
    ['id' => 'promotions-ledger'],
    [
        'name' => 'سجل الترقيات',
        'description' => 'سجل لمتابعة ترقيات الأفراد وتحديث رتبهم في النظام',
        'category' => 'إداري',
    ]
);

$ranks = Rank::select('id', 'title')->get()->map(function($rank) {
    return ['value' => $rank->id, 'label' => $rank->title];
})->toArray();

// Define Fields
$fields = [
    [
        'key' => 'serialNumber',
        'label' => 'م',
        'type' => 'string',
        'required' => true,
        'sort_order' => 1,
    ],
    [
        'key' => 'fullName',
        'label' => 'الاسم',
        'type' => 'string',
        'required' => true,
        'sort_order' => 2,
    ],
    [
        'key' => 'current_rank',
        'label' => 'الدرجة الحالية',
        'type' => 'string',
        'required' => true,
        'sort_order' => 3,
    ],
    [
        'key' => 'promotion_date',
        'label' => 'تاريخ الترقية',
        'type' => 'date',
        'required' => true,
        'sort_order' => 4,
    ],
    [
        'key' => 'new_rank',
        'label' => 'الدرجة المرقى إليها',
        'type' => 'select',
        'required' => true,
        'options' => $ranks,
        'sort_order' => 5,
    ],
];

foreach ($fields as $fieldData) {
    LedgerField::updateOrCreate(
        ['ledger_id' => $ledger->id, 'key' => $fieldData['key']],
        $fieldData
    );
}

echo "Promotions ledger created successfully!\n";

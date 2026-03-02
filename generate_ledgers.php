<?php

$ledgers = [];

// دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)
$ledgers[] = [
    'id' => 'weapons-ban-criminal-ledger',
    'name' => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)',
    'description' => 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب جنائية.',
    'category' => 'المنوعات',
    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'أســــم رباعيــا', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'unit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'banReason', 'label' => 'سبب المنع', 'type' => 'textarea'],
        ['id' => 'banDate', 'label' => 'تاريخ المنع', 'type' => 'date'],
        ['id' => 'liftDate', 'label' => 'تاريخ رفعه من المنع', 'type' => 'date'],
        ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
    ],
];

echo json_encode($ledgers, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

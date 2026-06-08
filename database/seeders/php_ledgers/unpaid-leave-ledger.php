<?php

return [
    'id'          => 'unpaid-leave-ledger',
    'name'        => 'دفتر الأجازات بدون مرتب',
    'description' => 'تسجيل ومتابعة الأجازات بدون مرتب للأفراد.',
    'category'    => 'دفاتر الاجازات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســــــــــــم رباعــــــيا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'fromDate', 'label' => 'من', 'type' => 'date'],
        ['id' => 'toDate', 'label' => 'إلي', 'type' => 'date'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
        ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
    ],
];

<?php

return [
    'id'          => 'emergency-leave-ledger',
    'name'        => 'دفتر الأجازات الطارئة',
    'description' => 'تسجيل ومتابعة الأجازات الطارئة.',
    'category'    => 'دفاتر الاجازات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجات', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســــــــــــم رباعــــــيا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'fromDate', 'label' => 'من', 'type' => 'date'],
        ['id' => 'toDate', 'label' => 'إلي', 'type' => 'date'],
    ],
];
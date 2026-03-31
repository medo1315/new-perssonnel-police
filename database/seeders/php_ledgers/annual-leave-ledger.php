<?php

return [
    'id'          => 'annual-leave-ledger',
    'name'        => 'دفتر الأجازات الدورية',
    'description' => 'تسجيل ومتابعة الأجازات الدورية.',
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
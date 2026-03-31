<?php

return [
    'id'          => 'daily-mission-ledger',
    'name'        => 'دفتر المأموريات اليومية',
    'description' => 'تسجيل ومتابعة المأموريات اليومية مع بيانات الوقت.',
    'category'    => 'دفاتر المأموريات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــم رباعيا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'location', 'label' => 'المكان', 'type' => 'text'],
        ['id' => 'travelDate', 'label' => 'تاريخ القيام', 'type' => 'datetime'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'datetime'],
        ['id' => 'actionsTaken', 'label' => 'الإجراءات', 'type' => 'textarea'],
    ],
];

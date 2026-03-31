<?php

return [
    'id'          => 'internal-mission-ledger',
    'name'        => 'دفتر المأموريات الداخلية',
    'description' => 'تسجيل ومتابعة المأموريات الداخلية.',
    'category'    => 'دفاتر المأموريات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــم رباعيا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'location', 'label' => 'المكان المنتدب إليه', 'type' => 'text'],
        ['id' => 'travelDate', 'label' => 'تاريخ القيام', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
    ],
];

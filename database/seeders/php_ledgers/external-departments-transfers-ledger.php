<?php

return [
    'id'          => 'external-departments-transfers-ledger',
    'name'        => 'دفتر التنقلات الخارجية',
    'description' => 'تسجيل ومتابعة تنقلات الأفراد خارج الإدارة.',
    'category'    => 'دفاتر التنقلات و الندب',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'year', 'label' => 'السنة', 'type' => 'text'],
        ['id' => 'transferReasons', 'label' => 'اسباب النقل', 'type' => 'text'],
        ['id' => 'toUnit', 'label' => 'الجهة المنقول اليها', 'type' => 'text'],
        ['id' => 'transferDate', 'label' => 'تاريخ النقل', 'type' => 'date'],
    ],
];
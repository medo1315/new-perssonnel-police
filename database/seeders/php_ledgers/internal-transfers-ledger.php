<?php

return [
    'id'          => 'internal-transfers-ledger',
    'name'        => 'دفتر التنقلات الداخلية',
    'description' => 'تسجيل ومتابعة التنقلات الداخلية للأفراد.',
    'category'    => 'دفاتر التنقلات و الندب',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'fromUnit', 'label' => 'الجهة المنقول منها', 'type' => 'text'],
        ['id' => 'toUnit', 'label' => 'الجهة المنقول اليها', 'type' => 'text'],
        ['id' => 'transferDate', 'label' => 'تاريخ النقل', 'type' => 'date'],
        ['id' => 'executionDate', 'label' => 'تاريخ التنفيذ', 'type' => 'date'],
],
];
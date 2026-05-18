<?php

return [
    'id'          => 'hajj-umrah-ledger',
    'name'        => 'دفتر الحج والعمرة',
    'description' => 'تسجيل ومتابعة الحج والعمرة للأفراد.',
    'category'    => 'دفاتر الحج والعمرة والإعارة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســـــــــم', 'type' => 'text'],
        ['id' => 'type', 'label' => 'النوع', 'type' => 'select', 'options' => [
            ['value' => 'hajj', 'label' => 'حج'],
            ['value' => 'omrah', 'label' => 'عمرة'],
        ]],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'departureDate', 'label' => 'القيام', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'العودة', 'type' => 'date'],
        ['id' => 'travelReason', 'label' => 'سبب السفر', 'type' => 'text'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
    ],
];
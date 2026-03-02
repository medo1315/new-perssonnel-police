<?php

return [
    'id'          => 'secret-reports-ledger',
    'name'        => 'دفتـــــــر التقاريــــــــــر السريــــــــــــة',
    'description' => 'تسجيل ومتابعة التقارير السرية.',
    'category'    => 'دفاتر التقارير السرية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'اســــــــــــــــــــــــم', 'type' => 'text'],
        ['id' => 'year', 'label' => 'عام', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
    ],
];
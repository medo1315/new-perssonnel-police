<?php

return [
    'id'          => 'secret-reports-ledger',
    'name'        => 'دفتـــــــر التقاريــــــــــر السريــــــــــــة',
    'description' => 'تسجيل ومتابعة التقارير السرية.',
    'category'    => 'دفاتر التقارير السرية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــــــــــــــم', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'year', 'label' => 'عام', 'type' => 'text'],
        ['id' => 'score', 'label' => 'الدرجة', 'type' => 'number'],
        ['id' => 'evaluation', 'label' => 'التقدير', 'type' => 'text', 'meta' => ['disabled' => true]],
        ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
    ],
];
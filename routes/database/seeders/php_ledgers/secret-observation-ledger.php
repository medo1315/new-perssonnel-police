<?php

return [
    'id'          => 'secret-observation-ledger',
    'name'        => 'دفتر قيد الأفراد الموضوعين تحت الملاحظة السرية',
    'description' => 'تسجيل ومتابعة الأفراد الموضوعين تحت الملاحظة السرية.',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
        ['id' => 'observationReasons', 'label' => 'أسباب الوضع تحت الملاحظة', 'type' => 'textarea'],
    ],
];

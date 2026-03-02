<?php

return [
    'id'          => 'promotions-soldiers-ledger',
    'name'        => 'دفتر الترقيات (عادية / استثنائية) (الصف والجنود)',
    'description' => 'تسجيل ومتابعة ترقيات الصف والجنود.',
    'category'    => 'دفاتر الترقيات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'secretReport1', 'label' => 'تقرير سري عن سنة', 'type' => 'number'],
        ['id' => 'secretReport2', 'label' => 'تقرير. سري عن سنة', 'type' => 'number'],
        ['id' => 'promotionDate', 'label' => 'تاريخ الترقية', 'type' => 'date'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
    ],
];
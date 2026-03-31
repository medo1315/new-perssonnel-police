<?php

return [
    'id'          => 'promotion-training-groups-ledger',
    'name'        => 'دفتر فرق التأهيل للترقي',
    'description' => 'تسجيل ومتابعة فرق التأهيل للترقي.',
    'category'    => 'دفاتر التأهيل للترقي للدرجة الاعلى',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــم رباعيا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'groupType', 'label' => 'نوع الفرقة', 'type' => 'text'],
        ['id' => 'startDate', 'label' => 'تاريخ ابتداء الفرقة', 'type' => 'date'],
        ['id' => 'endDate', 'label' => 'تاريخ إنتهاء الفرقة', 'type' => 'date'],
        ['id' => 'result', 'label' => 'النتيجة', 'type' => 'text'],
    ],
];
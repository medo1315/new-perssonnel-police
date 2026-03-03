<?php

return [
    'id'          => 'promotion-training-groups-ledger',
    'name'        => 'دفتر فرق التأهيل للترقي',
    'description' => 'تسجيل ومتابعة فرق التأهيل للترقي.',
    'category'    => 'دفاتر التأهيل للترقي للدرجة الاعلى',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــم', 'type' => 'text'],
        ['id' => 'groupType', 'label' => 'نوع الفرقه', 'type' => 'text'],
        ['id' => 'startDate', 'label' => 'تاريخ ابتداء الفرقة', 'type' => 'date'],
        ['id' => 'endDate', 'label' => 'تاريخ إنتهاء الفرقة', 'type' => 'date'],
        ['id' => 'result', 'label' => 'النتيجه', 'type' => 'text'],
],
];
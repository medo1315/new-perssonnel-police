<?php

return [
    'id'          => 'educational-teams-soldiers-ledger',
    'name'        => 'حصر الفرق التعليمية (جنود)',
    'description' => 'تسجيل ومتابعة الفرق التعليمية للجنود.',
    'category'    => 'دفاتر التأهيل للترقي للدرجة الاعلى',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــم رباعيا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'teamType', 'label' => 'نوع الفرقة', 'type' => 'text'],
        ['id' => 'location', 'label' => 'مكانها', 'type' => 'text'],
        ['id' => 'durationFrom', 'label' => 'من', 'type' => 'date'],
        ['id' => 'durationTo', 'label' => 'الي', 'type' => 'date'],
        ['id' => 'result', 'label' => 'النتيجة', 'type' => 'text'],
    ],
];
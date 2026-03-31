<?php

return [
    'id'          => 'educational-teams-assistants-ledger',
    'name'        => 'حصر الفرق التعليمية (أمناء ومساعدين)',
    'description' => 'تسجيل ومتابعة الفرق التعليمية للأمناء والمساعدين.',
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
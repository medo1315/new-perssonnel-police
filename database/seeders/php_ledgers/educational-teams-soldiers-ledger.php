<?php

return [
    'id'          => 'educational-teams-soldiers-ledger',
    'name'        => 'حصر الفرق التعليمية (جنود)',
    'description' => 'تسجيل ومتابعة الفرق التعليمية للجنود.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
        ['id' => 'teamUnit', 'label' => 'الوحدة', 'type' => 'text'],
        ['id' => 'teamType', 'label' => 'نوع الفرقة', 'type' => 'text'],
        ['id' => 'location', 'label' => 'مكانها', 'type' => 'text'],
        ['id' => 'durationFrom', 'label' => 'من', 'type' => 'date'],
        ['id' => 'durationTo', 'label' => 'الي', 'type' => 'date'],
        ['id' => 'result', 'label' => 'النتيجة', 'type' => 'text'],
],
];
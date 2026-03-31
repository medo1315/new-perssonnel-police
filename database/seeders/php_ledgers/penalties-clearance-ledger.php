<?php

return [
    'id'          => 'penalties-clearance-ledger',
    'name'        => 'دفتر محـــو الجزاءات الإدارية',
    'description' => 'تسجيل ومتابعة محو الجزاءات الإدارية للأفراد.',
    'category'    => 'دفاتر الجزاءات ومحوها',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'penaltiesCount', 'label' => 'عدد الجزاءات', 'type' => 'number'],
        ['id' => 'lastPenaltyDate', 'label' => 'تاريخ آخر جزاء', 'type' => 'date'],
        ['id' => 'sentPapersNumber', 'label' => 'رقم الأوراق المرسلة', 'type' => 'text'],
        ['id' => 'sentPapersDate', 'label' => 'تاريخ الأوراق المرسلة', 'type' => 'date'],
        ['id' => 'clearanceDecisionNumber', 'label' => 'رقم قرار محو الجزاءات', 'type' => 'text'],
        ['id' => 'clearanceDecisionDate', 'label' => 'تاريخ قرار محو الجزاءات', 'type' => 'date'],
        ['id' => 'issuingAuthority', 'label' => 'الجهة المصدرة لقرار المحو', 'type' => 'text'],
    ],
];
<?php

return [
    'id'          => 'minor-penalties-ledger',
    'name'        => 'دفتـــر الجــــزاءات صغــــري',
    'description' => 'تسجيل ومتابعة الجزاءات الصغرى للأفراد.',
    'category'    => 'دفاتر الجزاءات ومحوها',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســــــم رباعيـــــاً', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'violationType', 'label' => 'نوع المخالفة', 'type' => 'icon'],
        ['id' => 'penalty', 'label' => 'الجزاء', 'type' => 'text'],
        ['id' => 'penaltyDate', 'label' => 'تاريخ الجزاء', 'type' => 'date'],
        ['id' => 'penaltySignature', 'label' => 'توقيع الجزاء', 'type' => 'text'],
        ['id' => 'executionClause', 'label' => 'بند التنفيذ', 'type' => 'icon'],
        ['id' => 'executionDate', 'label' => 'تاريخ التنفيذ', 'type' => 'date'],
        ['id' => 'inventoryNumber', 'label' => 'رقم الحصر', 'type' => 'text'],
    ],
];
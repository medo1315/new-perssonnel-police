<?php

return [
    'id'          => 'major-penalties-ledger',
    'name'        => 'دفتر الجزاءات الكبرى',
    'description' => 'تسجيل ومتابعة الجزاءات الكبرى للأفراد.',
    'category'    => 'دفاتر الجزاءات ومحوها',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'date', 'label' => 'تاريخ الجزاء', 'type' => 'date'],
        ['id' => 'violationDescription', 'label' => 'وصف المخالفة', 'type' => 'icon'],
        ['id' => 'penalty', 'label' => 'الجزاء', 'type' => 'text'],
    ],
];

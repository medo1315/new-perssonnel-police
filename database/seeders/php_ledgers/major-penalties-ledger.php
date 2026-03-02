<?php

return [
    'id'          => 'major-penalties-ledger',
    'name'        => 'دفتر الجزاءات الكبرى',
    'description' => 'تسجيل ومتابعة الجزاءات الكبرى للأفراد.',
    'category'    => 'دفاتر الجزاءات ومحوها',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'date', 'label' => 'التاريخ', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'الجهة أو الكتيبة', 'type' => 'searchable-select'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم', 'type' => 'text'],
        ['id' => 'violationDescription', 'label' => 'وصف المخالفة', 'type' => 'textarea'],
        ['id' => 'penalty', 'label' => 'الجزاء', 'type' => 'text'],
],
];

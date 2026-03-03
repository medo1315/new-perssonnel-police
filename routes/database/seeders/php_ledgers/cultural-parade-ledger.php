<?php

return [
    'id'          => 'cultural-parade-ledger',
    'name'        => 'دفتر الطابور الثقافي',
    'description' => 'السجل الموحد لتسجيل حضور ومواضيع الطابور الثقافي والأنشطة التوعوية.',
    'category'    => 'دفاتر الطابور الثقافي',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'topic', 'label' => 'موضوع الطابور', 'type' => 'text'],
        ['id' => 'commander', 'label' => 'قائد الطابور', 'type' => 'text'],
        ['id' => 'participants', 'label' => 'الأفراد المشاركين', 'type' => 'personnel-multi-select'],
        ['id' => 'date', 'label' => 'التاريخ', 'type' => 'date'],
],
];

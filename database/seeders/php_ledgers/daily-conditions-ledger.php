<?php

return [
    'id'          => 'daily-conditions-ledger',
    'name'        => 'دفتر يومية الأحوال',
    'description' => 'تسجيل يومية الأحوال اليومية مع البيانات والتوقيعات.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'مسلسل', 'type' => 'number', 'required' => true],
        ['id' => 'minute', 'label' => 'دقيقة', 'type' => 'number'],
        ['id' => 'hour', 'label' => 'ساعة', 'type' => 'number'],
        ['id' => 'date', 'label' => 'تاريخ اليوم', 'type' => 'date'],
        ['id' => 'data', 'label' => 'البيـــــــــــــــــــــــــــان', 'type' => 'text'],
        ['id' => 'topic', 'label' => 'موضـــــــوع', 'type' => 'text'],
        ['id' => 'signature', 'label' => 'التوقيع باسم مقروء', 'type' => 'text'],
    ],
];
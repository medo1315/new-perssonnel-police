<?php

return [
    'id'          => 'complaints-ledger',
    'name'        => 'دفتر قيــــد الشكـــــاوي',
    'description' => 'تسجيل ومتابعة الشكاوي.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'requestedData', 'label' => 'البيـــــــــــــــــان المطلـــــــــــــــــــــــوب', 'type' => 'textarea'],
        ['id' => 'dataDetails', 'label' => 'تفصيـــــــــــــــــــلات البيـــــــــــــــــــــــان', 'type' => 'textarea'],
],
];
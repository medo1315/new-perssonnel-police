<?php

return [
    'id'          => 'pensions-register-ledger',
    'name'        => 'دفتر قيد أفراد المعاشات و المنهي خدمتهم',
    'description' => 'تسجيل قيد أفراد المعاشات والمنهي خدمتهم.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'serviceTerminationDate', 'label' => 'تاريخ إنهاء الخدمة', 'type' => 'date'],
        ['id' => 'terminationReason', 'label' => 'سبب الإنهاء', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
],
];
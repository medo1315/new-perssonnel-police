<?php

return [
    'id'          => 'probation-period-ledger',
    'name'        => 'دفتر الموضوعين تحت الأختبار والمرجأ تثبيتهم',
    'description' => 'تسجيل ومتابعة الموضوعين تحت الاختبار والمرجأ تثبيتهم.',
    'category'    => 'دفاتر التعيين والتثبيت والإحلال',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'confirmationDate', 'label' => 'تاريخ التثبيت', 'type' => 'date'],
        ['id' => 'firstPeriodEndDate', 'label' => 'مد فترة أولي تنتهي في', 'type' => 'date'],
        ['id' => 'secondPeriodEndDate', 'label' => 'مد فترة ثانية تنتهي في', 'type' => 'date'],
    ],
];
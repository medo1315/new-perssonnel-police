<?php

return [
    'id'          => 'service-termination-death-ledger',
    'name'        => 'دفتر قيد إنهاء الخدمة للوفاة - الوفاة الاصابية - استشهاد',
    'description' => 'تسجيل ومتابعة إنهاء الخدمة للوفاة والوفاة اصابة والاستشهاد.',
    'category'    => 'دفاتر إنهاء الخدمة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــم رباعيـــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'serviceTerminationDate', 'label' => 'تاريخ إنهاء الخدمة', 'type' => 'date'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
        ['id' => 'type', 'label' => 'النوع', 'type' => 'select', 'options' => [
            ['value' => 'death', 'label' => 'وفاة'],
            ['value' => 'injury', 'label' => 'اصابة'],
            ['value' => 'martyrdom', 'label' => 'استشهاد'],
        ], 'required' => true],
        ['id' => 'terminationReason', 'label' => 'سبب الإنهـــــاء', 'type' => 'textarea'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
    ],
];
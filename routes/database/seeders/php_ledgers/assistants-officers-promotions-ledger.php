<?php

return [
    'id'          => 'assistants-officers-promotions-ledger',
    'name'        => 'دفتر ترقيات المساعدين و المعاونين',
    'description' => 'تسجيل ومتابعة ترقيات المساعدين والمعاونين.',
    'category'    => 'دفاتر الترقيات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'areef', 'label' => 'عريف', 'type' => 'text'],
        ['id' => 'raqeeb', 'label' => 'رقيب', 'type' => 'text'],
        ['id' => 'raqeebAwal', 'label' => 'رقيب اول', 'type' => 'text'],
        ['id' => 'moaenThaleth', 'label' => 'مساعد ثالث', 'type' => 'text'],
        ['id' => 'moaenThany', 'label' => 'مساعد ثان', 'type' => 'text'],
        ['id' => 'moaenAwal', 'label' => 'مساعد اول', 'type' => 'text'],
    ],
];
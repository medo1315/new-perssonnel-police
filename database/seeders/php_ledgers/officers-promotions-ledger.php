<?php

return [
    'id'          => 'officers-promotions-ledger',
    'name'        => 'دفتر ترقيات الامناء',
    'description' => 'تسجيل ومتابعة ترقيات الأمناء.',
    'category'    => 'دفاتر الترقيات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــم رباعيـــــاً', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'promotionSecondLieutenant', 'label' => 'تاريخ ترقية أ.ش.ثان', 'type' => 'date'],
        ['id' => 'promotionFirstLieutenant', 'label' => 'تاريخ ترقية أ.ش.أول', 'type' => 'date'],
        ['id' => 'promotionExcellent', 'label' => 'تاريخ ترقية أ.ش.ممتاز', 'type' => 'date'],
        ['id' => 'promotionExcellentSecond', 'label' => 'تاريخ ترقية أ.ش.ممتاز ثان', 'type' => 'date'],
        ['id' => 'promotionExcellentFirst', 'label' => 'تاريخ ترقية أ.ش.ممتاز أول', 'type' => 'date'],
],
];
<?php

return [
    'id'          => 'postponed-promotions-ledger',
    'name'        => 'دفــــتر قيد الافراد المؤجلة ترقيتهم',
    'description' => 'تسجيل ومتابعة الأفراد المؤجلة ترقيتهم.',
    'category'    => 'دفاتر الترقيات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــم', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'currentRankPromotionDate', 'label' => 'تاريخ الترقية للدرجة الحالية', 'type' => 'date'],
        ['id' => 'nextRankPromotionDate', 'label' => 'تاريخ الترقية للدرجة الاعلى', 'type' => 'date'],
        ['id' => 'postponementReason', 'label' => 'سبب التخلف عن الترقية', 'type' => 'text'],
],
];
<?php

return [
    'id'          => 'special-leave-ledger',
    'name'        => 'دفتر الأجازات الخاصة',
    'description' => 'تسجيل ومتابعة الأجازات الخاصة للأفراد مع بيانات الموافقة والقرارات.',
    'category'    => 'دفاتر الاجازات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســــــــــــم رباعــــــيا', 'type' => 'text'],
        ['id' => 'workplace', 'label' => 'الجهة', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'approvalDate', 'label' => 'تاريخ الموافقة', 'type' => 'date'],
        ['id' => 'leaveReason', 'label' => 'سبب الاجازة', 'type' => 'textarea'],
        ['id' => 'durationFrom', 'label' => 'المدة من', 'type' => 'date'],
        ['id' => 'durationTo', 'label' => 'المدة إلى', 'type' => 'date'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
    ],
];
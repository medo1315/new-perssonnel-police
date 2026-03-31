<?php

return [
    'id'          => 'leave-balance-ledger',
    'name'        => 'دفتر رصيد الاجازات',
    'description' => 'تسجيل ومتابعة رصيد الأجازات للأفراد.',
    'category'    => 'دفاتر إنهاء الخدمة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'serviceEndDate', 'label' => 'تاريخ نهاية الخدمة', 'type' => 'date'],
        ['id' => 'terminationReason', 'label' => 'سبب الإنهاء', 'type' => 'textarea'],
        ['id' => 'entitled', 'label' => 'المقرر', 'type' => 'number'],
        ['id' => 'granted', 'label' => 'الممنوح', 'type' => 'number'],
        ['id' => 'remaining', 'label' => 'الوفر', 'type' => 'number'],
        ['id' => 'received', 'label' => 'المستلم', 'type' => 'number'],
        ['id' => 'receiptDate', 'label' => 'تاريخ الإستلام', 'type' => 'date'],
    ],
];
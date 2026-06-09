<?php

return [
    'id'          => 'service-termination-ledger',
    'name'        => 'دفتر قيد انهاء الخدمة للنقل لوظيفة مدنية - عدم اللياقة الطبية',
    'description' => 'تسجيل ومتابعة إنهاء خدمة الأفراد.',
    'category'    => 'دفاتر إنهاء الخدمة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــم', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'terminationDecisionNumber', 'label' => 'رقم قرار الإنهاء', 'type' => 'text'],
        ['id' => 'terminationDate', 'label' => 'تاريخ الإنهاء', 'type' => 'date'],
        ['id' => 'terminationReason', 'label' => 'سبب الانهاء', 'type' => 'textarea'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
    ],
];
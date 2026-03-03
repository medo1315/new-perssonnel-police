<?php

return [
    'id'          => 'suspended-personnel-ledger',
    'name'        => 'دفــــتر قيد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون)',
    'description' => 'تسجيل ومتابعة الأفراد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون).',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــم رباعياً', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'suspensionReason', 'label' => 'سبب الإيقاف عن العمل', 'type' => 'text'],
        ['id' => 'suspensionDecision', 'label' => 'قرار الإيقاف عن العمل', 'type' => 'text'],
        ['id' => 'suspensionExtensionFrom', 'label' => 'تجديد مدة الإيقاف عن العمل من', 'type' => 'date'],
        ['id' => 'suspensionExtensionTo', 'label' => 'تجديد مدة الإيقاف عن العمل الي', 'type' => 'date'],
        ['id' => 'extensionDecisionNumber', 'label' => 'رقم قرار التجديد', 'type' => 'text'],
        ['id' => 'extensionDecisionDate', 'label' => 'تاريخ قرار التجديد', 'type' => 'date'],
        ['id' => 'liftSuspensionDecision', 'label' => 'قرار رفع الإيقاف', 'type' => 'text'],
        ['id' => 'returnToWorkDate', 'label' => 'تاريخ العودة الي العمل', 'type' => 'date'],
    ],
];
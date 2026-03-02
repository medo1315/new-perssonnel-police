<?php

return [
    'id'          => 'officers-delegated-work-ledger',
    'name'        => 'دفتر قيد الأمناء المسند اليهم بعض أعمال السادة الضباط',
    'description' => 'تسجيل ومتابعة الأمناء المسند إليهم أعمال الضباط.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workBeforeDecision', 'label' => 'العمل السند اليه قبل صدور القرار', 'type' => 'text'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
        ['id' => 'workAfterDecision', 'label' => 'العمل السند اليه بعد صدور القرار', 'type' => 'text'],
        ['id' => 'incentiveDate', 'label' => 'تاريخ صدور الحافز', 'type' => 'date'],
        ['id' => 'promotionDate', 'label' => 'تاريخ الرفع', 'type' => 'date'],
        ['id' => 'promotionReason', 'label' => 'سبب الرفع', 'type' => 'text'],
        ['id' => 'fitnessReport', 'label' => 'تقرير الصلاحية', 'type' => 'textarea'],
    ],
];
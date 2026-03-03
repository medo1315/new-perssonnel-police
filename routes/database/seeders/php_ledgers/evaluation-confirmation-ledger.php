<?php

return [
    'id'          => 'evaluation-confirmation-ledger',
    'name'        => 'دفتر التقييم و التثبيت',
    'description' => 'تسجيل ومتابعة التقييم والتثبيت للأفراد.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'batch', 'label' => 'الدفعه', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
        ['id' => 'joiningDate', 'label' => 'تاريخ الالتحاق بالادارة', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة عمله بالادارة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'serviceConfirmationDate', 'label' => 'تاريخ التثبيت بالخدمه', 'type' => 'date'],
        ['id' => 'confirmationDecisionDate', 'label' => 'تاريخ صدور قرار التثبيت', 'type' => 'date'],
    ],
];
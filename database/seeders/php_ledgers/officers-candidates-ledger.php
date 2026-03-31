<?php

return [
    'id'          => 'officers-candidates-ledger',
    'name'        => 'دفـــــتر قيد الامناء المرشحين لكادر الضباط (ليســــانس - شـــرف)',
    'description' => 'تسجيل ومتابعة الأمناء المرشحين لكادر الضباط.',
    'category'    => 'دفاتر التأهيل للترقي للدرجة الاعلى',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــم رباعيا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
        ['id' => 'batch', 'label' => 'الدفعة', 'type' => 'text'],
    ],
];
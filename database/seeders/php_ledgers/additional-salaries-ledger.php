<?php

return [
    'id'          => 'additional-salaries-ledger',
    'name'        => 'دفتر قيد الرواتب الإضافية',
    'description' => 'تسجيل ومتابعة الرواتب الإضافية للأفراد.',
    'category'    => 'دفاتر الميزانية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاسم رباعياً', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'salaryType', 'label' => 'نوع الراتب', 'type' => 'text'],
        ['id' => 'salaryDate', 'label' => 'تاريخ الحصول علي الراتب', 'type' => 'date'],
        ['id' => 'salaryPiasters', 'label' => 'قرش', 'type' => 'number'],
        ['id' => 'salaryPounds', 'label' => 'جنية', 'type' => 'number'],
    ],
];
<?php

return [
    'id'          => 'professionals-additional-salaries-ledger',
    'name'        => 'دفتر الرواتب الإضافية للمهنيين ',
    'description' => 'تسجيل ومتابعة الرواتب الإضافية للمهنيين.',
    'category'    => 'دفاتر الميزانية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــــم', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'salaryDate', 'label' => 'تاريخ الحصول على الراتب', 'type' => 'date'],
        ['id' => 'salaryType', 'label' => 'نوع الراتب', 'type' => 'text'],
        ['id' => 'annualSalaryAmount', 'label' => 'فئة الراتب سنوياً', 'type' => 'number'],
],
];
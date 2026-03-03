<?php

return [
    'id'          => 'appointment-confirmation-service-ledger',
    'name'        => 'دفتر التعيين والتثبيت بالخدمة',
    'description' => 'تسجيل ومتابعة قرارات التعيين والتثبيت بالخدمة للأفراد.',
    'category'    => 'دفاتر التعيين والتثبيت والإحلال',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'searchable-select'],
        
        // قرار التثبيت بالخدمة
        ['id' => 'confirmationDecisionNumber', 'label' => 'قرار التثبيت بالخدمة (رقم)', 'type' => 'text'],
        ['id' => 'confirmationDecisionDate', 'label' => 'قرار التثبيت بالخدمة (تاريخ)', 'type' => 'date'],
        
        ['id' => 'confirmationDate', 'label' => 'تاريخ التثبيت بالخدمة', 'type' => 'date'],
        
        // قرار إنهاء الخدمة لعدم التثبيت
        ['id' => 'terminationDecisionNumber', 'label' => 'قرار إنهاء الخدمة لعدم التثبيت (رقم)', 'type' => 'text'],
        ['id' => 'terminationDecisionDate', 'label' => 'قرار إنهاء الخدمة لعدم التثبيت (تاريخ)', 'type' => 'date'],
],
];

<?php

return [
    'id'          => 'service-termination-absence-ledger',
    'name'        => 'دفتــــر إنهاء الخدمة ( للانقطاع عن العمل )',
    'description' => 'تسجيل ومتابعة إنهاء الخدمة للأفراد بسبب الانقطاع عن العمل.',
    'category'    => 'دفاتر إنهاء الخدمة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'absenceDate', 'label' => 'تاريخ الانقطاع عن العمل', 'type' => 'date'],
        ['id' => 'firstWarningDate', 'label' => 'تاريخ الإنذار الأول', 'type' => 'date'],
        ['id' => 'secondWarningDate', 'label' => 'تاريخ الإنذار الثاني', 'type' => 'date'],
        ['id' => 'thirdWarningDate', 'label' => 'تاريخ الإنذار الثالث', 'type' => 'date'],
        ['id' => 'memoDate', 'label' => 'تاريخ تحرير المذكرة مرفق بها صورة الإنذارات', 'type' => 'date'],
        
        // إخطار الوزارة
        ['id' => 'ministryNotificationNumber', 'label' => 'رقم إخطار الوزارة', 'type' => 'text'],
        ['id' => 'ministryNotificationDate', 'label' => 'تاريخ إخطار الوزارة', 'type' => 'date'],
        
        // قرار إنهاء الخدمة
        ['id' => 'terminationDecisionNumber', 'label' => 'رقم قرار إنهاء الخدمة', 'type' => 'text'],
        ['id' => 'terminationDecisionDate', 'label' => 'تاريخ قرار إنهاء الخدمة', 'type' => 'date'],
        
        ['id' => 'executionDate', 'label' => 'تاريخ تنفيذ قرار الإنهاء', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
],
];
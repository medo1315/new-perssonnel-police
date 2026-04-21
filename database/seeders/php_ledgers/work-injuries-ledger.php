<?php

return [
    'id'          => 'work-injuries-ledger',
    'name'        => 'دفتر قيد إصابات العمل',
    'description' => 'تسجيل ومتابعة إصابات العمل للأفراد وقرارات اللجان الطبية.',
    'category'    => 'دفاتر الشئون الطبية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'injuryType', 'label' => 'نوع الإصابة', 'type' => 'text'],
        ['id' => 'injuryReason', 'label' => 'سبب الإصابة', 'type' => 'text'],
        ['id' => 'injuryDate', 'label' => 'تاريخ الإصابة', 'type' => 'date'],
        ['id' => 'committeeResult', 'label' => 'نتيجة العرض علي لجنة إصابات العمل', 'type' => 'textarea'],
        
        // نوع الإصابة التي تم احتسابها
        ['id' => 'injuryTypeDuringServiceNotBecause', 'label' => 'أثناء الخدمة وليس بسببها', 'type' => 'text'],
        ['id' => 'injuryTypeDuringServiceBecause', 'label' => 'أثناء الخدمة وبسببها', 'type' => 'text'],
        ['id' => 'injuryTypeTotalDisability', 'label' => 'عجز كلي', 'type' => 'text'],
        ['id' => 'injuryTypePartialDisabilityPercent', 'label' => 'عجز جزئي بنسبة %', 'type' => 'text'],
        
        // قرار اللجنة الطبية
        ['id' => 'medicalCommitteeDecisionNumber', 'label' => 'قرار اللجنة الطبية (رقمه)', 'type' => 'text'],
        ['id' => 'medicalCommitteeDecisionDate', 'label' => 'قرار اللجنة الطبية (تاريخه)', 'type' => 'date'],
        
        // قيمة النسبة المقررة من اللجنة
        ['id' => 'committeeAmountPounds', 'label' => 'قيمة النسبة المقررة (جنية)', 'type' => 'number'],
        ['id' => 'committeeAmountPiasters', 'label' => 'قيمة النسبة المقررة (قرش)', 'type' => 'number'],
        
        ['id' => 'notificationDate', 'label' => 'تاريخ اعلان الفرد بقرار اللجنة الطبية', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
    ],
];

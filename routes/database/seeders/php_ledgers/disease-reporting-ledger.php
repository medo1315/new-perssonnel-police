<?php

return [
    'id'          => 'disease-reporting-ledger',
    'name'        => 'دفتر قيد الإبلاغ بالمرضى للأفراد',
    'description' => 'تسجيل ومتابعة الإبلاغ عن مرضى الأفراد.',
    'category'    => 'دفاتر الشئون الطبية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــــم رباعيـــــاً', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'lightWork', 'label' => 'العمل الخفيف المصرح به', 'type' => 'text'],
        ['id' => 'followUpResult', 'label' => 'نتيجة المتابعة', 'type' => 'text'],
        ['id' => 'diseaseReportingDate', 'label' => 'تاريخ الإبلاغ بالمرضى', 'type' => 'date'],
        ['id' => 'medicalCommissionDiagnosis', 'label' => 'العرض على القومسيون الطبي (التشخيص)', 'type' => 'text'],
        ['id' => 'medicalExaminationDate', 'label' => 'تاريخ نتيجة الكشف الطبي', 'type' => 'date'],
        ['id' => 'returnToWorkDate', 'label' => 'تاريخ العودة للعمل', 'type' => 'date'],
    ],
];
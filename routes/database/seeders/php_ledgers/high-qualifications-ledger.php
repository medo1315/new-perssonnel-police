<?php

return [
    'id'          => 'high-qualifications-ledger',
    'name'        => 'دفتر الافراد الحاصلين علي مؤهلات عليا',
    'description' => 'تسجيل ومتابعة الأفراد الحاصلين على مؤهلات عليا دراسية.',
    'category'    => 'دفاتر الانتساب',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســــم بالكامل رباعيــًا', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'qualification', 'label' => 'المؤهل الدراسي الحاصل عليه', 'type' => 'text'],
        ['id' => 'qualificationDate', 'label' => 'تاريخ الحصول عليه', 'type' => 'date'],
        ['id' => 'issuingAuthority', 'label' => 'جهة الحصول', 'type' => 'text'],
        ['id' => 'sector', 'label' => 'القطاع', 'type' => 'text'],
],
];
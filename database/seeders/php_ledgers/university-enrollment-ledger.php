<?php

return [
    'id'          => 'university-enrollment-ledger',
    'name'        => 'دفتر الأفراد المنتسبين للجامعات والمعاهد العليا',
    'description' => 'تسجيل ومتابعة الأفراد المنتسبين للجامعات والمعاهد العليا.',
    'category'    => 'دفاتر الانتساب',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'enrolledQualification', 'label' => 'المؤهل الدراسي المنتسب إليه', 'type' => 'textarea'],
        ['id' => 'enrollmentApprovalDate', 'label' => 'تاريخ الموافقة علي الأنتساب', 'type' => 'date'],
        ['id' => 'enrollmentEntity', 'label' => 'جهة الانتساب', 'type' => 'text'],
        
        ['id' => 'academicYearOne', 'label' => 'السنة الدراسية (الأولى)', 'type' => 'text'],
        ['id' => 'academicYearTwo', 'label' => 'السنة الدراسية (الثانية)', 'type' => 'text'],
        ['id' => 'academicYearThree', 'label' => 'السنة الدراسية (الثالثة)', 'type' => 'text'],
        ['id' => 'academicYearFour', 'label' => 'السنة الدراسية (الرابعة)', 'type' => 'text'],
        
        ['id' => 'sector', 'label' => 'القطاع', 'type' => 'text'],
        ['id' => 'certificateVerificationNumber', 'label' => 'الرقم الوارد باستعلام صحة الشهادة من الجامعة', 'type' => 'text'],
    ],
];

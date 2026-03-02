<?php

return [
    'id'          => 'specialized-training-courses-ledger',
    'name'        => 'دفتر الحاصلين على فرق تدريبية تخصصية',
    'description' => 'تسجيل ومتابعة الأفراد الحاصلين على فرق تدريبية تخصصية.',
    'category'    => 'دفاتر الفرق التدريبية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم', 'type' => 'text'],
        ['id' => 'workPlaceBeforeJoining', 'label' => 'جهة ونوع العمل قبل الالتحاق', 'type' => 'text'],
        ['id' => 'courseNumber', 'label' => 'رقم الدورة', 'type' => 'text'],
        ['id' => 'courseStartDate', 'label' => 'تاريخ بدء الدورة', 'type' => 'date'],
        ['id' => 'courseResult', 'label' => 'نتيجة الدورة', 'type' => 'text'],
        ['id' => 'assignedWorkAfterCourse', 'label' => 'العمل المسند اليه بعد الحصول على الدورة', 'type' => 'text'],
        ['id' => 'otherTrainingCourses', 'label' => 'فرق تدريبية أخرى حاصل عليها', 'type' => 'textarea'],
],
];

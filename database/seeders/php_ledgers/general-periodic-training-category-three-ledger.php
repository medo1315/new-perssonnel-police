<?php

return [
    'id'          => 'general-periodic-training-category-three-ledger',
    'name'        => 'سجل حصر الأفراد الذين أتموا التدريب الدوري العام (الفئة الثالثة) وكبار السن',
    'description' => 'تسجيل ومتابعة الأفراد الذين أتموا التدريب الدوري العام (الفئة الثالثة) وكبار السن من الفئة الأولى والثانية (أكثر من 50 سنة).',
    'category'    => 'دفاتر الفرق التدريبية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'weapon', 'label' => 'السلاح', 'type' => 'text'],
        
        // دورة تدريب أساسي
        ['id' => 'basicTrainingFrom', 'label' => 'دورة تدريب أساسي (من)', 'type' => 'date'],
        ['id' => 'basicTrainingTo', 'label' => 'دورة تدريب أساسي (إلى)', 'type' => 'date'],

        // الدورة الأولى
        ['id' => 'course1Month', 'label' => 'الدورة الأولى (شهر)', 'type' => 'text'],
        ['id' => 'course1Date', 'label' => 'الدورة الأولى (تاريخ)', 'type' => 'date'],
        ['id' => 'course1Score', 'label' => 'الدورة الأولى (100)', 'type' => 'number'],

        // الدورة الثانية
        ['id' => 'course2Month', 'label' => 'الدورة الثانية (شهر)', 'type' => 'text'],
        ['id' => 'course2Date', 'label' => 'الدورة الثانية (تاريخ)', 'type' => 'date'],
        ['id' => 'course2Score', 'label' => 'الدورة الثانية (100)', 'type' => 'number'],

        // الدورة الثالثة
        ['id' => 'course3Month', 'label' => 'الدورة الثالثة (شهر)', 'type' => 'text'],
        ['id' => 'course3Date', 'label' => 'الدورة الثالثة (تاريخ)', 'type' => 'date'],
        ['id' => 'course3Score', 'label' => 'الدورة الثالثة (100)', 'type' => 'number'],

        // الدورة الرابعة
        ['id' => 'course4Month', 'label' => 'الدورة الرابعة (شهر)', 'type' => 'text'],
        ['id' => 'course4Date', 'label' => 'الدورة الرابعة (تاريخ)', 'type' => 'date'],
        ['id' => 'course4Score', 'label' => 'الدورة الرابعة (100)', 'type' => 'number'],

        // الدورة الخامسة
        ['id' => 'course5Month', 'label' => 'الدورة الخامسة (شهر)', 'type' => 'text'],
        ['id' => 'course5Date', 'label' => 'الدورة الخامسة (تاريخ)', 'type' => 'date'],
        ['id' => 'course5Score', 'label' => 'الدورة الخامسة (100)', 'type' => 'number'],

        // الدورة السادسة
        ['id' => 'course6Month', 'label' => 'الدورة السادسة (شهر)', 'type' => 'text'],
        ['id' => 'course6Date', 'label' => 'الدورة السادسة (تاريخ)', 'type' => 'date'],
        ['id' => 'course6Score', 'label' => 'الدورة السادسة (100)', 'type' => 'number'],

        // الدورة السابعة
        ['id' => 'course7Month', 'label' => 'الدورة السابعة (شهر)', 'type' => 'text'],
        ['id' => 'course7Date', 'label' => 'الدورة السابعة (تاريخ)', 'type' => 'date'],
        ['id' => 'course7Score', 'label' => 'الدورة السابعة (100)', 'type' => 'number'],

        // الدورة الثامنة
        ['id' => 'course8Month', 'label' => 'الدورة الثامنة (شهر)', 'type' => 'text'],
        ['id' => 'course8Date', 'label' => 'الدورة الثامنة (تاريخ)', 'type' => 'date'],
        ['id' => 'course8Score', 'label' => 'الدورة الثامنة (100)', 'type' => 'number'],

        // الدورة التاسعة
        ['id' => 'course9Month', 'label' => 'الدورة التاسعة (شهر)', 'type' => 'text'],
        ['id' => 'course9Date', 'label' => 'الدورة التاسعة (تاريخ)', 'type' => 'date'],
        ['id' => 'course9Score', 'label' => 'الدورة التاسعة (100)', 'type' => 'number'],
],
];

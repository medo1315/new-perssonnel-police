<?php

return [
    'id'          => 'weapons-ban-medical-ledger',
    'name'        => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (طبي)',
    'description' => 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب طبية.',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'أســــم رباعيــًا', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'unit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'banReason', 'label' => 'سبب المنع', 'type' => 'textarea'],
        ['id' => 'banDate', 'label' => 'تاريخ المنع', 'type' => 'date', 'required' => true],
        ['id' => 'duration', 'label' => 'المدة (بالشهور)', 'type' => 'number', 'placeholder' => 'أدخل عدد الشهور...'],
        ['id' => 'liftDate', 'label' => 'تاريخ الرفع', 'type' => 'date'],
    ],
];
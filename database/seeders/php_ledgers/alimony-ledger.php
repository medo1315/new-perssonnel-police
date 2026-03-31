<?php

return [
    'id'          => 'alimony-ledger',
    'name'        => 'دفتر النفقة الشرعية',
    'description' => 'تسجيل ومتابعة النفقات الشرعية الصادرة للأفراد مع بيانات الأحكام والمستحقين.',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاسم رباعياً', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'courtName', 'label' => 'اسم المحكمة', 'type' => 'text'],
        ['id' => 'caseNumber', 'label' => 'رقم القضية', 'type' => 'text'],
        ['id' => 'judgmentDate', 'label' => 'تاريخ الحكم', 'type' => 'date'],
        ['id' => 'monthlyAmount', 'label' => 'المبلغ الشهري', 'type' => 'number'],
        ['id' => 'beneficiaries', 'label' => 'أسماء المستحقين', 'type' => 'textarea'],
    ],
];
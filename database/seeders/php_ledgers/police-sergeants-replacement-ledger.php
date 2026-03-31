<?php

return [
    'id'          => 'police-sergeants-replacement-ledger',
    'name'        => 'دفتر حصر أمناء الشرطة الصادر لهم قرار بالإحلال محل الساده الضباط',
    'description' => 'تسجيل ومتابعة أمناء الشرطة الصادر لهم قرار بالإحلال محل السادة الضباط مع بيانات التقييمات المختلفة.',
    'category'    => 'دفاتر التعيين والتثبيت والإحلال',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'approvalDate', 'label' => 'تاريخ الموافقة', 'type' => 'date'],
        ['id' => 'assignedWork', 'label' => 'العمل المسند إليه', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ صدور القرار', 'type' => 'date'],
        ['id' => 'firstEvaluationDate', 'label' => 'تاريخ التقييم الأول', 'type' => 'date'],
        ['id' => 'secondEvaluationDate', 'label' => 'تاريخ التقييم الثاني', 'type' => 'date'],
        ['id' => 'thirdEvaluationDate', 'label' => 'تاريـخ التقييم الثالث', 'type' => 'date'],
        ['id' => 'fourthEvaluationDate', 'label' => 'تاريخ التقييم الرابع', 'type' => 'date'],
    ],
];
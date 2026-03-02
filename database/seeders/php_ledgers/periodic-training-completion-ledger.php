<?php

return [
    'id'          => 'periodic-training-completion-ledger',
    'name'        => 'دفتر سجل حصر الأفراد الذين أتموا التدريب الدوري العام والتكراري',
    'description' => 'تسجيل ومتابعة الأفراد الذين أتموا التدريب الدوري العام والتكراري.',
    'category'    => '',

    'fields' => [
        ['id' => 'rank', 'label' => 'الدرجات', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــــم رباعيـــــاً', 'type' => 'text'],
        ['id' => 'workType', 'label' => 'جهة أو نوع العمل', 'type' => 'text'],
        ['id' => 'weapon', 'label' => 'السلاح', 'type' => 'text'],
        ['id' => 'firstShootingScore', 'label' => 'الاولي 50 درجة', 'type' => 'number'],
        ['id' => 'secondShootingScore', 'label' => 'الثانية 50 درجة', 'type' => 'number'],
        ['id' => 'totalShootingScore', 'label' => 'المجموع', 'type' => 'number'],
        ['id' => 'finalResult', 'label' => 'النتيجة النهائية 100 درجة', 'type' => 'number'],
        ['id' => 'generalEvaluation', 'label' => 'التقدير العام للدورة', 'type' => 'text'],
        ['id' => 'firstBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
        ['id' => 'firstBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
        ['id' => 'secondBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
        ['id' => 'secondBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
        ['id' => 'thirdBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
        ['id' => 'thirdBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
        ['id' => 'fourthBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
        ['id' => 'fourthBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
    ],
];

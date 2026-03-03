<?php

return [
    'id'          => 'evaluations-ledger',
    'name'        => 'دفتر التقييمات',
    'description' => 'تسجيل تقييمات الأفراد الذين تجاوزت خدمتهم 20 سنة مع القرارات وتواريخ صدورها.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ صدور القرار', 'type' => 'date'],
        ['id' => 'decision', 'label' => 'القرار', 'type' => 'text'],
],
];
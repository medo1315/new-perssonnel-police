<?php

return [
    'id'          => 'reserve-transfer-ledger',
    'name'        => 'دفتر المحالين للإحتياط',
    'description' => 'تسجيل ومتابعة قرارات النقل للاحتياط مع بيانات الأفراد والإجراءات.',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'unit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'transferDecisionNumber', 'label' => 'رقم قرار النقل', 'type' => 'text'],
        ['id' => 'transferDecisionDate', 'label' => 'تاريخ قرار النقل', 'type' => 'date'],
        ['id' => 'transferDate', 'label' => 'تاريخ النقل الفعلي', 'type' => 'date'],
],
];
<?php

return [
    'id'          => 'incentive-bonuses-ledger',
    'name'        => 'دفتــــــــــر العـــلاوات التشجيعيــــة',
    'description' => 'تسجيل ومتابعة العلاوات التشجيعية الممنوحة للأفراد.',
    'category'    => 'دفاتر قيد العلاوات',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــــــــــم  رباعيــــــًا', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'lastPromotionDate', 'label' => 'تاريخ اخر ترقية', 'type' => 'date'],
        ['id' => 'bonusGrantDate', 'label' => 'تاريخ منحة العلاوة لتشجيعية', 'type' => 'date'],
        ['id' => 'bonusAmount', 'label' => 'قيمة العلاوة', 'type' => 'number'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
],
];
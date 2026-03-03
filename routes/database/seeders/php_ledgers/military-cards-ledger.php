<?php

return [
    'id'          => 'military-cards-ledger',
    'name'        => 'دفتر البطاقات العسكرية',
    'description' => 'تسجيل ومتابعة استخراج وتسليم البطاقات العسكرية للأفراد.',
    'category'    => 'دفاتر البطاقات العسكرية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'lastPromotionDate', 'label' => 'تاريخ آخر ترقية', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'searchable-select'],
        ['id' => 'cardNumber', 'label' => 'رقم البطاقة', 'type' => 'text'],
        ['id' => 'issuanceDate', 'label' => 'تاريخ صدورها', 'type' => 'date'],
        ['id' => 'expirationDate', 'label' => 'تاريخ انتهائها', 'type' => 'date'],
        ['id' => 'receiptDate', 'label' => 'تاريخ استلامه', 'type' => 'date'],
        ['id' => 'signature', 'label' => 'توقيع الفرد', 'type' => 'text'],
],
];

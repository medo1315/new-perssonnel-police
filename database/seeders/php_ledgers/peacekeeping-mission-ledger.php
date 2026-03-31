<?php

return [
    'id'          => 'peacekeeping-mission-ledger',
    'name'        => 'دفتر مأمورية حفظ السلام',
    'description' => 'تسجيل ومتابعة مأموريات حفظ السلام.',
    'category'    => 'دفاتر حفظ السلام',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الأســـــم رباعيا', 'type' => 'text'],
        ['id' => 'destinationEntity', 'label' => 'الجهة المنتدب إليها', 'type' => 'text'],
        ['id' => 'travelDate', 'label' => 'تاريخ السفر', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
        ['id' => 'ministerialDecisionNumber', 'label' => 'رقم القرار الوزاري', 'type' => 'text'],
        ['id' => 'country', 'label' => 'الدولة', 'type' => 'text'],
        ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
    ],
];

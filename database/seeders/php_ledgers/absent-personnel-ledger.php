<?php

return [
    'id'          => 'absent-personnel-ledger',
    'name'        => 'دفتر قيد الأفــــــراد المنقطعين عن العمل',
    'description' => 'تسجيل ومتابعة الأفراد المنقطعين عن العمل.',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــم رباعيـــــا', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'absenceDate', 'label' => 'تاريخ الانقطاع', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
        ['id' => 'actionsTaken', 'label' => 'ما تم إجراءات', 'type' => 'textarea'],
],
];
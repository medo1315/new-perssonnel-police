<?php

return [
    'id'          => 'judicial-follow-up-ledger',
    'name'        => ' دفتــر المتابعة القضائية في الدعاوي الجنائية والمدنية',
    'description' => 'تسجيل ومتابعة القضايا والأمور القضائية.',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'reportNumber', 'label' => 'رقم المحضر', 'type' => 'text'],
        ['id' => 'chargesDescription', 'label' => 'وصف التهمة', 'type' => 'textarea'],
        ['id' => 'correspondenceNumber', 'label' => 'رقم المكاتبة', 'type' => 'text'],
        ['id' => 'correspondenceDate', 'label' => 'تاريخ المكاتبة', 'type' => 'date'],
        ['id' => 'judicialActions', 'label' => 'التصرفات القضائية', 'type' => 'textarea'],
        ['id' => 'actionAuthority', 'label' => 'جهة التصرف', 'type' => 'text'],
        ['id' => 'settlementNumber', 'label' => 'رقم التسديد', 'type' => 'text'],
        ['id' => 'settlementDate', 'label' => 'تاريخ التسديد', 'type' => 'date'],
],
];
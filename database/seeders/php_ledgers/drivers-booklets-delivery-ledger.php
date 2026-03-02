<?php

return [
    'id'          => 'drivers-booklets-delivery-ledger',
    'name'        => 'دفتر تسليم كراسات السائقين افراد',
    'description' => 'تسجيل ومتابعة تسليم كراسات السائقين الأفراد.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
        ['id' => 'address', 'label' => 'العنوان', 'type' => 'text'],
        ['id' => 'phoneNumber', 'label' => 'رقم التليفون', 'type' => 'text'],
        ['id' => 'isExported', 'label' => 'تم التصدير او لا', 'type' => 'text'],
        ['id' => 'politicalIssued', 'label' => 'صادر سياسى', 'type' => 'text'],
        ['id' => 'criminalIssued', 'label' => 'صادر جنائى', 'type' => 'text'],
        ['id' => 'politicalIncoming', 'label' => 'وارد سياسى', 'type' => 'text'],
        ['id' => 'criminalIncoming', 'label' => 'وارد جنائى', 'type' => 'text'],
        ['id' => 'recipient', 'label' => 'المستلم', 'type' => 'text'],
    ],
];
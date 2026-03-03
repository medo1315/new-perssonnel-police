<?php

return [
    'id'          => 'conscripts-police-applications-ledger',
    'name'        => 'دفتــــر المجندين الراغبين للعمل بهيئة الشرطة (جندي اول سائق)',
    'description' => 'تسجيل ومتابعة طلبات المجندين الراغبين للعمل بهيئة الشرطة.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
        ['id' => 'address', 'label' => 'العنوان', 'type' => 'text'],
        ['id' => 'politicalIssued', 'label' => 'صادر سياسي', 'type' => 'text'],
        ['id' => 'criminalIssued', 'label' => 'صادر جنائي', 'type' => 'text'],
        ['id' => 'politicalIncoming', 'label' => 'وارد سياسي', 'type' => 'text'],
        ['id' => 'criminalIncoming', 'label' => 'وارد جنائي', 'type' => 'text'],
        ['id' => 'politicalUrgent', 'label' => 'استعجال سياسي', 'type' => 'text'],
        ['id' => 'criminalUrgent', 'label' => 'استعجال جنائي', 'type' => 'text'],
    ],
];
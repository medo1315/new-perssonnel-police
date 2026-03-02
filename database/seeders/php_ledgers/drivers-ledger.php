<?php

return [
    'id'          => 'drivers-ledger',
    'name'        => 'دفتــــر الأفــــــــــــراد الســــــائقين',
    'description' => 'تسجيل ومتابعة بيانات الأفراد السائقين.',
    'category'    => '',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاسم رباعيـاً', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'assignedWork', 'label' => 'العمل المسند اليه', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        [
            'id' => 'vehicleType',
            'label' => 'نوع المركبة',
            'type' => 'multi-select',
            'options' => [
                ['value' => 'المدرعة فهد', 'label' => 'المدرعة فهد'],
                ['value' => 'سيارات ثقيلة', 'label' => 'سيارات ثقيلة'],
                ['value' => 'سيارات خفيفة', 'label' => 'سيارات خفيفة'],
                ['value' => 'موتوسيكل', 'label' => 'موتوسيكل'],
            ]
        ],
        ['id' => 'squadronLocation', 'label' => 'مكان انعقاد الفرقة', 'type' => 'text'],
        ['id' => 'durationFrom', 'label' => 'من', 'type' => 'date'],
        ['id' => 'durationTo', 'label' => 'إلي', 'type' => 'date'],
        ['id' => 'licenseNumber', 'label' => 'رقم رخصة القيادة', 'type' => 'text'],
],
];
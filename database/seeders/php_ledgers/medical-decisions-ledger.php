<?php

return [
    'id'          => 'medical-decisions-ledger',
    'name'        => 'دفتـــر قيد الافراد العاملين بالقرارات الطبية (عمل خفيف - المرضى النفسيين - قرار 259- مادة 51)',
    'description' => 'تسجيل ومتابعة الأفراد العاملين بالقرارات الطبية لعمل خفيف والمرضى النفسيين طبقاً لقرار 259 مادة 51.',
    'category'    => 'دفاتر الشئون الطبية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســم رباعيــــاً', 'type' => 'text'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'commissionPresentationDate', 'label' => 'تـــاريــخ العرض على القومسيون', 'type' => 'date'],
        ['id' => 'commissionResult', 'label' => 'نتيجــــة العرض على القومسيون', 'type' => 'text'],
        ['id' => 'medicalCommitteeDecision66', 'label' => 'قرار اللجنة الطبية مادة 66سابقا ماده 51 حالياً', 'type' => 'text'],
        ['id' => 'decision259', 'label' => 'قرار 259', 'type' => 'text'],
        ['id' => 'lightWorkDecision', 'label' => 'قرار عمل خفيف', 'type' => 'text'],
        ['id' => 'mentalPatientsDecision', 'label' => 'مرضى نفسيين', 'type' => 'text'],
        ['id' => 'announcementDate', 'label' => 'تاريخ اعلان الفرد بنتيجة القومسيون', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
        ['id' => 'removeFromWeaponsBan', 'label' => 'إزالة من قائمة الممنوعين من حمل السلاح', 'type' => 'boolean'],
    ],
];

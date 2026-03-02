<?php

return [
    'id'          => 'disciplinary-cases-register-ledger',
    'name'        => 'مسلسل قيد الدعاوي التأديبية الابتدائية',
    'description' => 'تسجيل ومتابعة الدعاوي التأديبية الابتدائية مع بيانات الإحالة والقيد.',
    'category'    => 'دفاتر مجالس التأديب',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'fullName', 'label' => 'الاســــــم', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'referralDecision', 'label' => 'رقم قرار الإحالة وتاريخ قرار الإحالة', 'type' => 'text'],
        ['id' => 'entity', 'label' => 'الجهـــــة', 'type' => 'text'],
        ['id' => 'caseNumber', 'label' => 'رقم الدعوي التأدبية الابتدائية', 'type' => 'text'],
        ['id' => 'registrationDate', 'label' => 'تاريخ قيد الدعوي التأدبية الابتدائية', 'type' => 'date'],
    ],
];
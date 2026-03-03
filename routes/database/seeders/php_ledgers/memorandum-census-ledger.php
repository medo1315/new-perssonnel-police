<?php

return [
    'id'          => 'memorandum-census-ledger',
    'name'        => 'دفتـــر حصر المذكـــــرات',
    'description' => 'تسجيل ومتابعة حصر المذكرات.',
    'category'    => 'دفاتر الجزاءات ومحوها',

    'fields' => [
        ['id' => 'workUnit', 'label' => 'الجهة', 'type' => 'searchable-select'],
        ['id' => 'violationDescription', 'label' => 'وصف المخالفة', 'type' => 'textarea'],
        ['id' => 'absenceClause', 'label' => 'بند الغياب', 'type' => 'text'],
        ['id' => 'attendanceClause', 'label' => 'بند الحضور', 'type' => 'text'],
        ['id' => 'penalty', 'label' => 'الجزاء', 'type' => 'text'],
        ['id' => 'orderFrom', 'label' => 'بأمر من', 'type' => 'text'],
        ['id' => 'signatureBy', 'label' => 'توقيع', 'type' => 'text'],
        ['id' => 'majorNumber', 'label' => 'رقم كبرى', 'type' => 'text'],
        ['id' => 'minorNumber', 'label' => 'رقم صغرى', 'type' => 'text'],
        ['id' => 'recipient', 'label' => 'المستلم', 'type' => 'text'],
    ],
];
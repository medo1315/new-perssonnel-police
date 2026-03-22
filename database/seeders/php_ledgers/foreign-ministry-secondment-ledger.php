<?php

return [
    'id'          => 'foreign-ministry-secondment-ledger',
    'name'        => 'دفتر ندب وزارة الخارجية',
    'description' => 'تسجيل ومتابعة ندب وزارة الخارجية ومأموريات قوات حفظ السلام.',
    'category'    => 'دفاتر الحج والعمرة والإعارة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــم', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
        ['id' => 'secondmentStartDate', 'label' => 'من', 'type' => 'date'],
        ['id' => 'secondmentEndDate', 'label' => 'إلى', 'type' => 'date'],
        ['id' => 'delegatedUnit', 'label' => 'الجهة المنتدب إليها', 'type' => 'text'],
        ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
    ],

];
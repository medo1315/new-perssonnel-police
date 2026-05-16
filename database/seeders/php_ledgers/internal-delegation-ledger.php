<?php

return [
    'id'          => 'internal-delegation-ledger',
    'name'        => 'دفتر الندب الداخلي',
    'description' => 'تسجيل ومتابعة الندب الداخلي للأفراد.',
    'category'    => 'دفاتر التنقلات و الندب',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــــــــم', 'type' => 'text'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
        ['id' => 'decisionDate', 'label' => 'تاريخة', 'type' => 'date'],
        ['id' => 'delegationFrom', 'label' => 'من', 'type' => 'date'],
        ['id' => 'delegationTo', 'label' => 'الي', 'type' => 'date'],
        ['id' => 'delegatedUnit', 'label' => 'الجهة المنتدب اليها', 'type' => 'text'],
        ['id' => 'delegationReason', 'label' => 'سبب الانتداب', 'type' => 'text'],
        ['id' => 'departureDate', 'label' => 'تاريخ القيام', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
],
];

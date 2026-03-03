<?php

return [
    'id'          => 'secret-reports-appeal-ledger',
    'name'        => 'دفتر التظلم من التقارير السرية',
    'description' => 'تسجيل ومتابعة التظلمات من التقارير السرية.',
    'category'    => 'دفاتر التقارير السرية',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'اســــــــــم', 'type' => 'text'],
        ['id' => 'previousReportGrade', 'label' => 'درجة التقرير السري السابق', 'type' => 'text'],
        ['id' => 'appealedReportGrade', 'label' => 'درجة التقرير المتظلم منه', 'type' => 'text'],
        ['id' => 'appealDate', 'label' => 'تاريخ التظلم', 'type' => 'date'],
        ['id' => 'appealResult', 'label' => 'نتيجة التظلم', 'type' => 'text'],
],
];
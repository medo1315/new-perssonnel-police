<?php

return [
    'id'          => 'service-termination-evaluation-ledger',
    'name'        => 'دفتر قيد إنهاء الخدمة للتقييم',
    'description' => 'تسجيل ومتابعة إنهاء الخدمة للتقييم مع بيانات المعاش والإجازات والخدمة الفعلية.',
    'category'    => 'دفاتر إنهاء الخدمة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســــــــم رباعياً', 'type' => 'text'],
        ['id' => 'workplace', 'label' => 'جهة العمل', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'appointmentDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'terminationDecisionNumber', 'label' => 'رقم قرار إنهاء الخدمة للتقييم', 'type' => 'text'],
        ['id' => 'terminationDecisionDate', 'label' => 'تاريخ قرار إنهاء الخدمة للتقييم', 'type' => 'date'],
        ['id' => 'pensionFileNumber', 'label' => 'رقم إرسال ملف المعاش', 'type' => 'text'],
        ['id' => 'pensionFileDate', 'label' => 'تاريخ إرسال ملف المعاش', 'type' => 'date'],
        ['id' => 'availableLeaveFileNumber', 'label' => 'رقم إرسال متوفر الإجازات', 'type' => 'text'],
        ['id' => 'availableLeaveFileDate', 'label' => 'تاريخ إرسال متوفر الإجازات', 'type' => 'date'],
        ['id' => 'actualServiceYears', 'label' => 'عدد سنوات الخدمة الفعلية', 'type' => 'number'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
    ],
];
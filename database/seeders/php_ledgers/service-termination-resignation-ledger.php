<?php

return [
    'id'          => 'service-termination-resignation-ledger',
    'name'        => 'دفتر إنهاء الخدمة (( بالاستقالة ))',
    'description' => 'تسجيل ومتابعة إنهاء الخدمة للأفراد بسبب الاستقالة.',
    'category'    => 'دفاتر إنهاء الخدمة',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
        ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
        ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'searchable-select'],
        
        ['id' => 'resignationRequestDate', 'label' => 'تاريخ تقديم طلب الاستقالة', 'type' => 'date'],
        ['id' => 'resignationDecisionNotificationDate', 'label' => 'تاريخ إعلانه بالبت في الاستقالة', 'type' => 'date'],
        
        // إرسال الأوراق للوزارة
        ['id' => 'papersToMinistryNumber', 'label' => 'رقم إرسال الأوراق للوزارة', 'type' => 'text'],
        ['id' => 'papersToMinistryDate', 'label' => 'تاريخ إرسال الأوراق للوزارة', 'type' => 'date'],
        
        ['id' => 'resignationResponseDate', 'label' => 'تاريخ الرد على الاستقالة', 'type' => 'date'],
        
        // إرسال ملف المعاش
        ['id' => 'pensionFileSentNumber', 'label' => 'رقم إرسال ملف المعاش', 'type' => 'text'],
        ['id' => 'pensionFileSentDate', 'label' => 'تاريخ إرسال ملف المعاش', 'type' => 'date'],
        
        ['id' => 'resignationWithdrawalRequestDate', 'label' => 'تاريخ طلب العدول', 'type' => 'date'],
        
        // إرسال العدول للوزارة
        ['id' => 'withdrawalToMinistryNumber', 'label' => 'رقم إرسال العدول للوزارة', 'type' => 'text'],
        ['id' => 'withdrawalToMinistryDate', 'label' => 'تاريخ إرسال العدول للوزارة', 'type' => 'date'],
        
        // الموافقة على إعادة تعيينه
        ['id' => 'reappointmentApprovalNumber', 'label' => 'رقم الموافقة على إعادة تعيينه', 'type' => 'text'],
        ['id' => 'reappointmentApprovalDate', 'label' => 'تاريخ الموافقة على إعادة تعيينه', 'type' => 'date'],
        
        ['id' => 'leaveBalancePayoutRefusalNotification', 'label' => 'إعلانه بعدم صرف متوفر الإجازات', 'type' => 'text'],
        ['id' => 'returnToWorkDate', 'label' => 'تاريخ حضوره لاستلام العمل', 'type' => 'date'],
        ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
],
];

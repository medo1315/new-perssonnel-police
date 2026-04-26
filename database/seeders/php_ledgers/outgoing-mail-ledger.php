<?php

return [
    'id'          => 'outgoing-mail-ledger',
    'name'        => 'دفتــــر الصــــــــــادر',
    'description' => 'تسجيل ومتابعة الخطابات الصادرة.',
    'category'    => '',

    'fields' => [
        ['id' => 'letterSubject', 'label' => 'الخطاب الصادر', 'type' => 'text'],
        ['id' => 'recipient', 'label' => 'الجهة الصادر لها الخطاب', 'type' => 'text'],
        ['id' => 'copybookNumber', 'label' => 'رقم و صحفه دفتر الكوبيا', 'type' => 'text'],
        ['id' => 'attachmentsCount', 'label' => 'عدد المرفقات', 'type' => 'number'],
        ['id' => 'attachment', 'label' => 'المرفق', 'type' => 'attachment'],
        ['id' => 'letterSummary', 'label' => 'ملخص الخطاب الصادر', 'type' => 'textarea'],
        ['id' => 'senderDepartment', 'label' => 'القلم الصادر منه الخطاب', 'type' => 'text'],
        ['id' => 'repliedIncomingLetter', 'label' => 'المكاتبة السابق ورودها المجاب عنها بالخطاب الصادر', 'type' => 'text'],
        ['id' => 'urgencyCertificate', 'label' => 'افادات الاستجعال', 'type' => 'text'],
        ['id' => 'replyIncomingLetterNumber', 'label' => 'رقم المكاتبة الواردة ردًا علي الخطاب الصادر (خانة التسديد)', 'type' => 'text'],
        ['id' => 'replyIncomingLetterDate', 'label' => 'تاريخ المكاتبة الواردة ردًا علي الخطاب الصادر (خانة التسديد)', 'type' => 'date'],
        ['id' => 'replyRequired', 'label' => 'مطلوب الرد أم لا؟', 'type' => 'text'],
],
];

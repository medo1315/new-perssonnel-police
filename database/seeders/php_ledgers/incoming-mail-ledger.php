<?php

return [
    'id'          => 'incoming-mail-ledger',
    'name'        => 'دفتــــر الــــــــــوارد',
    'description' => 'تسجيل ومتابعة الخطابات الواردة.',
    'category'    => 'عام',

    'fields' => [
        ['id' => 'incomingLetterNumber', 'label' => 'رقم المكاتبة الواردة', 'type' => 'text'],
        ['id' => 'incomingLetterDate', 'label' => 'تاريخ المكاتبة الواردة', 'type' => 'date'],
        ['id' => 'letterSubject', 'label' => 'الخطاب الوارد', 'type' => 'text'],
        ['id' => 'sender', 'label' => 'الجهة الوارد منها الخطاب', 'type' => 'text'],
        ['id' => 'copybookNumber', 'label' => 'رقم و صحفه دفتر الكوبيا', 'type' => 'text'],
        ['id' => 'attachmentsCount', 'label' => 'عدد المرفقات', 'type' => 'number'],
        ['id' => 'attachment', 'label' => 'المرفق', 'type' => 'attachment'],
        ['id' => 'letterSummary', 'label' => 'ملخص الخطاب الوارد', 'type' => 'textarea'],
        ['id' => 'recipientDepartment', 'label' => 'القلم الوارد إليه الخطاب', 'type' => 'text'],
        ['id' => 'repliedOutgoingLetter', 'label' => 'المكاتبة الصادرة السابق الإجابة عليها بالخطاب الوارد', 'type' => 'text'],
        ['id' => 'urgencyCertificate', 'label' => 'افادات الاستعجال', 'type' => 'text'],
        ['id' => 'replyOutgoingLetterNumber', 'label' => 'رقم المكاتبة الصادرة ردًا علي الخطاب الوارد (خانة التسديد)', 'type' => 'text'],
        ['id' => 'replyOutgoingLetterDate', 'label' => 'تاريخ المكاتبة الصادرة ردًا علي الخطاب الوارد (خانة التسديد)', 'type' => 'date'],
        ['id' => 'replyRequired', 'label' => 'مطلوب الرد أم لا؟', 'type' => 'text'],
    ],
];

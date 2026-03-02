<?php

$dir = __DIR__ . '/database/seeders/php_ledgers';

// 1. Create missing ledgers for Section 1
$section1_ledgers = [
    'census-103-officers' => 'دفتر حصر 103 أفراد قوة ( أمناء )',
    'census-103-assistants' => 'دفتر حصر 103 أفراد قوة ( مساعدين )',
    'census-103-deputies' => 'دفتر حصر 103 أفراد قوة ( مندوبين )',
    'census-103-soldiers' => 'دفتر حصر 103 أفراد قوة ( صف وجنود )',
    'census-103-security-aides' => 'دفتر حصر 103 أفراد قوة ( معاوني الأمن )',
];

foreach ($section1_ledgers as $id => $name) {
    if (!file_exists("$dir/$id.php")) {
        $content = "<?php\n\nreturn [\n    'id'          => '$id',\n    'name'        => '$name',\n    'description' => 'تسجيل حصر القوة 103.',\n    'category'    => 'أولاً: دفاتر حصر القوة',\n    'fields' => [\n        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],\n        ['id' => 'fullName', 'label' => 'الأســــــم', 'type' => 'text'],\n        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],\n        ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],\n    ],\n];";
        file_put_contents("$dir/$id.php", $content);
    }
}

// 2. Map existing ledgers to sections from image
$mapping = [
    // Section 2: دفاتر إنهاء الخدمة
    'pensions-register-ledger.php' => 'ثانياً: دفاتر إنهاء الخدمة',
    'service-termination-absence-ledger.php' => 'ثانياً: دفاتر إنهاء الخدمة',
    'service-termination-death-ledger.php' => 'ثانياً: دفاتر إنهاء الخدمة',
    'service-termination-evaluation-ledger.php' => 'ثانياً: دفاتر إنهاء الخدمة',
    'service-termination-ledger.php' => 'ثانياً: دفاتر إنهاء الخدمة',
    'service-termination-retirement-ledger.php' => 'ثانياً: دفاتر إنهاء الخدمة',
    'leave-balance-ledger.php' => 'ثانياً: دفاتر إنهاء الخدمة',
    
    // Section 3: دفاتر الشئون الطبية
    'disease-reporting-ledger.php' => 'ثالثاً: دفاتر الشئون الطبية',
    'medical-decisions-ledger.php' => 'ثالثاً: دفاتر الشئون الطبية',
    'sick-leave-ledger.php' => 'ثالثاً: دفاتر الشئون الطبية',
    
    // Section 4: دفاتر شئون المنحرفين
    'suspended-personnel-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'weapons-ban-criminal-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'weapons-ban-medical-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'weapons-ban-political-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'reserve-transfer-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'judicial-follow-up-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'alimony-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'monthly-installments-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'absent-personnel-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',
    'complaints-ledger.php' => 'رابعاً: دفاتر شئون المنحرفين',

    // Section 5: دفاتر الجزاءات ومحوها
    'memorandum-census-ledger.php' => 'خامساً: دفاتر الجزاءات ومحوها',
    'minor-penalties-ledger.php' => 'خامساً: دفاتر الجزاءات ومحوها',
    'penalties-clearance-ledger.php' => 'خامساً: دفاتر الجزاءات ومحوها',
    
    // Section 6: دفاتر التعيين والتثبيت والإحلال
    'police-sergeants-replacement-ledger.php' => 'سادساً: دفاتر التعيين والتثبيت والإحلال',
    'evaluation-confirmation-ledger.php' => 'سادساً: دفاتر التعيين والتثبيت والإحلال',
    'probation-period-ledger.php' => 'سادساً: دفاتر التعيين والتثبيت والإحلال',
    'conscripts-police-applications-ledger.php' => 'سادساً: دفاتر التعيين والتثبيت والإحلال',

    // Section 7: دفاتر التنقلات والندب
    'external-departments-transfers-ledger.php' => 'سابعاً: دفاتر التنقلات والندب',
    'internal-transfers-ledger.php' => 'سابعاً: دفاتر التنقلات والندب',
    'internal-delegation-ledger.php' => 'سابعاً: دفاتر التنقلات والندب',
    'external-delegation-ledger.php' => 'سابعاً: دفاتر التنقلات والندب',
    
    // Section 8: الترقيات
    'officers-promotions-ledger.php' => 'ثامناً: الترقيات',
    'promotions-assistants-ledger.php' => 'ثامناً: الترقيات',
    'promotions-deputies-ledger.php' => 'ثامناً: الترقيات',
    'promotions-soldiers-ledger.php' => 'ثامناً: الترقيات',
    'postponed-promotions-ledger.php' => 'ثامناً: الترقيات',
    'assistants-officers-promotions-ledger.php' => 'ثامناً: الترقيات',
    
    // Section 9: دفاتر التأهيل للترقي للدرجة الأعلى
    'assistants-candidates-ledger.php' => 'تاسعاً: دفاتر التأهيل للترقي للدرجة الأعلى',
    'officers-candidates-ledger.php' => 'تاسعاً: دفاتر التأهيل للترقي للدرجة الأعلى',
    'promotion-training-groups-ledger.php' => 'تاسعاً: دفاتر التأهيل للترقي للدرجة الأعلى',
    
    // Section 10: دفاتر الفرق التدريبية
    'educational-teams-assistants-ledger.php' => 'عاشراً: دفاتر الفرق التدريبية',
    'educational-teams-officers-ledger.php' => 'عاشراً: دفاتر الفرق التدريبية',
    'educational-teams-soldiers-ledger.php' => 'عاشراً: دفاتر الفرق التدريبية',
    'periodic-training-completion-ledger.php' => 'عاشراً: دفاتر الفرق التدريبية',
    
    // Section 11: دفاتر التقارير السرية
    'secret-reports-ledger.php' => 'الحادي عشر: دفاتر التقارير السرية',
    'secret-reports-appeal-ledger.php' => 'الحادي عشر: دفاتر التقارير السرية',
    
    // Section 13: دفاتر الانتساب
    'high-qualifications-ledger.php' => 'الثالث عشر: دفاتر الانتساب',
    
    // Section 14: دفاتر قيد العلاوات
    'incentive-bonuses-ledger.php' => 'الرابع عشر: دفاتر قيد العلاوات',
    'bonuses-register-ledger.php' => 'الرابع عشر: دفاتر قيد العلاوات',
    
    // Section 15: دفاتر الميزانية
    'drivers-ledger.php' => 'الخامس عشر: دفاتر الميزانية',
    'additional-salaries-ledger.php' => 'الخامس عشر: دفاتر الميزانية',
    'professionals-additional-salaries-ledger.php' => 'الخامس عشر: دفاتر الميزانية',
    'drivers-booklets-delivery-ledger.php' => 'الخامس عشر: دفاتر الميزانية',
    
    // Section 16: دفاتر الحج والعمرة والإعارة
    'hajj-umrah-ledger.php' => 'السادس عشر: دفاتر الحج والعمرة والإعارة',
    'special-leave-ledger.php' => 'السادس عشر: دفاتر الحج والعمرة والإعارة',
    'foreign-ministry-secondment-ledger.php' => 'السادس عشر: دفاتر الحج والعمرة والإعارة',
    'annual-leave-ledger.php' => 'السادس عشر: دفاتر الحج والعمرة والإعارة',
    'emergency-leave-ledger.php' => 'السادس عشر: دفاتر الحج والعمرة والإعارة',
    
    // Section 18: دفاتر الطابور الثقافي
    'cultural-parade-attendance-ledger.php' => 'الثامن عشر: دفاتر الطابور الثقافي',
    'cultural-training-follow-up-ledger.php' => 'الثامن عشر: دفاتر الطابور الثقافي',
    'cultural-topic-ledger.php' => 'الثامن عشر: دفاتر الطابور الثقافي',
    
    // Section 19: دفاتر مجالس التأديب
    'disciplinary-cases-register-ledger.php' => 'التاسع عشر: دفاتر مجالس التأديب',
    
    // General / Others
    'daily-conditions-ledger.php' => 'أولاً: المكاتبات واليوميات الإحصائية',
    'outgoing-mail-ledger.php' => 'أولاً: المكاتبات واليوميات الإحصائية',
];

foreach ($mapping as $file => $category) {
    $path = $dir . '/' . $file;
    if (file_exists($path)) {
        $content = file_get_contents($path);
        $content = preg_replace("/'category'\s*=>\s*'.*?'/", "'category'    => '$category'", $content);
        file_put_contents($path, $content);
        echo "Updated $file\n";
    }
}

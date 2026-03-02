<?php

return [
    'id'          => 'financial-deduction-ledger',
    'name'        => 'دفتر الخصم المالي',
    'description' => 'تسجيل ومتابعة الخصومات المالية والجزاءات الموقعة على الأفراد.',
    'category'    => 'دفاتر الجزاءات ومحوها',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم', 'type' => 'text'],
        ['id' => 'violationDescription', 'label' => 'وصف نوع المخالفة', 'type' => 'textarea'],
        
        // الجزاء الموقع
        ['id' => 'deductionDays', 'label' => 'الجزاء الموقع (خصم)', 'type' => 'text'],
        ['id' => 'absenceWithoutLeave', 'label' => 'الجزاء الموقع (غياب بدون إذن)', 'type' => 'text'],
        
        ['id' => 'deductionMonth', 'label' => 'شهر الخصم', 'type' => 'select', 'options' => [
            ['value' => 'يناير', 'label' => 'يناير'],
            ['value' => 'فبراير', 'label' => 'فبراير'],
            ['value' => 'مارس', 'label' => 'مارس'],
            ['value' => 'إبريل', 'label' => 'إبريل'],
            ['value' => 'مايو', 'label' => 'مايو'],
            ['value' => 'يونيه', 'label' => 'يونيه'],
            ['value' => 'يوليه', 'label' => 'يوليه'],
            ['value' => 'أغسطس', 'label' => 'أغسطس'],
            ['value' => 'سبتمبر', 'label' => 'سبتمبر'],
            ['value' => 'أكتوبر', 'label' => 'أكتوبر'],
            ['value' => 'نوفمبر', 'label' => 'نوفمبر'],
            ['value' => 'ديسمبر', 'label' => 'ديسمبر'],
        ]],
],
];

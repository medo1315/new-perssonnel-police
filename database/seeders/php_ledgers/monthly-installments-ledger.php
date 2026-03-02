<?php

return [
    'id'          => 'monthly-installments-ledger',
    'name'        => 'دفتر القروض والاقساط المستحقة',
    'description' => 'تسجيل ومتابعة الأقساط الشهرية للأفراد مع تفصيل المدفوعات الشهرية.',
    'category'    => 'دفاتر شئون المنحرفين',

    'fields' => [
        ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
        ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
        ['id' => 'fullName', 'label' => 'الاســـــــــم رباعيـــــــــا', 'type' => 'text'],
        
        // المبلغ (جنيه / قرش)
        ['id' => 'amountPounds', 'label' => 'المبلغ (جنيه)', 'type' => 'number'],
        ['id' => 'amountPiasters', 'label' => 'المبلغ (قرش)', 'type' => 'number'],
        
        ['id' => 'loanType', 'label' => 'نوع القرض', 'type' => 'text'],
        ['id' => 'installmentsCount', 'label' => 'عدد الأقساط', 'type' => 'number'],
        ['id' => 'startDate', 'label' => 'تاريخ بداية القسط', 'type' => 'date'],
        ['id' => 'endDate', 'label' => 'تاريخ نهاية القسط', 'type' => 'date'],
        
        // الشهور
        ['id' => 'january', 'label' => 'يناير', 'type' => 'number'],
        ['id' => 'february', 'label' => 'فبراير', 'type' => 'number'],
        ['id' => 'march', 'label' => 'مارس', 'type' => 'number'],
        ['id' => 'april', 'label' => 'إبريل', 'type' => 'number'],
        ['id' => 'may', 'label' => 'مايو', 'type' => 'number'],
        ['id' => 'june', 'label' => 'يونيه', 'type' => 'number'],
        ['id' => 'july', 'label' => 'يوليه', 'type' => 'number'],
        ['id' => 'august', 'label' => 'أغسطس', 'type' => 'number'],
        ['id' => 'september', 'label' => 'سبتمبر', 'type' => 'number'],
        ['id' => 'october', 'label' => 'أكتوبر', 'type' => 'number'],
        ['id' => 'november', 'label' => 'نوفمبر', 'type' => 'number'],
        ['id' => 'december', 'label' => 'ديسمبر', 'type' => 'number'],
],
];
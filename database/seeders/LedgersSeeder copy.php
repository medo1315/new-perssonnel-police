<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class LedgersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
public function run(): void
    {
        $ledgers = [

            // 1) دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)
            [
                'id'          => 'weapons-ban-criminal-ledger',
                'name'        => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)',
                'description' => 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب جنائية.',
                'category'    => 'المنوعات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م',                          'type' => 'number',   'required' => true],
                    ['id' => 'fullName',     'label' => 'أســــم رباعيــًا',         'type' => 'text'],
                    ['id' => 'rank',         'label' => 'الدرجة',                    'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة',               'type' => 'text'],
                    ['id' => 'unit',         'label' => 'جهة العمل',                'type' => 'text'],
                    ['id' => 'banReason',    'label' => 'سبب المنع',                'type' => 'textarea'],
                    ['id' => 'banDate',      'label' => 'تاريخ المنع',              'type' => 'date'],
                    ['id' => 'liftDate',     'label' => 'تاريخ رفعه من المنع',      'type' => 'date'],
                    ['id' => 'notes',        'label' => 'ملاحظات',                  'type' => 'textarea'],
                ],
            ],

            // 2) دفتر قيد الأفراد الممنوعين من حمل السلاح (سياسي)
            [
                'id'          => 'weapons-ban-political-ledger',
                'name'        => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (سياسي)',
                'description' => 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب سياسية.',
                'category'    => 'المنوعات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م',                          'type' => 'number',   'required' => true],
                    ['id' => 'fullName',     'label' => 'أســــم رباعيــًا',         'type' => 'text'],
                    ['id' => 'rank',         'label' => 'الدرجة',                    'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة',               'type' => 'text'],
                    ['id' => 'unit',         'label' => 'جهة العمل',                'type' => 'text'],
                    ['id' => 'banReason',    'label' => 'سبب المنع',                'type' => 'textarea'],
                    ['id' => 'banDate',      'label' => 'تاريخ المنع',              'type' => 'date'],
                    ['id' => 'liftDate',     'label' => 'تاريخ رفعه من المنع',      'type' => 'date'],
                    ['id' => 'notes',        'label' => 'ملاحظات',                  'type' => 'textarea'],
                ],
            ],

            // 3) دفتر قيد الأفراد الممنوعين من حمل السلاح (طبي)
            [
                'id'          => 'weapons-ban-medical-ledger',
                'name'        => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (طبي)',
                'description' => 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب طبية.',
                'category'    => 'المنوعات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م',                          'type' => 'number',   'required' => true],
                    ['id' => 'fullName',     'label' => 'أســــم رباعيــًا',         'type' => 'text'],
                    ['id' => 'rank',         'label' => 'الدرجة',                    'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة',               'type' => 'text'],
                    ['id' => 'unit',         'label' => 'جهة العمل',                'type' => 'text'],
                    ['id' => 'banReason',    'label' => 'سبب المنع',                'type' => 'textarea'],
                    ['id' => 'banDate',      'label' => 'تاريخ المنع',              'type' => 'date'],
                    ['id' => 'liftDate',     'label' => 'تاريخ رفعه من المنع',      'type' => 'date'],
                    ['id' => 'notes',        'label' => 'ملاحظات',                  'type' => 'textarea'],
                ],
            ],

            // 4) دفتر النقل للاحتياط
            [
                'id'          => 'reserve-transfer-ledger',
                'name'        => 'دفتر النقل للاحتياط',
                'description' => 'تسجيل ومتابعة قرارات النقل للاحتياط مع بيانات الأفراد والإجراءات.',
                'category'    => 'النقلات',

                'fields' => [
                    ['id' => 'serialNumber',            'label' => 'م',                'type' => 'number', 'required' => true],
                    ['id' => 'fullName',                'label' => 'الاسم',            'type' => 'text'],
                    ['id' => 'rank',                    'label' => 'الدرجة',           'type' => 'text'],
                    ['id' => 'policeNumber',            'label' => 'رقم الشرطة',       'type' => 'text'],
                    ['id' => 'unit',                    'label' => 'جهة العمل',        'type' => 'text'],
                    ['id' => 'birthDate',               'label' => 'تاريخ الميلاد',    'type' => 'date'],
                    ['id' => 'hireDate',         'label' => 'تاريخ التعيين',    'type' => 'date'],
                    ['id' => 'transferDecisionNumber',  'label' => 'رقم قرار النقل',   'type' => 'text'],
                    ['id' => 'transferDecisionDate',    'label' => 'تاريخ قرار النقل', 'type' => 'date'],
                    ['id' => 'transferDate',            'label' => 'تاريخ النقل الفعلي', 'type' => 'date'],
                    ['id' => 'notes',                   'label' => 'ملاحظات',          'type' => 'textarea'],
                ],
            ],

            // 5) دفتر النفقة الشرعية
            [
                'id'          => 'alimony-ledger',
                'name'        => 'دفتر النفقة الشرعية',
                'description' => 'تسجيل ومتابعة النفقات الشرعية الصادرة للأفراد مع بيانات الأحكام والمستحقين.',
                'category'    => 'النفقات',

                'fields' => [
                    ['id' => 'serialNumber',   'label' => 'م',            'type' => 'number', 'required' => true],
                    ['id' => 'fullName',       'label' => 'الاسم',        'type' => 'text'],
                    ['id' => 'rank',           'label' => 'الدرجة',       'type' => 'text'],
                    ['id' => 'policeNumber',   'label' => 'رقم الشرطة',   'type' => 'text'],
                    ['id' => 'courtName',      'label' => 'اسم المحكمة',  'type' => 'text'],
                    ['id' => 'caseNumber',     'label' => 'رقم القضية',   'type' => 'text'],
                    ['id' => 'judgmentDate',   'label' => 'تاريخ الحكم',  'type' => 'date'],
                    ['id' => 'monthlyAmount',  'label' => 'المبلغ الشهري','type' => 'number'],
                    ['id' => 'beneficiaries',  'label' => 'أسماء المستحقين', 'type' => 'textarea'],
                    ['id' => 'notes',          'label' => 'ملاحظات',      'type' => 'textarea'],
                ],
            ],

            // 6) دفتر الاقساط الشهرية (مثال على وجود placeholder)
            [
                'id'          => 'installments-ledger',
                'name'        => 'دفتر الاقساط الشهرية',
                'description' => 'تسجيل ومتابعة الأقساط الشهرية للأفراد مع تفصيل المدفوعات الشهرية.',
                'category'    => 'الأقساط',

                'fields' => [
                    ['id' => 'serialNumber',        'label' => 'م',                    'type' => 'number', 'required' => true],
                    ['id' => 'fullName',            'label' => 'الاســـــــم رباعيـــاً', 'type' => 'text'],
                    ['id' => 'rank',                'label' => 'الدرجة',               'type' => 'text'],
                    ['id' => 'amountPounds',        'label' => 'المبلغ (جنيه)',       'type' => 'number', 'meta' => ['placeholder' => 'مثال: 1500']],
                    ['id' => 'amountPiasters',      'label' => 'المبلغ (قرش)',        'type' => 'number', 'meta' => ['placeholder' => 'مثال: 75']],
                    ['id' => 'loanType',            'label' => 'نوع القرض',           'type' => 'text',   'meta' => ['placeholder' => 'مثال: قرض شخصي']],
                    ['id' => 'installmentsCount',   'label' => 'عدد الأقساط',         'type' => 'number', 'meta' => ['placeholder' => 'مثال: 12']],
                    ['id' => 'startDate',           'label' => 'تاريخ بداية القسط',   'type' => 'date'],
                    ['id' => 'endDate',             'label' => 'تاريخ نهاية القسط',   'type' => 'date'],
                    ['id' => 'notes',               'label' => 'ملاحظــــات',         'type' => 'textarea'],

                    // الشهور – هتعامل معاها كـ نص/رقم عادي
                    ['id' => 'january',   'label' => 'ينــايـــر',   'type' => 'text'],
                    ['id' => 'february',  'label' => 'فــــبرايــر', 'type' => 'text'],
                    ['id' => 'march',     'label' => 'مــارس',      'type' => 'text'],
                    ['id' => 'april',     'label' => 'إبـــــريل',  'type' => 'text'],
                    ['id' => 'may',       'label' => 'مــــايــــو', 'type' => 'text'],
                    ['id' => 'june',      'label' => 'يــونـيــه',  'type' => 'text'],
                    ['id' => 'july',      'label' => 'يــولـــيــه','type' => 'text'],
                    ['id' => 'august',    'label' => 'أغسطس',      'type' => 'text'],
                    ['id' => 'september', 'label' => 'سبتمبــر',   'type' => 'text'],
                    ['id' => 'october',   'label' => 'اكــتــوبــر','type' => 'text'],
                    ['id' => 'november',  'label' => 'نــوفـمــبر', 'type' => 'text'],
                    ['id' => 'december',  'label' => 'ديسمــــبر', 'type' => 'text'],
                ],
            ],

            // 7) دفتـــر قيد الافراد العاملين بالقرارات الطبية (عمل خفيف - المرضى النفسيين - قرار 259- مادة 51)
            [
                'id'          => 'medical-decisions-ledger',
                'name'        => 'دفتـــر قيد الافراد العاملين بالقرارات الطبية (عمل خفيف - المرضى النفسيين - قرار 259- مادة 51)',
                'description' => 'تسجيل ومتابعة الأفراد العاملين بالقرارات الطبية لعمل خفيف والمرضى النفسيين طبقاً لقرار 259 مادة 51.',
                'category'    => 'القرارات الطبية',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاســم رباعيــــاً', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'commissionPresentationDate', 'label' => 'تـــاريــخ العرض على القومسيون', 'type' => 'date'],
                    ['id' => 'commissionResult', 'label' => 'نتيجــــة العرض على القومسيون', 'type' => 'text'],
                    ['id' => 'medicalCommitteeDecision66', 'label' => 'قرار اللجنة الطبية مادة 66سابقا ماده 51 حالياً', 'type' => 'text'],
                    ['id' => 'decision259', 'label' => 'قرار 259', 'type' => 'text'],
                    ['id' => 'lightWorkDecision', 'label' => 'قرار عمل خفيف', 'type' => 'text'],
                    ['id' => 'mentalPatientsDecision', 'label' => 'مرضى نفسيين', 'type' => 'text'],
                    ['id' => 'announcementDate', 'label' => 'تاريخ اعلان الفرد بنتيجة القومسيون', 'type' => 'date'],
                ],
            ],

            // 8) دفتر الافراد الحاصلين علي مؤهلات عليا
            [
                'id'          => 'high-qualifications-ledger',
                'name'        => 'دفتر الافراد الحاصلين علي مؤهلات عليا',
                'description' => 'تسجيل ومتابعة الأفراد الحاصلين على مؤهلات عليا دراسية.',
                'category'    => 'المؤهلات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســــم بالكامل رباعيــًا', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'qualification', 'label' => 'المؤهل الدراسي الحاصل عليه', 'type' => 'text'],
                    ['id' => 'qualificationDate', 'label' => 'تاريخ الحصول عليه', 'type' => 'date'],
                    ['id' => 'issuingAuthority', 'label' => 'جهة الحصول', 'type' => 'text'],
                    ['id' => 'sector', 'label' => 'القطاع', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 9) دفتــــــــــر العـــلاوات التشجيعيــــة
            [
                'id'          => 'incentive-bonuses-ledger',
                'name'        => 'دفتــــــــــر العـــلاوات التشجيعيــــة',
                'description' => 'تسجيل ومتابعة العلاوات التشجيعية الممنوحة للأفراد.',
                'category'    => 'العلاوات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــــــــم  رباعيــــــًا', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'lastPromotionDate', 'label' => 'تاريخ اخر ترقية', 'type' => 'date'],
                    ['id' => 'bonusGrantDate', 'label' => 'تاريخ منحة العلاوة لتشجيعية', 'type' => 'date'],
                    ['id' => 'bonusAmount', 'label' => 'قيمة العلاوة', 'type' => 'number'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 10) دفــــتر قيد العلاوات
            [
                'id'          => 'bonuses-register-ledger',
                'name'        => 'دفــــتر قيد العلاوات',
                'description' => 'تسجيل ومتابعة قيد العلاوات الممنوحة للأفراد.',
                'category'    => 'العلاوات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــــــــم  رباعيــــــًا', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'lastPromotionDate', 'label' => 'تاريخ اخر ترقية', 'type' => 'date'],
                    ['id' => 'bonusGrantDate', 'label' => 'تاريخ منحة العلاوة لتشجيعية', 'type' => 'date'],
                    ['id' => 'bonusAmount', 'label' => 'قيمة العلاوة', 'type' => 'number'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 11) دفــــتر قيد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون)
            [
                'id'          => 'suspended-personnel-ledger',
                'name'        => 'دفــــتر قيد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون)',
                'description' => 'تسجيل ومتابعة الأفراد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون).',
                'category'    => 'الإيقاف عن العمل',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــم رباعياً', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'suspensionReason', 'label' => 'سبب الإيقاف عن العمل', 'type' => 'text'],
                    ['id' => 'suspensionDecision', 'label' => 'قرار الإيقاف عن العمل', 'type' => 'text'],
                    ['id' => 'suspensionExtensionFrom', 'label' => 'تجديد مدة الإيقاف عن العمل من', 'type' => 'date'],
                    ['id' => 'suspensionExtensionTo', 'label' => 'تجديد مدة الإيقاف عن العمل الي', 'type' => 'date'],
                    ['id' => 'extensionDecisionNumber', 'label' => 'رقم قرار التجديد', 'type' => 'text'],
                    ['id' => 'extensionDecisionDate', 'label' => 'تاريخ قرار التجديد', 'type' => 'date'],
                    ['id' => 'liftSuspensionDecision', 'label' => 'قرار رفع الإيقاف', 'type' => 'text'],
                    ['id' => 'returnToWorkDate', 'label' => 'تاريخ العودة الي العمل', 'type' => 'date'],
                ],
            ],

            // 12) دفتر قيد الأفــــــراد المنقطعين عن العمل
            [
                'id'          => 'absent-personnel-ledger',
                'name'        => 'دفتر قيد الأفــــــراد المنقطعين عن العمل',
                'description' => 'تسجيل ومتابعة الأفراد المنقطعين عن العمل.',
                'category'    => 'الانقطاع عن العمل',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــم رباعيـــــا', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'absenceDate', 'label' => 'تاريخ الانقطاع', 'type' => 'date'],
                    ['id' => 'returnDate', 'label' => 'تاريخ العودة', 'type' => 'date'],
                    ['id' => 'actionsTaken', 'label' => 'ما تم إجراءات', 'type' => 'textarea'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 13) دفتر محـــو الجزاءات الإدارية
            [
                'id'          => 'penalties-clearance-ledger',
                'name'        => 'دفتر محـــو الجزاءات الإدارية',
                'description' => 'تسجيل ومتابعة محو الجزاءات الإدارية للأفراد.',
                'category'    => 'الجزاءات الإدارية',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــم رباعيا', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'penaltiesCount', 'label' => 'عدد الجزاءات', 'type' => 'number'],
                    ['id' => 'lastPenaltyDate', 'label' => 'تاريخ اخر جزاء', 'type' => 'date'],
                    ['id' => 'sentPapersNumber', 'label' => 'رقم الأوراق المرسلة', 'type' => 'text'],
                    ['id' => 'sentPapersDate', 'label' => 'تاريخ الأوراق المرسلة', 'type' => 'date', 'meta' => ['disabled' => true]],
                    ['id' => 'clearanceDecisionNumber', 'label' => 'رقم قرار محو الجزاءات', 'type' => 'text', 'meta' => ['disabled' => true]],
                    ['id' => 'clearanceDecisionDate', 'label' => 'تاريخ قرار محو الجزاءات', 'type' => 'date', 'meta' => ['disabled' => true]],
                    ['id' => 'issuingAuthority', 'label' => 'الجهة التي أصدرت قرار المحو', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 14) دفتـــر الجــــزاءات صغــــري
            [
                'id'          => 'minor-penalties-ledger',
                'name'        => 'دفتـــر الجــــزاءات صغــــري',
                'description' => 'تسجيل ومتابعة الجزاءات الصغرى للأفراد.',
                'category'    => 'الجزاءات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــم رباعيـــــaً', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'الجهة', 'type' => 'text'],
                    ['id' => 'violationType', 'label' => 'نوع المخالفة', 'type' => 'text'],
                    ['id' => 'penalty', 'label' => 'الجزاء', 'type' => 'text'],
                    ['id' => 'penaltyDate', 'label' => 'تاريخ الجزاء', 'type' => 'date'],
                    ['id' => 'penaltySignature', 'label' => 'توقيع الجزاء', 'type' => 'text'],
                    ['id' => 'executionClause', 'label' => 'بند التنفيذ', 'type' => 'text'],
                    ['id' => 'executionDate', 'label' => 'تاريخ التنفيذ', 'type' => 'date'],
                    ['id' => 'inventoryNumber', 'label' => 'رقم الحصر', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 15) دفتـــر حصر المذكـــــرات
            [
                'id'          => 'memorandum-census-ledger',
                'name'        => 'دفتـــر حصر المذكـــــرات',
                'description' => 'تسجيل ومتابعة حصر المذكرات.',
                'category'    => 'المذكرات',

                'fields' => [
                    ['id' => 'workUnit', 'label' => 'الجهة', 'type' => 'searchable-select'],
                    ['id' => 'violationDescription', 'label' => 'وصف المخالفة', 'type' => 'textarea'],
                    ['id' => 'absenceClause', 'label' => 'بند الغياب', 'type' => 'text'],
                    ['id' => 'attendanceClause', 'label' => 'بند الحضور', 'type' => 'text'],
                    ['id' => 'penalty', 'label' => 'الجزاء', 'type' => 'text'],
                    ['id' => 'orderFrom', 'label' => 'بأمر من', 'type' => 'text'],
                    ['id' => 'signatureBy', 'label' => 'توقيع', 'type' => 'text'],
                    ['id' => 'majorNumber', 'label' => 'رقم كبرى', 'type' => 'text'],
                    ['id' => 'minorNumber', 'label' => 'رقم صغرى', 'type' => 'text'],
                    ['id' => 'recipient', 'label' => 'المستلم', 'type' => 'text'],
                ],
            ],

            // 16) دفتـــــــر الاقـــــســـــــاط الشهــــــــرية
            [
                'id'          => 'monthly-installments-ledger',
                'name'        => 'دفتـــــــر الاقـــــســـــــاط الشهــــــــرية',
                'description' => 'تسجيل ومتابعة الأقساط الشهرية للأفراد.',
                'category'    => 'الأقساط',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســـــــم رباعيـــaً', 'type' => 'text'],
                    ['id' => 'amount', 'label' => 'المبلغ', 'type' => 'text'],
                    ['id' => 'loanType', 'label' => 'نوع القرض', 'type' => 'text'],
                    ['id' => 'installmentsCount', 'label' => 'عدد الأقساط', 'type' => 'number'],
                    ['id' => 'startDate', 'label' => 'تاريخ بداية القسط', 'type' => 'date'],
                    ['id' => 'endDate', 'label' => 'تاريخ نهاية القسط', 'type' => 'date'],
                    ['id' => 'january', 'label' => 'ينــايـــر', 'type' => 'number'],
                    ['id' => 'february', 'label' => 'فــــبرايــر', 'type' => 'number'],
                    ['id' => 'march', 'label' => 'مــارس', 'type' => 'number'],
                    ['id' => 'april', 'label' => 'إبـــــريل', 'type' => 'number'],
                    ['id' => 'may', 'label' => 'مــــايــــو', 'type' => 'number'],
                    ['id' => 'june', 'label' => 'يــونـيــه', 'type' => 'number'],
                    ['id' => 'july', 'label' => 'يــولـــيــه', 'type' => 'number'],
                    ['id' => 'august', 'label' => 'أغسطس', 'type' => 'number'],
                    ['id' => 'september', 'label' => 'سبتمبــر', 'type' => 'number'],
                    ['id' => 'october', 'label' => 'اكــتــوبــر', 'type' => 'number'],
                    ['id' => 'november', 'label' => 'نــوفـمــبر', 'type' => 'number'],
                    ['id' => 'december', 'label' => 'ديسمــــبر', 'type' => 'number'],
                ],
            ],

            // 17) دفتــــر قيد الترقيات (عادية - استثنائية)
            [
                'id'          => 'promotions-ledger',
                'name'        => 'دفتــــر قيد الترقيات (عادية - استثنائية)',
                'description' => 'تسجيل ومتابعة الترقيات العادية والاستثنائية للأفراد.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــم رباعيـــــaً', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'promotionExcellent', 'label' => 'أ.ش.ممتاز', 'type' => 'text'],
                    ['id' => 'promotionVeryGood', 'label' => 'أ.ش.جيد جداً', 'type' => 'text'],
                    ['id' => 'promotionGood', 'label' => 'أ.ش.جيد', 'type' => 'text'],
                    ['id' => 'promotionPass', 'label' => 'أ.ش.مقبول', 'type' => 'text'],
                    ['id' => 'promotionWeak', 'label' => 'أ.ش.ضعيف', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 18) دفتر قيد الأمناء المسند اليهم بعض أعمال السادة الضباط
            [
                'id'          => 'officers-delegated-work-ledger',
                'name'        => 'دفتر قيد الأمناء المسند اليهم بعض أعمال السادة الضباط',
                'description' => 'تسجيل ومتابعة الأمناء المسند إليهم أعمال الضباط.',
                'category'    => 'العمل المسند',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workBeforeDecision', 'label' => 'العمل السند اليه قبل صدور القرار', 'type' => 'text'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                    ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
                    ['id' => 'workAfterDecision', 'label' => 'العمل السند اليه بعد صدور القرار', 'type' => 'text'],
                    ['id' => 'incentiveDate', 'label' => 'تاريخ صدور الحافز', 'type' => 'date'],
                    ['id' => 'promotionDate', 'label' => 'تاريخ الرفع', 'type' => 'date'],
                    ['id' => 'promotionReason', 'label' => 'سبب الرفع', 'type' => 'text'],
                    ['id' => 'fitnessReport', 'label' => 'تقرير الصلاحية', 'type' => 'textarea'],
                ],
            ],

            // 19) دفتر الندب الخارجي
            [
                'id'          => 'external-delegation-ledger',
                'name'        => 'دفتر الندب الخارجي',
                'description' => 'تسجيل ومتابعة الندب الخارجي للأفراد.',
                'category'    => 'الندب',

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
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 20) دفتر الموضوعين تحت الأختبار والمرجأ تثبيتهم
            [
                'id'          => 'probation-period-ledger',
                'name'        => 'دفتر الموضوعين تحت الأختبار والمرجأ تثبيتهم',
                'description' => 'تسجيل ومتابعة الموضوعين تحت الاختبار والمرجأ تثبيتهم.',
                'category'    => 'فترة الاختبار',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــــــــــــــم', 'type' => 'text'],
                    ['id' => 'confirmationDate', 'label' => 'تاريخ التثبيت', 'type' => 'date'],
                    ['id' => 'firstPeriodEndDate', 'label' => 'مد فترة أولي تنتهي في', 'type' => 'date'],
                    ['id' => 'secondPeriodEndDate', 'label' => 'مد فترة ثانية تنتهي في', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 21) دفتر الندب الداخلي
            [
                'id'          => 'internal-delegation-ledger',
                'name'        => 'دفتر الندب الداخلي',
                'description' => 'تسجيل ومتابعة الندب الداخلي للأفراد.',
                'category'    => 'الندب',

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
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 22) دفتر قيــــد الشكـــــاوي
            [
                'id'          => 'complaints-ledger',
                'name'        => 'دفتر قيــــد الشكـــــاوي',
                'description' => 'تسجيل ومتابعة الشكاوي.',
                'category'    => 'الشكاوي',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'requestedData', 'label' => 'البيـــــــــــــــــان المطلـــــــــــــــــــــــوب', 'type' => 'textarea'],
                    ['id' => 'dataDetails', 'label' => 'تفصيـــــــــــــــــــلات البيـــــــــــــــــــــــان', 'type' => 'textarea'],
                    ['id' => 'notes', 'label' => 'ملاحظــــــــــــــــــــــــات', 'type' => 'textarea'],
                ],
            ],

            // 23) دفتر التقييم و التثبيت
            [
                'id'          => 'evaluation-confirmation-ledger',
                'name'        => 'دفتر التقييم و التثبيت',
                'description' => 'تسجيل ومتابعة التقييم والتثبيت للأفراد.',
                'category'    => 'التقييم والتثبيت',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'batch', 'label' => 'الدفعه', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
                    ['id' => 'joiningDate', 'label' => 'تاريخ الالتحاق بالادارة', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة عمله بالادارة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'serviceConfirmationDate', 'label' => 'تاريخ التثبيت بالخدمه', 'type' => 'date'],
                    ['id' => 'confirmationDecisionDate', 'label' => 'تاريخ صدور قرار التثبيت', 'type' => 'date'],
                ],
            ],

            // 24) دفتر الترقيات (عادية / استثنائية) (معاونين)
            [
                'id'          => 'promotions-assistants-ledger',
                'name'        => 'دفتر الترقيات (عادية / استثنائية) (معاونين)',
                'description' => 'تسجيل ومتابعة ترقيات المعاونين.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'secretReport1', 'label' => 'تقرير سري عن سنة', 'type' => 'number'],
                    ['id' => 'secretReport2', 'label' => 'تقرير. سري عن سنة', 'type' => 'number'],
                    ['id' => 'promotionDate', 'label' => 'تاريخ الترقية', 'type' => 'date'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                ],
            ],

            // 25) دفتر الترقيات (عادية / استثنائية) (مساعدين)
            [
                'id'          => 'promotions-deputies-ledger',
                'name'        => 'دفتر الترقيات (عادية / استثنائية) (مساعدين)',
                'description' => 'تسجيل ومتابعة ترقيات المساعدين.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'secretReport1', 'label' => 'تقرير سري عن سنة', 'type' => 'number'],
                    ['id' => 'secretReport2', 'label' => 'تقرير. سري عن سنة', 'type' => 'number'],
                    ['id' => 'promotionDate', 'label' => 'تاريخ الترقية', 'type' => 'date'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                ],
            ],

            // 26) دفتر فرق التأهيل للترقي
            [
                'id'          => 'promotion-training-groups-ledger',
                'name'        => 'دفتر فرق التأهيل للترقي',
                'description' => 'تسجيل ومتابعة فرق التأهيل للترقي.',
                'category'    => 'التدريب والتأهيل',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــم', 'type' => 'text'],
                    ['id' => 'groupType', 'label' => 'نوع الفرقه', 'type' => 'text', 'meta' => ['disabled' => true, 'placeholder' => 'تأهيل للترقي']],
                    ['id' => 'startDate', 'label' => 'تاريخ ابتداء الفرقة', 'type' => 'date'],
                    ['id' => 'endDate', 'label' => 'تاريخ إنتهاء الفرقة', 'type' => 'date'],
                    ['id' => 'result', 'label' => 'النتيجه', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظــــــــات', 'type' => 'textarea'],
                ],
            ],

            // 27) دفتر التنقلات الداخلية
            [
                'id'          => 'internal-transfers-ledger',
                'name'        => 'دفتر التنقلات الداخلية',
                'description' => 'تسجيل ومتابعة التنقلات الداخلية للأفراد.',
                'category'    => 'النقلات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                    ['id' => 'fromUnit', 'label' => 'الجهة المنقول منها', 'type' => 'text'],
                    ['id' => 'toUnit', 'label' => 'الجهة المنقول اليها', 'type' => 'text'],
                    ['id' => 'transferDate', 'label' => 'تاريخ النقل', 'type' => 'date'],
                    ['id' => 'executionDate', 'label' => 'تاريخ التنفيذ', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 28) دفتر التظلم من التقارير السرية
            [
                'id'          => 'secret-reports-appeal-ledger',
                'name'        => 'دفتر التظلم من التقارير السرية',
                'description' => 'تسجيل ومتابعة التظلمات من التقارير السرية.',
                'category'    => 'التظلمات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــم', 'type' => 'text'],
                    ['id' => 'previousReportGrade', 'label' => 'درجة التقرير السري السابق', 'type' => 'text'],
                    ['id' => 'appealedReportGrade', 'label' => 'درجة التقرير المتظلم منه', 'type' => 'text'],
                    ['id' => 'appealDate', 'label' => 'تاريخ التظلم', 'type' => 'date'],
                    ['id' => 'appealResult', 'label' => 'نتيجة التظلم', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 29) دفتر تنقلات الأفراد خارج الإداره
            [
                'id'          => 'external-departments-transfers-ledger',
                'name'        => 'دفتر تنقلات الأفراد خارج الإداره',
                'description' => 'تسجيل ومتابعة تنقلات الأفراد خارج الإدارة.',
                'category'    => 'النقلات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                    ['id' => 'year', 'label' => 'السنة', 'type' => 'text'],
                    ['id' => 'transferReasons', 'label' => 'اسباب النقل', 'type' => 'text'],
                    ['id' => 'toUnit', 'label' => 'الجهة المنقول اليها', 'type' => 'text'],
                    ['id' => 'transferDate', 'label' => 'تاريخ النقل', 'type' => 'date'],
                ],
            ],

            // 30) دفــــتر قيد الافراد المؤجلة ترقيتهم
            [
                'id'          => 'postponed-promotions-ledger',
                'name'        => 'دفــــتر قيد الافراد المؤجلة ترقيتهم',
                'description' => 'تسجيل ومتابعة الأفراد المؤجلة ترقيتهم.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'currentRankPromotionDate', 'label' => 'تاريخ الترقية للدرجة الحالية', 'type' => 'date'],
                    ['id' => 'nextRankPromotionDate', 'label' => 'تاريخ الترقية للدرجة الاعلى', 'type' => 'date'],
                    ['id' => 'postponementReason', 'label' => 'سبب التخلف عن الترقية', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 31) دفـــــتر قيد الامناء المرشحين لكادر الضباط (ليســــانس - شـــرف)
            [
                'id'          => 'officers-candidates-ledger',
                'name'        => 'دفـــــتر قيد الامناء المرشحين لكادر الضباط (ليســــانس - شـــرف)',
                'description' => 'تسجيل ومتابعة الأمناء المرشحين لكادر الضباط.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                    ['id' => 'decisionDate', 'label' => 'التاريخ', 'type' => 'date'],
                    ['id' => 'batch', 'label' => 'الدفعة', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 32) دفـــــتر قيد الأفراد المرشحين لكادر الأمناء
            [
                'id'          => 'assistants-candidates-ledger',
                'name'        => 'دفـــــتر قيد الأفراد المرشحين لكادر الأمناء',
                'description' => 'تسجيل ومتابعة الأفراد المرشحين لكادر الأمناء.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 33) دفتـــــــر التقاريــــــــــر السريــــــــــــية
            [
                'id'          => 'secret-reports-ledger',
                'name'        => 'دفتـــــــر التقاريــــــــــر السريــــــــــــية',
                'description' => 'تسجيل ومتابعة التقارير السرية.',
                'category'    => 'التقارير',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'fullName', 'label' => 'اســــــــــــــــــــــــم', 'type' => 'text'],
                    ['id' => 'year', 'label' => 'عام', 'type' => 'text'],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                ],
            ],

            // 34) حصر الفرق التعليمية (صف)
            [
                'id'          => 'educational-teams-officers-ledger',
                'name'        => 'حصر الفرق التعليمية (صف)',
                'description' => 'تسجيل ومتابعة الفرق التعليمية للصف.',
                'category'    => 'التدريب والتأهيل',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
                    ['id' => 'teamUnit', 'label' => 'الوحدة', 'type' => 'text'],
                    ['id' => 'teamType', 'label' => 'نوع الفرقة', 'type' => 'text'],
                    ['id' => 'location', 'label' => 'مكانها', 'type' => 'text'],
                    ['id' => 'durationFrom', 'label' => 'من', 'type' => 'date'],
                    ['id' => 'durationTo', 'label' => 'الي', 'type' => 'date'],
                    ['id' => 'result', 'label' => 'النتيجة', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 35) حصر الفرق التعليمية (جنود)
            [
                'id'          => 'educational-teams-soldiers-ledger',
                'name'        => 'حصر الفرق التعليمية (جنود)',
                'description' => 'تسجيل ومتابعة الفرق التعليمية للجنود.',
                'category'    => 'التدريب والتأهيل',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
                    ['id' => 'teamUnit', 'label' => 'الوحدة', 'type' => 'text'],
                    ['id' => 'teamType', 'label' => 'نوع الفرقة', 'type' => 'text'],
                    ['id' => 'location', 'label' => 'مكانها', 'type' => 'text'],
                    ['id' => 'durationFrom', 'label' => 'من', 'type' => 'date'],
                    ['id' => 'durationTo', 'label' => 'الي', 'type' => 'date'],
                    ['id' => 'result', 'label' => 'النتيجة', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 36) حصر الفرق التعليمية (أمناء ومساعدين)
            [
                'id'          => 'educational-teams-assistants-ledger',
                'name'        => 'حصر الفرق التعليمية (أمناء ومساعدين)',
                'description' => 'تسجيل ومتابعة الفرق التعليمية للأمناء والمساعدين.',
                'category'    => 'التدريب والتأهيل',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــم', 'type' => 'text'],
                    ['id' => 'teamUnit', 'label' => 'الوحدة', 'type' => 'text'],
                    ['id' => 'teamType', 'label' => 'نوع الفرقة', 'type' => 'text'],
                    ['id' => 'location', 'label' => 'مكانها', 'type' => 'text'],
                    ['id' => 'durationFrom', 'label' => 'من', 'type' => 'date'],
                    ['id' => 'durationTo', 'label' => 'الي', 'type' => 'date'],
                    ['id' => 'result', 'label' => 'النتيجة', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 37) دفتر ترقيات المساعدين و المعاونين
            [
                'id'          => 'assistants-officers-promotions-ledger',
                'name'        => 'دفتر ترقيات المساعدين و المعاونين',
                'description' => 'تسجيل ومتابعة ترقيات المساعدين والمعاونين.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'areef', 'label' => 'عريف', 'type' => 'text'],
                    ['id' => 'raqeeb', 'label' => 'رقيب', 'type' => 'text'],
                    ['id' => 'raqeebAwal', 'label' => 'رقيب اول', 'type' => 'text'],
                    ['id' => 'moaenThaleth', 'label' => 'مساعد ثالث', 'type' => 'text'],
                    ['id' => 'moaenThany', 'label' => 'مساعد ثان', 'type' => 'text'],
                    ['id' => 'moaenAwal', 'label' => 'مساعد اول', 'type' => 'text'],
                ],
            ],

            // 38) دفتــــر المجندين الراغبين للعمل بهيئة الشرطة (جندي اول سائق)
            [
                'id'          => 'conscripts-police-applications-ledger',
                'name'        => 'دفتــــر المجندين الراغبين للعمل بهيئة الشرطة (جندي اول سائق)',
                'description' => 'تسجيل ومتابعة طلبات المجندين الراغبين للعمل بهيئة الشرطة.',
                'category'    => 'الطلبات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
                    ['id' => 'address', 'label' => 'العنوان', 'type' => 'text'],
                    ['id' => 'politicalIssued', 'label' => 'صادر سياسي', 'type' => 'text'],
                    ['id' => 'criminalIssued', 'label' => 'صادر جنائي', 'type' => 'text'],
                    ['id' => 'politicalIncoming', 'label' => 'وارد سياسي', 'type' => 'text'],
                    ['id' => 'criminalIncoming', 'label' => 'وارد جنائي', 'type' => 'text'],
                    ['id' => 'politicalUrgent', 'label' => 'استعجال سياسي', 'type' => 'text'],
                    ['id' => 'criminalUrgent', 'label' => 'استعجال جنائي', 'type' => 'text'],
                ],
            ],

            // 39) دفتــــر الأفــــــــــــراد الســــــائقين
            [
                'id'          => 'drivers-ledger',
                'name'        => 'دفتــــر الأفــــــــــــراد الســــــائقين',
                'description' => 'تسجيل ومتابعة بيانات الأفراد السائقين.',
                'category'    => 'السائقين',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاسم رباعيـاً', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'assignedWork', 'label' => 'العمل المسند اليه', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'fahdSquadron', 'label' => 'المدرعة فهد', 'type' => 'text'],
                    ['id' => 'heavyVehicles', 'label' => 'سيارات ثقيلة', 'type' => 'text'],
                    ['id' => 'lightVehicles', 'label' => 'سيارت خفيفة', 'type' => 'text'],
                    ['id' => 'motorcycle', 'label' => 'موتوسيكل', 'type' => 'text'],
                    ['id' => 'squadronLocation', 'label' => 'مكان انعقاد الفرقة', 'type' => 'text'],
                    ['id' => 'durationFrom', 'label' => 'من', 'type' => 'date'],
                    ['id' => 'durationTo', 'label' => 'إلي', 'type' => 'date'],
                    ['id' => 'licenseNumber', 'label' => 'رقم رخصة القيادة', 'type' => 'text'],
                    ['id' => 'transferDate', 'label' => 'تاريخ النقل لسلاح السائقين', 'type' => 'date'],
                    ['id' => 'professionalAllowancePounds', 'label' => 'جنيه', 'type' => 'number'],
                    ['id' => 'professionalAllowancePiasters', 'label' => 'قرش', 'type' => 'number'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 40) دفتر الأجازات الطارئة
            [
                'id'          => 'emergency-leave-ledger',
                'name'        => 'دفتر الأجازات الطارئة',
                'description' => 'تسجيل ومتابعة الأجازات الطارئة.',
                'category'    => 'الأجازات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجات', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاســــــــــــم رباعــــــيا', 'type' => 'text'],
                    ['id' => 'fromDate', 'label' => 'من', 'type' => 'date'],
                    ['id' => 'toDate', 'label' => 'إلي', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 41) دفتر الأجازات المرضية
            [
                'id'          => 'sick-leave-ledger',
                'name'        => 'دفتر الأجازات المرضية',
                'description' => 'تسجيل ومتابعة الأجازات المرضية.',
                'category'    => 'الأجازات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجات', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاســــــــــــم رباعــــــيا', 'type' => 'text'],
                    ['id' => 'fromDate', 'label' => 'من', 'type' => 'date'],
                    ['id' => 'toDate', 'label' => 'إلي', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 42) دفتر الأجازات الدورية
            [
                'id'          => 'annual-leave-ledger',
                'name'        => 'دفتر الأجازات الدورية',
                'description' => 'تسجيل ومتابعة الأجازات الدورية.',
                'category'    => 'الأجازات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجات', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاســــــــــــم رباعــــــيا', 'type' => 'text'],
                    ['id' => 'fromDate', 'label' => 'من', 'type' => 'date'],
                    ['id' => 'toDate', 'label' => 'إلي', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 43) دفتــــر الصــــــــــادر
            [
                'id'          => 'outgoing-mail-ledger',
                'name'        => 'دفتــــر الصــــــــــادر',
                'description' => 'تسجيل ومتابعة الخطابات الصادرة.',
                'category'    => 'المكاتبات',

                'fields' => [
                    ['id' => 'letterSubject', 'label' => 'الخطاب الصادر', 'type' => 'text'],
                    ['id' => 'recipient', 'label' => 'الجهة الصادر لها الخطاب', 'type' => 'text'],
                    ['id' => 'copybookNumber', 'label' => 'رقم و صحفه دفتر الكوبيا', 'type' => 'text'],
                    ['id' => 'attachmentsCount', 'label' => 'عدد المرفقات', 'type' => 'number'],
                    ['id' => 'letterSummary', 'label' => 'ملخص الخطاب الصادر', 'type' => 'textarea'],
                    ['id' => 'senderDepartment', 'label' => 'القلم الصادر منه الخطاب', 'type' => 'text'],
                    ['id' => 'repliedIncomingLetter', 'label' => 'المكاتبة السابق ورودها المجاب عنها بالخطاب الصادر', 'type' => 'text'],
                    ['id' => 'urgencyCertificate', 'label' => 'افادات الاستجعال', 'type' => 'text'],
                    ['id' => 'replyIncomingLetterNumber', 'label' => 'رقم المكاتبة الواردة ردًا علي الخطاب الصادر (خانة التسديد)', 'type' => 'text'],
                    ['id' => 'replyIncomingLetterDate', 'label' => 'تاريخ المكاتبة الواردة ردًا علي الخطاب الصادر (خانة التسديد)', 'type' => 'date'],
                    ['id' => 'replyRequired', 'label' => 'مطلوب الرد أم لا؟', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 44) دفتر سجل حصر الأفراد الذين أتموا التدريب الدوري العام والتكراري
            [
                'id'          => 'periodic-training-completion-ledger',
                'name'        => 'دفتر سجل حصر الأفراد الذين أتموا التدريب الدوري العام والتكراري',
                'description' => 'تسجيل ومتابعة الأفراد الذين أتموا التدريب الدوري العام والتكراري.',
                'category'    => 'التدريب والتأهيل',

                'fields' => [
                    ['id' => 'rank', 'label' => 'الدرجات', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الأســـــــم رباعيـــــاً', 'type' => 'text'],
                    ['id' => 'workType', 'label' => 'جهة أو نوع العمل', 'type' => 'text'],
                    ['id' => 'weapon', 'label' => 'السلاح', 'type' => 'text'],
                    ['id' => 'firstShootingScore', 'label' => 'الاولي 50 درجة', 'type' => 'number'],
                    ['id' => 'secondShootingScore', 'label' => 'الثانية 50 درجة', 'type' => 'number'],
                    ['id' => 'totalShootingScore', 'label' => 'المجموع', 'type' => 'number'],
                    ['id' => 'finalResult', 'label' => 'النتيجة النهائية 100 درجة', 'type' => 'number'],
                    ['id' => 'generalEvaluation', 'label' => 'التقدير العام للدورة', 'type' => 'text'],
                    ['id' => 'firstBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
                    ['id' => 'firstBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
                    ['id' => 'secondBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
                    ['id' => 'secondBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
                    ['id' => 'thirdBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
                    ['id' => 'thirdBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
                    ['id' => 'fourthBatchDate', 'label' => 'التاريخ', 'type' => 'date'],
                    ['id' => 'fourthBatchScore', 'label' => 'نتيجة المجموعة 50 درجة', 'type' => 'number'],
                ],
            ],

            // 45) دفتر تسليم كراسات السائقين افراد
            [
                'id'          => 'drivers-booklets-delivery-ledger',
                'name'        => 'دفتر تسليم كراسات السائقين افراد',
                'description' => 'تسجيل ومتابعة تسليم كراسات السائقين الأفراد.',
                'category'    => 'السائقين',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
                    ['id' => 'address', 'label' => 'العنوان', 'type' => 'text'],
                    ['id' => 'phoneNumber', 'label' => 'رقم التليفون', 'type' => 'text'],
                    ['id' => 'isExported', 'label' => 'تم التصدير او لا', 'type' => 'text'],
                    ['id' => 'politicalIssued', 'label' => 'صادر سياسى', 'type' => 'text'],
                    ['id' => 'criminalIssued', 'label' => 'صادر جنائى', 'type' => 'text'],
                    ['id' => 'politicalIncoming', 'label' => 'وارد سياسى', 'type' => 'text'],
                    ['id' => 'criminalIncoming', 'label' => 'وارد جنائى', 'type' => 'text'],
                    ['id' => 'recipient', 'label' => 'المستلم', 'type' => 'text'],
                ],
            ],

            // 46) اعتماد وفر رصيد الاجازات
            [
                'id'          => 'leave-balance-ledger',
                'name'        => 'اعتماد وفر رصيد الاجازات',
                'description' => 'تسجيل ومتابعة رصيد الأجازات للأفراد.',
                'category'    => 'الأجازات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاســـــــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'serviceEndDate', 'label' => 'تاريخ نهاية الخدمة', 'type' => 'date'],
                    ['id' => 'terminationReason', 'label' => 'سبب الإنهاء', 'type' => 'text'],
                    ['id' => 'entitled', 'label' => 'المقرر', 'type' => 'number'],
                    ['id' => 'granted', 'label' => 'الممنوح', 'type' => 'number'],
                    ['id' => 'remaining', 'label' => 'الوفر', 'type' => 'number'],
                    ['id' => 'received', 'label' => 'المستلم', 'type' => 'number'],
                    ['id' => 'receiptDate', 'label' => 'تاريخ الإستلام', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 47) دفتر قيد الرواتب الإضافية
            [
                'id'          => 'additional-salaries-ledger',
                'name'        => 'دفتر قيد الرواتب الإضافية',
                'description' => 'تسجيل ومتابعة الرواتب الإضافية للأفراد.',
                'category'    => 'الرواتب',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاسم رباعياً', 'type' => 'text'],
                    ['id' => 'salaryType', 'label' => 'نوع الراتب', 'type' => 'text'],
                    ['id' => 'salaryDate', 'label' => 'تاريخ الحصول علي الراتب', 'type' => 'date'],
                    ['id' => 'salaryPiasters', 'label' => 'قرش', 'type' => 'number'],
                    ['id' => 'salaryPounds', 'label' => 'جنية', 'type' => 'number'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 48) دفتر الرواتب الإضافية للمهنيين
            [
                'id'          => 'professionals-additional-salaries-ledger',
                'name'        => 'دفتر الرواتب الإضافية للمهنيين',
                'description' => 'تسجيل ومتابعة الرواتب الإضافية للمهنيين.',
                'category'    => 'الرواتب',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــــم', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'salaryDate', 'label' => 'تاريخ الحصول على الراتب', 'type' => 'date'],
                    ['id' => 'salaryType', 'label' => 'نوع الراتب', 'type' => 'text'],
                    ['id' => 'annualSalaryAmount', 'label' => 'فئة الراتب سنوياً', 'type' => 'number'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 49) دفــــتر الإعارة لوزارة الخارجية ومأموريات قوات حفظ السلام
            [
                'id'          => 'foreign-ministry-secondment-ledger',
                'name'        => 'دفــــتر الإعارة لوزارة الخارجية ومأموريات قوات حفظ السلام',
                'description' => 'تسجيل ومتابعة الإعارات لوزارة الخارجية ومأموريات قوات حفظ السلام.',
                'category'    => 'الإعارات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــم', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                    ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
                    ['id' => 'secondmentStartDate', 'label' => 'قيام', 'type' => 'date'],
                    ['id' => 'secondmentEndDate', 'label' => 'العودة', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 50) دفتر الحج والعمرة
            [
                'id'          => 'hajj-umrah-ledger',
                'name'        => 'دفتر الحج والعمرة',
                'description' => 'تسجيل ومتابعة الحج والعمرة للأفراد.',
                'category'    => 'الإجازات الدينية',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســـــــــم', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'departureDate', 'label' => 'القيام', 'type' => 'date'],
                    ['id' => 'returnDate', 'label' => 'العودة', 'type' => 'date'],
                    ['id' => 'travelReason', 'label' => 'سبب السفر', 'type' => 'text'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                    ['id' => 'decisionDate', 'label' => 'تاريخ القرار', 'type' => 'date'],
                ],
            ],

            // 51) دفتــر المتابعة القضائية في الدعاوي الجنائية والمدنية
            [
                'id'          => 'judicial-follow-up-ledger',
                'name'        => 'دفتــر المتابعة القضائية في الدعاوي الجنائية والمدنية',
                'description' => 'تسجيل ومتابعة القضايا والأمور القضائية.',
                'category'    => 'القضايا القضائية',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'reportNumber', 'label' => 'رقم المحضر', 'type' => 'text'],
                    ['id' => 'chargesDescription', 'label' => 'وصف التهمة', 'type' => 'textarea'],
                    ['id' => 'correspondenceNumber', 'label' => 'رقم المكاتبة', 'type' => 'text'],
                    ['id' => 'correspondenceDate', 'label' => 'تاريخ المكاتبة', 'type' => 'date'],
                    ['id' => 'judicialActions', 'label' => 'التصرفات القضائية', 'type' => 'textarea'],
                    ['id' => 'actionAuthority', 'label' => 'جهة التصرف', 'type' => 'text'],
                    ['id' => 'settlementNumber', 'label' => 'رقم التسديد', 'type' => 'text'],
                    ['id' => 'settlementDate', 'label' => 'تاريخ التسديد', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظــــــــات', 'type' => 'textarea'],
                ],
            ],

            // 52) دفتــــر الأفراد المنتسبين للجامعات والمعاهد العليا
            [
                'id'          => 'university-enrollment-ledger',
                'name'        => 'دفتــــر الأفراد المنتسبين للجامعات والمعاهد العليا',
                'description' => 'تسجيل ومتابعة الأفراد المنتسبين للجامعات والمعاهد العليا.',
                'category'    => 'التعليم العالي',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاســــــــــــم بالكامل رباعيا', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'academicQualification', 'label' => 'المؤهل الدراسي المنتسب إليه', 'type' => 'text'],
                    ['id' => 'approvalDate', 'label' => 'تاريخ الموافقة علي الأنتساب', 'type' => 'date'],
                    ['id' => 'enrollmentInstitution', 'label' => 'جهة الانتساب', 'type' => 'text'],
                    ['id' => 'academicYear', 'label' => 'السنة الدراسية', 'type' => 'select', 'options' => [
                        ['value' => 'الأولي', 'label' => 'الأولي'],
                        ['value' => 'الثانية', 'label' => 'الثانية'],
                        ['value' => 'الثالثة', 'label' => 'الثالثة'],
                        ['value' => 'الرابعة', 'label' => 'الرابعة']
                    ]],
                    ['id' => 'sector', 'label' => 'القطاع', 'type' => 'text'],
                    ['id' => 'healthInquiryNumber', 'label' => 'الرقم الوارد باستعلام صحة الشهادة من الجامعة', 'type' => 'text'],
                ],
            ],

            // 53) دفتر الترقيات (عادية / استثنائية) (الصف والجنود)
            [
                'id'          => 'promotions-soldiers-ledger',
                'name'        => 'دفتر الترقيات (عادية / استثنائية) (الصف والجنود)',
                'description' => 'تسجيل ومتابعة ترقيات الصف والجنود.',
                'category'    => 'الترقيات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'secretReport1', 'label' => 'تقرير سري عن سنة', 'type' => 'number'],
                    ['id' => 'secretReport2', 'label' => 'تقرير. سري عن سنة', 'type' => 'number'],
                    ['id' => 'promotionDate', 'label' => 'تاريخ الترقية', 'type' => 'date'],
                    ['id' => 'decisionNumber', 'label' => 'رقم القرار', 'type' => 'text'],
                ],
            ],

            // 54) دفــــتر إنهاء الخدمة (النقل لوظيفه مدنيه - عدم اللياقه الطبيه)
            [
                'id'          => 'service-termination-ledger',
                'name'        => 'دفــــتر إنهاء الخدمة (النقل لوظيفه مدنيه - عدم اللياقه الطبيه)',
                'description' => 'تسجيل ومتابعة إنهاء خدمة الأفراد.',
                'category'    => 'إنهاء الخدمة',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'terminationDecisionNumber', 'label' => 'رقم قرار الإنهاء', 'type' => 'text'],
                    ['id' => 'terminationDate', 'label' => 'تاريخ الإنهاء', 'type' => 'date'],
                    ['id' => 'terminationReason', 'label' => 'سبب الانهاء', 'type' => 'text'],
                ],
            ],

            // 55) دفتــــر إنهاء الخدمة (لبلوغ السن القانوني - أسباب أخري)
            [
                'id'          => 'service-termination-retirement-ledger',
                'name'        => 'دفتــــر إنهاء الخدمة (لبلوغ السن القانوني - أسباب أخري)',
                'description' => 'تسجيل ومتابعة إنهاء الخدمة لبلوغ السن القانوني وأسباب أخرى.',
                'category'    => 'إنهاء الخدمة',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم رباعيـــــا', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'serviceTerminationDate', 'label' => 'تاريخ إنهاء الخدمة', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'decisionNumberAndDate', 'label' => 'رقم القرار وتاريخة', 'type' => 'text'],
                    ['id' => 'terminationReason', 'label' => 'سبب الإنهـــــاء', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظــــــات', 'type' => 'textarea'],
                ],
            ],

            // 56) دفتــــر إنهاء الخدمة (للوفاء - للوفاء اصابه - الاستشهاد)
            [
                'id'          => 'service-termination-death-ledger',
                'name'        => 'دفتــــر إنهاء الخدمة (للوفاء - للوفاء اصابه - الاستشهاد)',
                'description' => 'تسجيل ومتابعة إنهاء الخدمة للوفاء والوفاء اصابة والاستشهاد.',
                'category'    => 'إنهاء الخدمة',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم رباعيـــــا', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'serviceTerminationDate', 'label' => 'تاريخ إنهاء الخدمة', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'decisionNumberAndDate', 'label' => 'رقم القرار وتاريخة', 'type' => 'text'],
                    ['id' => 'terminationReason', 'label' => 'سبب الإنهـــــاء', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظــــــات', 'type' => 'textarea'],
                ],
            ],

            // 57) دفتــــرإنهاء الخدمة (للانقطاع عن العمل-الأستقالة)
            [
                'id'          => 'service-termination-absence-ledger',
                'name'        => 'دفتــــرإنهاء الخدمة (للانقطاع عن العمل-الأستقالة)',
                'description' => 'تسجيل ومتابعة إنهاء الخدمة للانقطاع عن العمل.',
                'category'    => 'إنهاء الخدمة',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'rank', 'label' => 'الدرجة', 'type' => 'text'],
                    ['id' => 'policeNumber', 'label' => 'رقم', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم رباعيــــــــا', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'absenceDate', 'label' => 'تاريخ الانقطاع عن العمل', 'type' => 'date'],
                    ['id' => 'firstWarningDate', 'label' => 'تاريخ الإنذار الأول', 'type' => 'date'],
                    ['id' => 'secondWarningDate', 'label' => 'تاريخ الإنذار الثاني', 'type' => 'date'],
                    ['id' => 'thirdWarningDate', 'label' => 'تاريخ الإنذار الثالث', 'type' => 'date'],
                    ['id' => 'memoDate', 'label' => 'تاريخ تحرير المذكرة مرفق بها صورة الإنذارات', 'type' => 'date'],
                    ['id' => 'ministryNotificationNumber', 'label' => 'رقم إخطار الوزارة', 'type' => 'text'],
                    ['id' => 'ministryNotificationDate', 'label' => 'تاريخ إخطار الوزارة', 'type' => 'date'],
                    ['id' => 'terminationDecisionNumber', 'label' => 'رقم قرار إنهاء الخدمة', 'type' => 'text'],
                    ['id' => 'terminationDecisionDate', 'label' => 'تاريخ قرار إنهاء الخدمة', 'type' => 'date'],
                    ['id' => 'implementationDate', 'label' => 'تاريخ تنفيذ قرار الإنهاء', 'type' => 'date'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 58) دفتر قيد أفراد المعاشات و المنهي خدمتهم
            [
                'id'          => 'pensions-register-ledger',
                'name'        => 'دفتر قيد أفراد المعاشات و المنهي خدمتهم',
                'description' => 'تسجيل قيد أفراد المعاشات والمنهي خدمتهم.',
                'category'    => 'المعاشات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'اســــــــــــم', 'type' => 'text'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'serviceTerminationDate', 'label' => 'تاريخ إنهاء الخدمة', 'type' => 'date'],
                    ['id' => 'terminationReason', 'label' => 'سبب الإنهاء', 'type' => 'text'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

            // 59) دفتر التقييمات
            [
                'id'          => 'evaluations-ledger',
                'name'        => 'دفتر التقييمات',
                'description' => 'تسجيل تقييمات الأفراد الذين تجاوزت خدمتهم 20 سنة مع القرارات وتواريخ صدورها.',
                'category'    => 'التقييمات',

                'fields' => [
                    ['id' => 'serialNumber', 'label' => 'م', 'type' => 'number', 'required' => true],
                    ['id' => 'policeNumber', 'label' => 'رقم الشرطة', 'type' => 'text'],
                    ['id' => 'fullName', 'label' => 'الاسم', 'type' => 'text'],
                    ['id' => 'hireDate', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                    ['id' => 'birthDate', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                    ['id' => 'workUnit', 'label' => 'جهة العمل', 'type' => 'text'],
                    ['id' => 'decisionDate', 'label' => 'تاريخ صدور القرار', 'type' => 'date'],
                    ['id' => 'decision', 'label' => 'القرار', 'type' => 'text'],
                    ['id' => 'notes', 'label' => 'ملاحظات', 'type' => 'textarea'],
                ],
            ],

        ];

        foreach ($ledgers as $ledgerDef) {
            // ندخل تعريف الدفتر
            $ledger = LedgerDefinition::updateOrCreate(
                ['id' => $ledgerDef['id']],
                [
                    'name'        => $ledgerDef['name'],
                    'description' => $ledgerDef['description'] ?? null,
                    'category'    => $ledgerDef['category'] ?? null,
                ]
            );

            // نمسح الحقول القديمة (لو بتعمل re-seed)
            $ledger->fields()->delete();

            foreach ($ledgerDef['fields'] as $index => $field) {
                $meta = $field['meta'] ?? [];

                // لو فيه properties زي disabled / conditional في الـ TS حطها في meta
                if (isset($field['placeholder']) && ! isset($meta['placeholder'])) {
                    $meta['placeholder'] = $field['placeholder'];
                }
                if (isset($field['disabled']) && ! isset($meta['disabled'])) {
                    $meta['disabled'] = (bool) $field['disabled'];
                }
                if (isset($field['conditional']) && ! isset($meta['conditional'])) {
                    $meta['conditional'] = $field['conditional'];
                }
                
                // Handle options for select fields
                $options = $field['options'] ?? null;
                if ($options) {
                    $meta['options'] = $options;
                }

                LedgerField::create([
                    'ledger_id' => $ledger->id,
                    'key'       => $field['id'],
                    'label'     => $field['label'],
                    'type'      => $field['type'],
                    'required'  => $field['required'] ?? false,
                    'sort_order' => $index,
                ]);
            }
        }
    }
}
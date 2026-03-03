<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\NotificationSetting;

class NotificationSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'ledger_absent-personnel-ledger', 'name' => 'دفتر قيد الأفــــــراد المنقطعين عن العمل', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_additional-salaries-ledger', 'name' => 'دفتر قيد الرواتب الإضافية', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_alimony-ledger', 'name' => 'دفتر النفقة الشرعية', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_annual-leave-ledger', 'name' => 'دفتر الأجازات الدورية', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_assistants-officers-promotions-ledger', 'name' => 'دفتر ترقيات المساعدين و المعاونين', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_internal-transfers-ledger', 'name' => 'دفتر التنقلات الداخلية', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_external-departments-transfers-ledger', 'name' => 'دفتر التنقلات داخل و خارج الادارة', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_educational-teams-assistants-ledger', 'name' => 'حصر الفرق التعليمية (أمناء ومساعدين)', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_educational-teams-officers-ledger', 'name' => 'حصر الفرق التعليمية (صف)', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_educational-teams-soldiers-ledger', 'name' => 'حصر الفرق التعليمية (جنود)', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_hajj-umrah-ledger', 'name' => 'دفتر الحج والعمرة', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_high-qualifications-ledger', 'name' => 'دفتر الافراد الحاصلين علي مؤهلات عليا', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_incentive-bonuses-ledger', 'name' => 'دفتــــــــــر العـــلاوات التشجيعيــــة', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_installments-ledger', 'name' => 'دفتر الاقساط الشهرية', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_internal-delegation-ledger', 'name' => 'دفتر الندب الداخلي', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_external-delegation-ledger', 'name' => 'دفتر الندب الخارجي', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_complaints-ledger', 'name' => 'دفتر قيــــد الشكـــــاوي', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_disease-reporting-ledger', 'name' => 'دفتر قيد الإبلاغ بالمرضى للأفراد', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_evaluations-ledger', 'name' => 'دفتر التقييمات', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_foreign-ministry-secondment-ledger', 'name' => 'دفتر الإعارة لوزارة الخارجية ومأموريات قوات حفظ السلام', 'category' => 'إشعارات الدفاتر'],
            ['key' => 'ledger_emergency-leave-ledger', 'name' => 'دفتر الأجازات الطارئة', 'category' => 'إشعارات الدفاتر'],
            
            // New notification settings for modules
            ['key' => 'vacation_added', 'name' => 'إضافة إجازة جديدة', 'category' => 'إشعارات الإجازات'],
            ['key' => 'vacations_expiry', 'name' => 'تنبيه انتهاء الإجازات', 'category' => 'إشعارات الإجازات'],
            ['key' => 'secret_monitoring_added', 'name' => 'إضافة ملاحظة سرية جديدة', 'category' => 'إشعارات المراقبة السرية'],
            ['key' => 'team_created', 'name' => 'إنشاء فريق جديد', 'category' => 'إشعارات الفرق'],
            ['key' => 'team_completed', 'name' => 'انتهاء مهمة فريق', 'category' => 'إشعارات الفرق'],
            
            // Missions and Secondments
            ['key' => 'mission_added', 'name' => 'إضافة مأمورية جديدة', 'category' => 'إشعارات المأموريات'],
            ['key' => 'mission_expiry', 'name' => 'تنبيه انتهاء المأموريات', 'category' => 'إشعارات المأموريات'],
            ['key' => 'secondment_added', 'name' => 'إضافة ندب/إعارة جديد', 'category' => 'إشعارات الندب والإعارة'],
            
            // Promotion Training
            ['key' => 'ledger_promotion-training-groups-ledger', 'name' => 'دفتر فرق التأهيل للترقي', 'category' => 'إشعارات الدفاتر'],

            // Medical Ban Lift Date
            ['key' => 'medical_ban_lift_date', 'name' => 'تنبيه رفع منع حمل السلاح (طبي)', 'category' => 'إشعارات الدفاتر'],
        ];

        foreach ($settings as $s) {
            NotificationSetting::firstOrCreate(['key' => $s['key']], [
                'name' => $s['name'],
                'category' => $s['category'],
                'is_enabled' => true
            ]);
        }
    }
}

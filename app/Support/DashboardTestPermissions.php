<?php

namespace App\Support;

use Illuminate\Contracts\Auth\Authenticatable;

class DashboardTestPermissions
{
    private const CARD_TITLES = [
        'main' => 'القائمة الرئيسية',
        'specialized' => 'التقارير السرية والترقيات والعلاوات',
        'secondary' => 'التنقلات والاعارة والجامعات',
        'ledger43' => 'دفـــــتـــــر ٤٣',
        'vacations' => 'الأجـــــــــازات',
        'teams' => 'الـــــفـــــرق',
        'sick' => 'مــرضــي',
        'service-termination' => 'انتهاء الخدمة والمعاش',
        'deviants-secret-monitoring' => 'شئون المنحرفين والملاحظة السرية',
        'appointment-evaluations' => 'التعيين والتثبيت والتقييمات',
        'general' => 'عام',
    ];

    private const DEFINITIONS = [
        ['card' => 'main', 'item_key' => 'dashboard', 'label' => 'الرئيسية', 'legacy_permission' => 'view-dashboard'],
        ['card' => 'main', 'item_key' => 'rank-overview', 'label' => 'الدرجات', 'legacy_permission' => 'view-rank-overview'],
        ['card' => 'main', 'item_key' => 'departments.index', 'label' => 'الجهات', 'legacy_permission' => 'view-department-overview'],
        ['card' => 'main', 'item_key' => 'departments.default-sub-departments', 'label' => 'الأقسام الفرعية', 'legacy_permission' => 'view-department-overview'],
        ['card' => 'main', 'item_key' => 'persons.add', 'label' => 'إضافة فرد', 'legacy_permission' => 'add-personnel'],
        ['card' => 'main', 'item_key' => 'persons.index', 'label' => 'إدارة الأفراد', 'legacy_permission' => 'view-personnel'],

        ['card' => 'specialized', 'item_key' => 'secret-reports-appeal-ledger', 'label' => 'التظلم من التقارير السرية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'secret-reports-ledger', 'label' => 'التقارير السرية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'evaluation-summary', 'label' => 'ملخص التقييم', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'postponed-promotions-ledger', 'label' => 'الافراد المؤجلة ترقيتهم', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'promotions.index', 'label' => 'سجل الترقيات', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'assistants-candidates-ledger', 'label' => 'الأفراد المرشحين لكادر الأمناء', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'officers-candidates-ledger', 'label' => 'الامناء المرشحين لكادر الضباط', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'promotion-training-groups-ledger', 'label' => 'فرق التأهيل للترقي', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'bonuses-register-ledger', 'label' => 'العلاوات', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'incentive-bonuses-ledger', 'label' => 'العلاوات التشجيعية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'specialized', 'item_key' => 'deprived-periodic-bonuses-ledger', 'label' => 'المحرومين من العلاوات الدورية', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'secondary', 'item_key' => 'external-departments-transfers-ledger', 'label' => 'التنقلات الخارجية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'internal-transfers-ledger', 'label' => 'التنقلات الداخلية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'external-delegation-ledger', 'label' => 'الندب الخارجي', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'internal-delegation-ledger', 'label' => 'الندب الداخلي', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'university-enrollment-ledger', 'label' => 'الانتساب للجامعات', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'high-qualifications-ledger', 'label' => 'الحاصلين علي مؤهلات عليا', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'peacekeeping-mission-ledger', 'label' => 'مأموريات حفظ السلام', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'external-mission-ledger', 'label' => 'المأموريات الخارجية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'internal-mission-ledger', 'label' => 'المأموريات الداخلية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'secondary', 'item_key' => 'daily-mission-ledger', 'label' => 'المأموريات اليومية', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'ledger43', 'item_key' => 'reports.ledger43', 'label' => 'دفتر ٤٣', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'vacations', 'item_key' => 'vacations.index', 'label' => 'الأجازات', 'legacy_permission' => 'view-vacations'],

        ['card' => 'teams', 'item_key' => 'teams.index', 'label' => 'إدارة الفرق', 'legacy_permission' => 'view-teams'],
        ['card' => 'teams', 'item_key' => 'cultural-parade.index', 'label' => 'الطابور الثقافي', 'legacy_permission' => 'view-cultural-parade'],
        ['card' => 'teams', 'item_key' => 'teams.periodic-training-report', 'label' => 'تقرير الفئات الثلاث', 'legacy_permission' => 'view-teams'],
        ['card' => 'teams', 'item_key' => 'general-periodic-training-category-one-ledger', 'label' => 'الفئة الأولى', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'teams', 'item_key' => 'general-periodic-training-category-two-ledger', 'label' => 'الفئة الثانية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'teams', 'item_key' => 'general-periodic-training-category-three-ledger', 'label' => 'الفئة الثالثة وكبار السن', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'teams', 'item_key' => 'periodic-training-completion-ledger', 'label' => 'إتمام التدريب الدوري والتكراري', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'teams', 'item_key' => 'specialized-training-courses-ledger', 'label' => 'الفرق التخصصية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'teams', 'item_key' => 'educational-teams-soldiers-ledger', 'label' => 'حصر الفرق التعليمية (جنود)', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'teams', 'item_key' => 'educational-teams-officers-ledger', 'label' => 'حصر الفرق التعليمية (صف)', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'teams', 'item_key' => 'educational-teams-assistants-ledger', 'label' => 'حصر الفرق التعليمية (أمناء ومساعدين)', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'sick', 'item_key' => 'disease-reporting-ledger', 'label' => 'الإبلاغ بالمرضى', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'sick', 'item_key' => 'medical-decisions-ledger', 'label' => 'القرارات الطبية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'sick', 'item_key' => 'work-injuries-ledger', 'label' => 'إصابات العمل', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'sick', 'item_key' => 'weapons-ban-medical-ledger', 'label' => 'ممنوعين من حمل السلاح (طبي)', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'sick', 'item_key' => 'weapons-ban-criminal-ledger', 'label' => 'ممنوعين من حمل السلاح (جنائي)', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'sick', 'item_key' => 'weapons-ban-political-ledger', 'label' => 'ممنوعين من حمل السلاح (سياسي)', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'sick', 'item_key' => 'sick-leave-ledger', 'label' => 'الاجازات المرضي', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'sick', 'item_key' => 'medical-active-report', 'label' => 'المرضى الحاليين', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'service-termination', 'item_key' => 'service-termination-ledger', 'label' => 'النقل لوظيفة مدنية وعدم اللياقة الطبية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'service-termination', 'item_key' => 'service-termination-retirement-ledger', 'label' => 'بلوغ السن القانوني وأسباب أخرى', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'service-termination', 'item_key' => 'service-termination-death-ledger', 'label' => 'الوفاة والإصابة والاستشهاد', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'service-termination', 'item_key' => 'service-termination-absence-ledger', 'label' => 'الانقطاع عن العمل', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'service-termination', 'item_key' => 'service-termination-resignation-ledger', 'label' => 'الاستقالة', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'service-termination', 'item_key' => 'service-termination-evaluation-ledger', 'label' => 'إنهاء الخدمة للتقييم', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'service-termination', 'item_key' => 'pensions-register-ledger', 'label' => 'دفتر قيد أفراد المعاشات والمنهي خدمتهم', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'deviants-secret-monitoring', 'item_key' => 'suspended-personnel-ledger', 'label' => 'الموقوفين عن العمل', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'absent-personnel-ledger', 'label' => 'المنقطعين عن العمل', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'reserve-transfer-ledger', 'label' => 'المحالين للاحتياط', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'judicial-follow-up-ledger', 'label' => 'المتابعة القضائية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'minor-penalties-ledger', 'label' => 'الجزاءات الصغرى', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'major-penalties-ledger', 'label' => 'الجزاءات الكبرى', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'penalties-clearance-ledger', 'label' => 'محو الجزاءات الإدارية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'financial-deduction-ledger', 'label' => 'الخصم المالي', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'memorandum-census-ledger', 'label' => 'حصر المذكرات', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'deviants-secret-monitoring', 'item_key' => 'alimony-ledger', 'label' => 'النفقة الشرعية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'monthly-installments-ledger', 'label' => 'القروض والأقساط', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'reports.complaints', 'label' => 'الشكاوى', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'disciplinary-cases-register-ledger', 'label' => 'قيد الدعاوى التأديبية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'secret-monitoring.index', 'label' => 'شاشة الملاحظة السرية', 'legacy_permission' => 'view-secret-monitoring'],
        ['card' => 'deviants-secret-monitoring', 'item_key' => 'secret-observation-ledger', 'label' => 'الملاحظة السرية', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'appointment-evaluations', 'item_key' => 'appointment-confirmation-service-ledger', 'label' => 'التعيين والتثبيت بالخدمة', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'appointment-evaluations', 'item_key' => 'probation-period-ledger', 'label' => 'الموضوعين تحت الاختبار والمرجأ تثبيتهم', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'appointment-evaluations', 'item_key' => 'police-sergeants-replacement-ledger', 'label' => 'الإحلال محل السادة الضباط', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'appointment-evaluations', 'item_key' => 'officers-delegated-work-ledger', 'label' => 'الأمناء المسند إليهم بعض أعمال السادة الضباط', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'appointment-evaluations', 'item_key' => 'dashboard.evaluation', 'label' => 'المستحقون للتقييم', 'legacy_permission' => 'view-dashboard'],
        ['card' => 'appointment-evaluations', 'item_key' => 'dashboard.evaluation-summary', 'label' => 'ملخص التقييمات', 'legacy_permission' => 'view-dashboard'],
        ['card' => 'appointment-evaluations', 'item_key' => 'evaluations-ledger', 'label' => 'التقييمات', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'appointment-evaluations', 'item_key' => 'evaluation-confirmation-ledger', 'label' => 'التقييم والتثبيت', 'legacy_permission' => 'view-ledgers'],

        ['card' => 'general', 'item_key' => 'military-cards-ledger', 'label' => 'البطاقات العسكرية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'general', 'item_key' => 'additional-salaries-ledger', 'label' => 'قيد الرواتب الإضافية', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'general', 'item_key' => 'professionals-additional-salaries-ledger', 'label' => 'الرواتب الإضافية للمهنيين', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'general', 'item_key' => 'conscripts-police-applications-ledger', 'label' => 'المجندين الراغبين للعمل بهيئة الشرطة', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'general', 'item_key' => 'drivers-booklets-delivery-ledger', 'label' => 'تسليم كراسات السائقين افراد', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'general', 'item_key' => 'drivers-ledger', 'label' => 'الأفراد السائقين', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'general', 'item_key' => 'outgoing-mail-ledger', 'label' => 'دفتر الصادر', 'legacy_permission' => 'view-ledgers'],
        ['card' => 'general', 'item_key' => 'incoming-mail-ledger', 'label' => 'دفتر الوارد', 'legacy_permission' => 'view-ledgers'],
    ];

    public static function permission(string $cardSlug, string $itemKey): string
    {
        return "dashboard.{$cardSlug}.{$itemKey}";
    }

    public static function definitions(): array
    {
        return array_map(function (array $definition): array {
            $definition['card_title'] = self::CARD_TITLES[$definition['card']] ?? $definition['card'];
            $definition['permission'] = self::permission($definition['card'], $definition['item_key']);

            return $definition;
        }, self::DEFINITIONS);
    }

    public static function allPermissionNames(): array
    {
        return array_map(
            fn (array $definition) => $definition['permission'],
            self::definitions(),
        );
    }

    public static function compatMiddleware(array|string|null $legacyPermissions = null, array|string|null $dashboardPermissions = null): string
    {
        return 'permission:' . implode('|', self::compatPermissions($legacyPermissions, $dashboardPermissions));
    }

    public static function compatPermissions(array|string|null $legacyPermissions = null, array|string|null $dashboardPermissions = null): array
    {
        $permissions = [];

        foreach ([$legacyPermissions, $dashboardPermissions] as $permissionSet) {
            if ($permissionSet === null) {
                continue;
            }

            foreach ((array) $permissionSet as $permission) {
                if (is_string($permission) && $permission !== '') {
                    $permissions[] = $permission;
                }
            }
        }

        return array_values(array_unique($permissions));
    }

    public static function userHasAnyPermission(?Authenticatable $user, array|string|null $permissions = null): bool
    {
        if (!$user) {
            return false;
        }

        $permissionNames = self::compatPermissions($permissions);
        if ($permissionNames === []) {
            return true;
        }

        try {
            return $user->hasAnyPermission($permissionNames);
        } catch (\Spatie\Permission\Exceptions\PermissionDoesNotExist $e) {
            $existing = \Spatie\Permission\Models\Permission::whereIn('name', $permissionNames)
                ->where('guard_name', 'web')
                ->pluck('name')
                ->toArray();
            return !empty($existing) && $user->hasAnyPermission($existing);
        }
    }

    public static function userHasCompatiblePermission(
        ?Authenticatable $user,
        array|string|null $legacyPermissions = null,
        array|string|null $dashboardPermissions = null
    ): bool {
        return self::userHasAnyPermission(
            $user,
            self::compatPermissions($legacyPermissions, $dashboardPermissions),
        );
    }

    public static function userHasVisibilityPermission(
        ?Authenticatable $user,
        array|string|null $legacyPermissions = null,
        array|string|null $dashboardPermissions = null
    ): bool {
        if (!$user) {
            return false;
        }

        $preferredPermissions = self::compatPermissions($dashboardPermissions);

        if ($preferredPermissions !== []) {
            try {
                return $user->hasAnyPermission($preferredPermissions);
            } catch (\Spatie\Permission\Exceptions\PermissionDoesNotExist $e) {
                $existing = \Spatie\Permission\Models\Permission::whereIn('name', $preferredPermissions)
                    ->where('guard_name', 'web')
                    ->pluck('name')
                    ->toArray();
                if (!empty($existing)) {
                    return $user->hasAnyPermission($existing);
                }
            }
        }

        return self::userHasAnyPermission($user, $legacyPermissions);
    }

    public static function userCanAccessDashboardHub(?Authenticatable $user): bool
    {
        if (!$user) {
            return false;
        }

        return self::userHasAnyPermission($user, self::allPermissionNames());
    }

    public static function dashboardPermissionForItemKey(string $itemKey): ?string
    {
        foreach (self::definitions() as $definition) {
            if ($definition['item_key'] === $itemKey) {
                return $definition['permission'];
            }
        }

        return null;
    }

    public static function dashboardPermissionForLedger(string $ledgerId): ?string
    {
        $aliases = [
            'promotions-ledger' => self::permission('specialized', 'promotions.index'),
            'cultural-parade-ledger' => self::permission('teams', 'cultural-parade.index'),
            'complaints-ledger' => self::permission('deviants-secret-monitoring', 'reports.complaints'),
        ];

        if (isset($aliases[$ledgerId])) {
            return $aliases[$ledgerId];
        }

        return self::dashboardPermissionForItemKey($ledgerId);
    }

    public static function permissionCatalogByCard(): array
    {
        $catalog = [];

        foreach (self::definitions() as $definition) {
            $card = $definition['card'];

            if (!isset($catalog[$card])) {
                $catalog[$card] = [
                    'title' => $definition['card_title'],
                    'permissions' => [],
                ];
            }

            $catalog[$card]['permissions'][] = [
                'name' => $definition['permission'],
                'display_name' => $definition['label'],
                'legacy_permission' => $definition['legacy_permission'],
            ];
        }

        return $catalog;
    }
}

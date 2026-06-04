export type DashboardPermissionAware = {
    permission?: string | null;
    dashboardPermission?: string | null;
};

type DashboardTestPermissionItem = {
    key: string;
    label: string;
};

type DashboardTestPermissionGroup = {
    title: string;
    items: DashboardTestPermissionItem[];
};

type DashboardTestPermissionCategory = {
    title: string;
    items?: DashboardTestPermissionItem[];
    groups?: DashboardTestPermissionGroup[];
};

export const dashboardTestPermissionCatalog = {
    main: {
        title: 'القائمة الرئيسية',
        items: [
            { key: 'dashboard', label: 'الرئيسية' },
            { key: 'rank-overview', label: 'الدرجات' },
            { key: 'departments.index', label: 'الجهات' },
            { key: 'departments.default-sub-departments', label: 'الأقسام الفرعية' },
            { key: 'persons.add', label: 'إضافة فرد' },
            { key: 'persons.index', label: 'إدارة الأفراد' },
        ],
    },
    specialized: {
        title: 'التقارير السرية والترقيات والعلاوات',
        groups: [
            {
                title: 'التقارير السرية',
                items: [
                    { key: 'secret-reports-appeal-ledger', label: 'التظلم من التقارير السرية' },
                    { key: 'secret-reports-ledger', label: 'التقارير السرية' },
                    { key: 'evaluation-summary', label: 'ملخص التقييم' },
                ],
            },
            {
                title: 'الترقيات',
                items: [
                    { key: 'postponed-promotions-ledger', label: 'الافراد المؤجلة ترقيتهم' },
                    { key: 'promotions.index', label: 'سجل الترقيات' },
                    { key: 'assistants-candidates-ledger', label: 'الأفراد المرشحين لكادر الأمناء' },
                    { key: 'officers-candidates-ledger', label: 'الامناء المرشحين لكادر الضباط' },
                    { key: 'promotion-training-groups-ledger', label: 'فرق التأهيل للترقي' },
                ],
            },
            {
                title: 'العلاوات',
                items: [
                    { key: 'bonuses-register-ledger', label: 'العلاوات' },
                    { key: 'incentive-bonuses-ledger', label: 'العلاوات التشجيعية' },
                    { key: 'deprived-periodic-bonuses-ledger', label: 'المحرومين من العلاوات الدورية' },
                ],
            },
        ],
    },
    secondary: {
        title: 'التنقلات والاعارة والجامعات',
        groups: [
            {
                title: 'التنقلات',
                items: [
                    { key: 'external-departments-transfers-ledger', label: 'التنقلات الخارجية' },
                    { key: 'internal-transfers-ledger', label: 'التنقلات الداخلية' },
                    { key: 'external-delegation-ledger', label: 'الندب الخارجي' },
                    { key: 'internal-delegation-ledger', label: 'الندب الداخلي' },
                ],
            },
            {
                title: 'الانتساب للجامعات',
                items: [
                    { key: 'university-enrollment-ledger', label: 'الانتساب للجامعات' },
                    { key: 'high-qualifications-ledger', label: 'الحاصلين علي مؤهلات عليا' },
                ],
            },
            {
                title: 'مأموريات وحفظ السلام والخارجيه',
                items: [
                    { key: 'peacekeeping-mission-ledger', label: 'مأموريات حفظ السلام' },
                    { key: 'external-mission-ledger', label: 'المأموريات الخارجية' },
                    { key: 'internal-mission-ledger', label: 'المأموريات الداخلية' },
                    { key: 'daily-mission-ledger', label: 'المأموريات اليومية' },
                ],
            },
        ],
    },
    ledger43: {
        title: 'دفـــــتـــــر ٤٣',
        items: [{ key: 'reports.ledger43', label: 'دفتر ٤٣' }],
    },
    vacations: {
        title: 'الأجـــــــــازات',
        items: [{ key: 'vacations.index', label: 'الأجازات' }],
    },
    teams: {
        title: 'الـــــفـــــرق',
        groups: [
            {
                title: 'الفرق',
                items: [{ key: 'teams.index', label: 'إدارة الفرق' }],
            },
            {
                title: 'الطابور الثقافي',
                items: [{ key: 'cultural-parade.index', label: 'الطابور الثقافي' }],
            },
            {
                title: 'الفرق التدريبية',
                items: [
                    { key: 'teams.periodic-training-report', label: 'تقرير الفئات الثلاث' },
                    { key: 'general-periodic-training-category-one-ledger', label: 'الفئة الأولى' },
                    { key: 'general-periodic-training-category-two-ledger', label: 'الفئة الثانية' },
                    { key: 'general-periodic-training-category-three-ledger', label: 'الفئة الثالثة وكبار السن' },
                    { key: 'periodic-training-completion-ledger', label: 'إتمام التدريب الدوري والتكراري' },
                    { key: 'specialized-training-courses-ledger', label: 'الفرق التخصصية' },
                ],
            },
            {
                title: 'حصر الفرق التعليمية',
                items: [
                    { key: 'educational-teams-soldiers-ledger', label: 'حصر الفرق التعليمية (جنود)' },
                    { key: 'educational-teams-officers-ledger', label: 'حصر الفرق التعليمية (صف)' },
                    { key: 'educational-teams-assistants-ledger', label: 'حصر الفرق التعليمية (أمناء ومساعدين)' },
                ],
            },
        ],
    },
    sick: {
        title: 'مــرضــي',
        groups: [
            {
                title: 'الشئون الطبية',
                items: [
                    { key: 'disease-reporting-ledger', label: 'الإبلاغ بالمرضى' },
                    { key: 'medical-decisions-ledger', label: 'القرارات الطبية' },
                    { key: 'work-injuries-ledger', label: 'إصابات العمل' },
                ],
            },
            {
                title: 'الممنوعين من حمل السلاح',
                items: [
                    { key: 'weapons-ban-medical-ledger', label: 'ممنوعين من حمل السلاح (طبي)' },
                    { key: 'weapons-ban-criminal-ledger', label: 'ممنوعين من حمل السلاح (جنائي)' },
                    { key: 'weapons-ban-political-ledger', label: 'ممنوعين من حمل السلاح (سياسي)' },
                ],
            },
            {
                title: 'الاجازات مرضي',
                items: [
                    { key: 'sick-leave-ledger', label: 'الاجازات المرضي' },
                    { key: 'medical-active-report', label: 'المرضى الحاليين' },
                ],
            },
        ],
    },
    'service-termination': {
        title: 'انتهاء الخدمة والمعاش',
        groups: [
            {
                title: 'إنهاء الخدمة',
                items: [
                    { key: 'service-termination-ledger', label: 'النقل لوظيفة مدنية وعدم اللياقة الطبية' },
                    { key: 'service-termination-retirement-ledger', label: 'بلوغ السن القانوني وأسباب أخرى' },
                    { key: 'service-termination-death-ledger', label: 'الوفاة والإصابة والاستشهاد' },
                    { key: 'service-termination-absence-ledger', label: 'الانقطاع عن العمل' },
                    { key: 'service-termination-resignation-ledger', label: 'الاستقالة' },
                    { key: 'service-termination-evaluation-ledger', label: 'إنهاء الخدمة للتقييم' },
                ],
            },
            {
                title: 'المعاشات',
                items: [{ key: 'pensions-register-ledger', label: 'دفتر قيد أفراد المعاشات والمنهي خدمتهم' }],
            },
        ],
    },
    'deviants-secret-monitoring': {
        title: 'شئون المنحرفين والملاحظة السرية',
        groups: [
            {
                title: 'شئون المنحرفين',
                items: [
                    { key: 'suspended-personnel-ledger', label: 'الموقوفين عن العمل' },
                    { key: 'absent-personnel-ledger', label: 'المنقطعين عن العمل' },
                    { key: 'reserve-transfer-ledger', label: 'المحالين للاحتياط' },
                    { key: 'judicial-follow-up-ledger', label: 'المتابعة القضائية' },
                ],
            },
            {
                title: 'الجزاءات ومحوها',
                items: [
                    { key: 'minor-penalties-ledger', label: 'الجزاءات الصغرى' },
                    { key: 'major-penalties-ledger', label: 'الجزاءات الكبرى' },
                    { key: 'penalties-clearance-ledger', label: 'محو الجزاءات الإدارية' },
                    { key: 'financial-deduction-ledger', label: 'الخصم المالي' },
                    { key: 'memorandum-census-ledger', label: 'حصر المذكرات' },
                ],
            },
            {
                title: 'قيود وإجراءات',
                items: [
                    { key: 'alimony-ledger', label: 'النفقة الشرعية' },
                    { key: 'monthly-installments-ledger', label: 'القروض والأقساط' },
                    { key: 'reports.complaints', label: 'الشكاوى' },
                    { key: 'disciplinary-cases-register-ledger', label: 'قيد الدعاوى التأديبية' },
                ],
            },
            {
                title: 'الملاحظة السرية',
                items: [
                    { key: 'secret-monitoring.index', label: 'شاشة الملاحظة السرية' },
                    { key: 'secret-observation-ledger', label: 'الملاحظة السرية' },
                ],
            },
        ],
    },
    'appointment-evaluations': {
        title: 'التعيين والتثبيت والتقييمات',
        groups: [
            {
                title: 'التعيين والتثبيت والإحلال',
                items: [
                    { key: 'appointment-confirmation-service-ledger', label: 'التعيين والتثبيت بالخدمة' },
                    { key: 'probation-period-ledger', label: 'الموضوعين تحت الاختبار والمرجأ تثبيتهم' },
                    { key: 'police-sergeants-replacement-ledger', label: 'الإحلال محل السادة الضباط' },
                    { key: 'officers-delegated-work-ledger', label: 'الأمناء المسند إليهم بعض أعمال السادة الضباط' },
                ],
            },
            {
                title: 'التقييمات',
                items: [
                    { key: 'dashboard.evaluation', label: 'المستحقون للتقييم' },
                    { key: 'dashboard.evaluation-summary', label: 'ملخص التقييمات' },
                    { key: 'evaluations-ledger', label: 'التقييمات' },
                    { key: 'evaluation-confirmation-ledger', label: 'التقييم والتثبيت' },
                ],
            },
        ],
    },
    general: {
        title: 'عام',
        groups: [
            {
                title: 'البطاقات العسكرية',
                items: [{ key: 'military-cards-ledger', label: 'البطاقات العسكرية' }],
            },
            {
                title: 'الميزانية',
                items: [
                    { key: 'additional-salaries-ledger', label: 'قيد الرواتب الإضافية' },
                    { key: 'professionals-additional-salaries-ledger', label: 'الرواتب الإضافية للمهنيين' },
                ],
            },
            {
                title: 'السائقين والمجندين',
                items: [
                    { key: 'conscripts-police-applications-ledger', label: 'المجندين الراغبين للعمل بهيئة الشرطة' },
                    { key: 'drivers-booklets-delivery-ledger', label: 'تسليم كراسات السائقين افراد' },
                    { key: 'drivers-ledger', label: 'الأفراد السائقين' },
                ],
            },
            {
                title: 'الصادر والوارد',
                items: [
                    { key: 'outgoing-mail-ledger', label: 'الصادر' },
                    { key: 'incoming-mail-ledger', label: 'الوارد' },
                ],
            },
        ],
    },
} as const satisfies Record<string, DashboardTestPermissionCategory>;

export type DashboardTestPermissionCardSlug = keyof typeof dashboardTestPermissionCatalog;

function getDashboardTestCategoryItems(category: DashboardTestPermissionCategory): DashboardTestPermissionItem[] {
    if (category.groups) {
        return category.groups.flatMap((group) => group.items);
    }

    return category.items ?? [];
}

export function buildDashboardPermission(cardSlug: DashboardTestPermissionCardSlug, itemKey: string): string {
    return `dashboard.${cardSlug}.${itemKey}`;
}

const dashboardTestPermissionDefinitions = Object.entries(dashboardTestPermissionCatalog).flatMap(
    ([cardSlug, category]) =>
        getDashboardTestCategoryItems(category).map((item) => ({
            cardSlug: cardSlug as DashboardTestPermissionCardSlug,
            item,
            permission: buildDashboardPermission(cardSlug as DashboardTestPermissionCardSlug, item.key),
        })),
);

export function getDashboardPermissionForItemKey(itemKey: string): string | null {
    const definition = dashboardTestPermissionDefinitions.find(({ item }) => item.key === itemKey);

    return definition?.permission ?? null;
}

export function getCompatibleDashboardPermissions(item: DashboardPermissionAware): string[] {
    if (typeof item.dashboardPermission === 'string' && item.dashboardPermission.trim() !== '') {
        return [item.dashboardPermission];
    }

    if (typeof item.permission === 'string' && item.permission.trim() !== '') {
        return [item.permission];
    }

    return [];
}

export function hasCompatibleDashboardPermission(
    item: DashboardPermissionAware,
    hasAnyPermission: (permissions: string[]) => boolean,
): boolean {
    const compatiblePermissions = getCompatibleDashboardPermissions(item);

    return compatiblePermissions.length === 0 || hasAnyPermission(compatiblePermissions);
}

export const dashboardTestRolePermissionCategories = Object.fromEntries(
    Object.entries(dashboardTestPermissionCatalog).map(([cardSlug, category]) => [
        `dashboard-card-${cardSlug}`,
        {
            title: category.title,
            permissions: getDashboardTestCategoryItems(category).map((item) =>
                buildDashboardPermission(cardSlug as DashboardTestPermissionCardSlug, item.key),
            ),
            groups: (category as DashboardTestPermissionCategory).groups?.map((group: DashboardTestPermissionGroup) => ({
                title: group.title,
                permissions: group.items.map((item: DashboardTestPermissionItem) =>
                    buildDashboardPermission(cardSlug as DashboardTestPermissionCardSlug, item.key),
                ),
            })),
        },
    ]),
) as Record<string, { title: string; permissions: string[]; groups?: { title: string; permissions: string[] }[] }>;

export const dashboardTestPermissionNames = dashboardTestPermissionDefinitions.map(
    ({ permission }) => permission,
);

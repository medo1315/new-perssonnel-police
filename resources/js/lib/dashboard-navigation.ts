import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    AlertTriangle,
    Award,
    Banknote,
    Bell,
    BookOpen,
    Briefcase,
    Calendar,
    ClipboardList,
    Clock,
    Database,
    EyeOff,
    FileSearch,
    FileText,
    FolderOpen,
    Gavel,
    HardDrive,
    Home,
    MessageSquareWarning,
    Printer,
    Shield,
    ShieldAlert,
    Stethoscope,
    TrendingUp,
    UserCog,
    UserPlus,
    UserX,
    Users,
    Car,
} from 'lucide-react';
import { route } from 'ziggy-js';
import {
    buildDashboardPermission,
    getDashboardPermissionForItemKey,
    hasCompatibleDashboardPermission,
} from '@/lib/dashboard-test-permissions';

export type DashboardNavigationGroupKey =
    | 'main'
    | 'inquiry'
    | 'records'
    | 'ledger43'
    | 'data'
    | 'admin'
    | 'reports';

export type DashboardNavigationSurface = 'sidebar' | 'hub';

export interface DashboardNavigationItem {
    group: DashboardNavigationGroupKey;
    routeName: string;
    href: string;
    label: string;
    description: string;
    icon: LucideIcon;
    permission?: string;
    dashboardPermission?: string;
    dashboardItemKey?: string;
    keywords?: string[];
    priority?: number;
    showInSidebar?: boolean;
    showInHub?: boolean;
}

export interface DashboardNavigationGroup {
    key: DashboardNavigationGroupKey;
    title: string;
    description: string;
    icon: LucideIcon;
    items: DashboardNavigationItem[];
    showInSidebar?: boolean;
    showInHub?: boolean;
}

export const dashboardNavigationGroupStyles: Record<
    DashboardNavigationGroupKey,
    {
        sidebarHoverClass: string;
        sidebarAccentClass: string;
        hubIconClass: string;
        hubIconBgClass: string;
        hubBadgeClass: string;
        hubBorderClass: string;
    }
> = {
    main: {
        sidebarHoverClass: 'hover:bg-blue-50/50 hover:text-blue-600 dark:hover:bg-blue-900/10 dark:hover:text-blue-400',
        sidebarAccentClass: 'bg-blue-500/20',
        hubIconClass: 'text-blue-700',
        hubIconBgClass: 'bg-blue-100',
        hubBadgeClass: 'bg-blue-100 text-blue-700',
        hubBorderClass: 'border-blue-200/80',
    },
    inquiry: {
        sidebarHoverClass: 'hover:bg-orange-50/50 hover:text-orange-600 dark:hover:bg-orange-900/10 dark:hover:text-orange-400',
        sidebarAccentClass: 'bg-orange-500/20',
        hubIconClass: 'text-orange-700',
        hubIconBgClass: 'bg-orange-100',
        hubBadgeClass: 'bg-orange-100 text-orange-700',
        hubBorderClass: 'border-orange-200/80',
    },
    records: {
        sidebarHoverClass: 'hover:bg-green-50/50 hover:text-green-600 dark:hover:bg-green-900/10 dark:hover:text-green-400',
        sidebarAccentClass: 'bg-green-500/20',
        hubIconClass: 'text-green-700',
        hubIconBgClass: 'bg-green-100',
        hubBadgeClass: 'bg-green-100 text-green-700',
        hubBorderClass: 'border-green-200/80',
    },
    ledger43: {
        sidebarHoverClass: 'hover:bg-red-50/50 hover:text-red-600 dark:hover:bg-red-900/10 dark:hover:text-red-400',
        sidebarAccentClass: 'bg-red-500/20',
        hubIconClass: 'text-red-700',
        hubIconBgClass: 'bg-red-100',
        hubBadgeClass: 'bg-red-100 text-red-700',
        hubBorderClass: 'border-red-200/80',
    },
    data: {
        sidebarHoverClass: 'hover:bg-cyan-50/50 hover:text-cyan-600 dark:hover:bg-cyan-900/10 dark:hover:text-cyan-400',
        sidebarAccentClass: 'bg-cyan-500/20',
        hubIconClass: 'text-cyan-700',
        hubIconBgClass: 'bg-cyan-100',
        hubBadgeClass: 'bg-cyan-100 text-cyan-700',
        hubBorderClass: 'border-cyan-200/80',
    },
    admin: {
        sidebarHoverClass: 'hover:bg-purple-50/50 hover:text-purple-600 dark:hover:bg-purple-900/10 dark:hover:text-purple-400',
        sidebarAccentClass: 'bg-purple-500/20',
        hubIconClass: 'text-purple-700',
        hubIconBgClass: 'bg-purple-100',
        hubBadgeClass: 'bg-purple-100 text-purple-700',
        hubBorderClass: 'border-purple-200/80',
    },
    reports: {
        sidebarHoverClass: 'hover:bg-amber-50/50 hover:text-amber-600 dark:hover:bg-amber-900/10 dark:hover:text-amber-400',
        sidebarAccentClass: 'bg-amber-500/20',
        hubIconClass: 'text-amber-700',
        hubIconBgClass: 'bg-amber-100',
        hubBadgeClass: 'bg-amber-100 text-amber-700',
        hubBorderClass: 'border-amber-200/80',
    },
};

export function getDashboardNavigationGroups(): DashboardNavigationGroup[] {
    const groups: DashboardNavigationGroup[] = [
        {
            key: 'main',
            title: 'القائمة الرئيسية',
            description: 'أهم شاشات الإدارة الأساسية داخل النظام.',
            icon: Home,
            items: [
                {
                    group: 'main',
                    routeName: 'dashboard',
                    href: route('dashboard'),
                    label: 'الرئيسية',
                    description: 'الواجهة الأصلية ولوحة المؤشرات الحالية.',
                    icon: Home,
                    permission: 'view-dashboard',
                    dashboardPermission: buildDashboardPermission('main', 'dashboard'),
                    keywords: ['لوحة التحكم', 'الرئيسية'],
                    priority: 1,
                },
                {
                    group: 'main',
                    routeName: 'rank-overview',
                    href: route('rank-overview'),
                    label: 'الدرجات',
                    description: 'إدارة الدرجات والفئات المرتبطة بها.',
                    icon: Shield,
                    permission: 'view-rank-overview',
                    dashboardPermission: buildDashboardPermission('main', 'rank-overview'),
                    keywords: ['الرتب', 'الفئات'],
                    priority: 2,
                },
                {
                    group: 'main',
                    routeName: 'departments.index',
                    href: route('departments.index'),
                    label: 'الجهات',
                    description: 'عرض الجهات وتحديد الجهة الافتراضية.',
                    icon: Users,
                    permission: 'view-department-overview',
                    dashboardPermission: buildDashboardPermission('main', 'departments.index'),
                    keywords: ['الإدارات', 'الجهة الافتراضية'],
                    priority: 3,
                },
                {
                    group: 'main',
                    routeName: 'departments.default-sub-departments',
                    href: route('departments.default-sub-departments'),
                    label: 'الأقسام الفرعية',
                    description: 'متابعة الأقسام الفرعية وتوزيع القوة.',
                    icon: Database,
                    permission: 'view-department-overview',
                    dashboardPermission: buildDashboardPermission('main', 'departments.default-sub-departments'),
                    keywords: ['الأقسام', 'الهيكل التنظيمي'],
                    priority: 4,
                },
                {
                    group: 'main',
                    routeName: 'persons.add',
                    href: route('persons.add'),
                    label: 'إضافة فرد',
                    description: 'تسجيل فرد جديد في النظام.',
                    icon: UserPlus,
                    permission: 'add-personnel',
                    dashboardPermission: buildDashboardPermission('main', 'persons.add'),
                    keywords: ['فرد جديد', 'تسجيل'],
                    priority: 5,
                },
                {
                    group: 'main',
                    routeName: 'persons.index',
                    href: route('persons.index'),
                    label: 'إدارة الأفراد',
                    description: 'البحث والتعديل والطباعة والاستعراض.',
                    icon: Users,
                    permission: 'view-personnel',
                    dashboardPermission: buildDashboardPermission('main', 'persons.index'),
                    keywords: ['الأفراد', 'الاستعراض', 'التعديل'],
                    priority: 6,
                },
            ],
        },
        {
            key: 'inquiry',
            title: 'الاستعلامات',
            description: 'شاشات البحث والاستعلام والتحليل السريع.',
            icon: FileSearch,
            items: [
                {
                    group: 'inquiry',
                    routeName: 'personnel.inquiry',
                    href: route('personnel.inquiry'),
                    label: 'الإستعلامات',
                    description: 'الاستعلام المركب والبحث في بيانات الأفراد.',
                    icon: FileSearch,
                    permission: 'view-personnel',
                    keywords: ['بحث', 'فلترة', 'استعلام'],
                    priority: 1,
                },
            ],
        },
        {
            key: 'records',
            title: 'الدفاتر والسجلات',
            description: 'الوصول إلى الدفاتر والسجلات والمرفقات.',
            icon: BookOpen,
            items: [
                {
                    group: 'records',
                    routeName: 'ledgers.*',
                    href: route('ledgers.index'),
                    label: 'الدفاتر',
                    description: 'عرض دفاتر النظام وتعريفاتها وإدخالاتها.',
                    icon: BookOpen,
                    permission: 'view-ledgers',
                    keywords: ['دفاتر', 'ledger'],
                    priority: 1,
                },
                {
                    group: 'records',
                    routeName: 'person-records*',
                    href: route('person-records'),
                    label: 'السجلات',
                    description: 'سجلات الأفراد ومرفقاتهم وتقاريرهم.',
                    icon: FolderOpen,
                    permission: 'view-person-records',
                    keywords: ['السجلات', 'المرفقات'],
                    priority: 2,
                },
            ],
        },
        {
            key: 'ledger43',
            title: '٤٣',
            description: 'الوحدات التشغيلية اليومية المرتبطة بالموقف الحالي.',
            icon: ClipboardList,
            items: [
                {
                    group: 'ledger43',
                    routeName: 'reports.ledger43',
                    href: route('reports.ledger43'),
                    label: 'دفتر ٤٣',
                    description: 'عرض دفتر ٤٣ والموقف اليومي.',
                    icon: ClipboardList,
                    permission: 'view-ledgers',
                    keywords: ['43', 'الموقف اليومي'],
                    priority: 1,
                },
                {
                    group: 'ledger43',
                    routeName: 'absences.index',
                    href: route('absences.index'),
                    label: 'الغياب',
                    description: 'متابعة وتسجيل حالات الغياب.',
                    icon: UserX,
                    permission: 'view-absences',
                    keywords: ['غياب', 'منقطع'],
                    priority: 2,
                },
                {
                    group: 'ledger43',
                    routeName: 'hospitals.index',
                    href: route('hospitals.index'),
                    label: 'المستشفى',
                    description: 'متابعة الحالات المرضية ودخول المستشفى.',
                    icon: Stethoscope,
                    permission: 'view-absences',
                    keywords: ['مرضى', 'مستشفى'],
                    priority: 3,
                },
                {
                    group: 'ledger43',
                    routeName: 'rests.index',
                    href: route('rests.index'),
                    label: 'الراحات',
                    description: 'إدارة الراحات وحالات الخروج المؤقت.',
                    icon: Clock,
                    permission: 'view-rests',
                    keywords: ['راحة', 'خارج'],
                    priority: 4,
                },
            ],
        },
        {
            key: 'data',
            title: 'البيانات',
            description: 'الأنظمة الفرعية والعمليات المرتبطة بالموارد البشرية.',
            icon: Briefcase,
            items: [
                {
                    group: 'data',
                    routeName: 'vacations.index',
                    href: route('vacations.index'),
                    label: 'الأجازات',
                    description: 'إدارة الأجازات بمختلف أنواعها.',
                    icon: Calendar,
                    permission: 'view-vacations',
                    keywords: ['إجازات', 'أجازات', 'leave'],
                    priority: 1,
                },
                {
                    group: 'data',
                    routeName: 'missions.index',
                    href: route('missions.index'),
                    label: 'المأموريات',
                    description: 'متابعة المأموريات الداخلية والخارجية.',
                    icon: Briefcase,
                    permission: 'view-missions',
                    keywords: ['مأمورية', 'مهام'],
                    priority: 2,
                },
                {
                    group: 'data',
                    routeName: 'secondments.index',
                    href: route('secondments.index'),
                    label: 'الإنتداب',
                    description: 'إدارة الانتدابات والندب.',
                    icon: FileSearch,
                    permission: 'view-secondments',
                    keywords: ['انتداب', 'ندب'],
                    priority: 3,
                },
                {
                    group: 'data',
                    routeName: 'secret-monitoring.index',
                    href: route('secret-monitoring.index'),
                    label: 'الملاحظة السرية',
                    description: 'متابعة الملاحظات السرية والتقييمات ذات الصلة.',
                    icon: EyeOff,
                    permission: 'view-secret-monitoring',
                    keywords: ['سرية', 'ملاحظة'],
                    priority: 4,
                },
                {
                    group: 'data',
                    routeName: 'teams.index',
                    href: route('teams.index'),
                    label: 'الفرق',
                    description: 'إدارة الفرق وأعضائها ونتائجها.',
                    icon: Users,
                    permission: 'view-teams',
                    keywords: ['فرق', 'team'],
                    priority: 5,
                },
                {
                    group: 'data',
                    routeName: 'teams.report',
                    href: route('teams.report'),
                    label: 'تقرير الفرق',
                    description: 'عرض تقارير وإحصاءات الفرق.',
                    icon: FileText,
                    permission: 'view-teams',
                    keywords: ['تقارير الفرق'],
                    priority: 6,
                },
                {
                    group: 'data',
                    routeName: 'cultural-parade.index',
                    href: route('cultural-parade.index'),
                    label: 'الطابور الثقافي',
                    description: 'إدارة الطابور الثقافي وإدخالاته.',
                    icon: ClipboardList,
                    permission: 'view-cultural-parade',
                    keywords: ['ثقافي', 'طابور'],
                    priority: 7,
                },
                {
                    group: 'data',
                    routeName: 'promotions.index',
                    href: route('promotions.index'),
                    label: 'الترقيات',
                    description: 'متابعة الترقيات واستحقاقات الترقية.',
                    icon: TrendingUp,
                    permission: 'view-ledgers',
                    keywords: ['ترقية', 'ترقيات'],
                    priority: 8,
                },
            ],
        },
        {
            key: 'admin',
            title: 'الإدارة والصيانة',
            description: 'شاشات الإدارة والمتابعة والإعدادات العامة.',
            icon: UserCog,
            items: [
                {
                    group: 'admin',
                    routeName: 'users.index',
                    href: route('users.index'),
                    label: 'إدارة المستخدمين',
                    description: 'إدارة المستخدمين والأدوار والصلاحيات.',
                    icon: UserCog,
                    permission: 'view-users',
                    keywords: ['مستخدمين', 'صلاحيات', 'أدوار'],
                    priority: 1,
                },
                {
                    group: 'admin',
                    routeName: 'reminders.index',
                    href: route('reminders.index'),
                    label: 'التنبيهات والمتابعة',
                    description: 'إدارة التذكيرات والتنبيهات اليدوية.',
                    icon: Clock,
                    permission: 'view-reminders',
                    keywords: ['تذكيرات', 'متابعة'],
                    priority: 2,
                },
                {
                    group: 'admin',
                    routeName: 'notifications',
                    href: route('notifications'),
                    label: 'الإشعارات',
                    description: 'عرض الإشعارات الحديثة وسجل التنبيهات.',
                    icon: Bell,
                    permission: 'view-notifications',
                    keywords: ['notifications', 'إشعارات'],
                    priority: 3,
                    showInSidebar: false,
                },
                {
                    group: 'admin',
                    routeName: 'notifications.settings',
                    href: route('notifications.settings'),
                    label: 'إدارة الإشعارات',
                    description: 'ضبط قواعد الإشعارات والتنبيهات.',
                    icon: Bell,
                    permission: 'manage-notification-settings',
                    keywords: ['إعدادات الإشعارات'],
                    priority: 4,
                },
                {
                    group: 'admin',
                    routeName: 'settings.print',
                    href: route('settings.print'),
                    label: 'إعدادات الطباعة والنظام',
                    description: 'إعدادات الطباعة والشعار وخيارات النظام.',
                    icon: Printer,
                    permission: 'manage-settings',
                    keywords: ['إعدادات', 'الطباعة', 'النظام'],
                    priority: 5,
                },
                {
                    group: 'admin',
                    routeName: 'backup.index',
                    href: route('backup.index'),
                    label: 'النسخ الاحتياطي',
                    description: 'إنشاء النسخ الاحتياطية واستعادتها.',
                    icon: HardDrive,
                    permission: 'manage-backup',
                    keywords: ['نسخة احتياطية', 'backup'],
                    priority: 6,
                },
                {
                    group: 'admin',
                    routeName: 'activity-log.*',
                    href: route('activity-log.index'),
                    label: 'سجل النشاط',
                    description: 'متابعة حركة المستخدمين والعمليات.',
                    icon: Activity,
                    permission: 'view-activity-logs',
                    keywords: ['activity', 'log', 'الأحداث'],
                    priority: 7,
                },
            ],
        },
        {
            key: 'reports',
            title: 'التقارير والروابط الثانوية',
            description: 'صفحات فرعية وتقارير مساندة للوصول السريع.',
            icon: AlertTriangle,
            showInSidebar: false,
            items: [
                {
                    group: 'reports',
                    routeName: 'dashboard.full-force',
                    href: route('dashboard.full-force'),
                    label: 'القوة كاملة',
                    description: 'عرض القوة الحالية بالكامل.',
                    icon: Users,
                    permission: 'view-personnel',
                    keywords: ['القوة', 'القوة الكاملة'],
                    priority: 1,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'dashboard.drivers',
                    href: route('dashboard.drivers'),
                    label: 'السائقون',
                    description: 'عرض السائقين والرخص المرتبطة بهم.',
                    icon: Car,
                    permission: 'view-personnel',
                    keywords: ['سائقين', 'رخص'],
                    priority: 2,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'dashboard.evaluation',
                    href: route('dashboard.evaluation'),
                    label: 'التقييم',
                    description: 'متابعة المستحقين للتقييم السنوي.',
                    icon: ClipboardList,
                    permission: 'view-ledgers',
                    keywords: ['تقييم', 'استحقاق'],
                    priority: 3,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'dashboard.leaves',
                    href: route('dashboard.leaves'),
                    label: 'إجازات اليوم',
                    description: 'عرض موقف الإجازات اليومية المجمع.',
                    icon: Calendar,
                    permission: 'view-dashboard',
                    keywords: ['موقف الإجازات', 'اليوم'],
                    priority: 4,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'dashboard.penalties',
                    href: route('dashboard.penalties'),
                    label: 'الجزاءات',
                    description: 'عرض الجزاءات الصغرى والكبرى.',
                    icon: AlertTriangle,
                    permission: 'view-dashboard',
                    keywords: ['جزاءات', 'عقوبات'],
                    priority: 5,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'dashboard.weapons-ban',
                    href: route('dashboard.weapons-ban'),
                    label: 'ممنوعين من السلاح',
                    description: 'متابعة قوائم منع حمل السلاح.',
                    icon: ShieldAlert,
                    permission: 'view-dashboard',
                    keywords: ['سلاح', 'منع'],
                    priority: 6,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'reports.medical',
                    href: route('reports.medical'),
                    label: 'المعاملين بقرارات طبية',
                    description: 'عرض المعاملين بقرارات طبية النشطة.',
                    icon: Activity,
                    permission: 'view-ledgers',
                    keywords: ['قرارات طبية', 'طبي'],
                    priority: 7,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'reports.incentive',
                    href: route('reports.incentive'),
                    label: 'العلاوات التشجيعية',
                    description: 'الوصول لتقرير العلاوات التشجيعية.',
                    icon: Award,
                    permission: 'view-ledgers',
                    keywords: ['علاوات', 'تشجيعية'],
                    priority: 8,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'reports.alimony',
                    href: route('reports.alimony'),
                    label: 'تقرير النفقة',
                    description: 'عرض تقارير النفقة المرتبطة بالأفراد.',
                    icon: Banknote,
                    permission: 'view-ledgers',
                    keywords: ['نفقة', 'مالية'],
                    priority: 9,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'reports.disease',
                    href: route('reports.disease'),
                    label: 'تقرير المرضى',
                    description: 'عرض تقارير الإبلاغ بالمرض.',
                    icon: Stethoscope,
                    permission: 'view-ledgers',
                    keywords: ['مرضى', 'مرض'],
                    priority: 10,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'reports.complaints',
                    href: route('reports.complaints'),
                    label: 'الشكاوى',
                    description: 'عرض سجل الشكاوى والمتابعات.',
                    icon: MessageSquareWarning,
                    permission: 'view-ledgers',
                    keywords: ['شكاوى', 'متابعة'],
                    priority: 11,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'reports.judicial',
                    href: route('reports.judicial'),
                    label: 'الأحكام القضائية',
                    description: 'الوصول لمتابعة الأحكام القضائية.',
                    icon: Gavel,
                    permission: 'view-ledgers',
                    keywords: ['أحكام', 'قضائية'],
                    priority: 12,
                    showInSidebar: false,
                },
                {
                    group: 'reports',
                    routeName: 'dashboard.distribution.report',
                    href: route('dashboard.distribution.report'),
                    label: 'توزيع القوة',
                    description: 'تقرير توزيع القوة على الأقسام.',
                    icon: FileText,
                    permission: 'view-dashboard',
                    keywords: ['توزيع', 'القوة'],
                    priority: 13,
                    showInSidebar: false,
                },
            ],
        },
    ];

    return groups.map((group) => ({
        ...group,
        items: group.items.map((item) => ({
            ...item,
            dashboardPermission:
                item.dashboardPermission ??
                getDashboardPermissionForItemKey(item.dashboardItemKey ?? item.routeName) ??
                undefined,
        })),
    }));
}

export function filterDashboardNavigationGroups(
    groups: DashboardNavigationGroup[],
    hasAnyPermission: (permissions: string[]) => boolean,
    surface: DashboardNavigationSurface,
): DashboardNavigationGroup[] {
    return groups
        .filter((group) => (surface === 'sidebar' ? group.showInSidebar !== false : group.showInHub !== false))
        .map((group) => ({
            ...group,
            items: [...group.items]
                .filter((item) => (surface === 'sidebar' ? item.showInSidebar !== false : item.showInHub !== false))
                .filter((item) => hasCompatibleDashboardPermission(item, hasAnyPermission))
                .sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999)),
        }))
        .filter((group) => group.items.length > 0);
}

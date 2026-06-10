import {
    DashboardPersonnelStatistics,
    type DashboardPersonnelStatisticsClassNames,
} from '@/components/DashboardPersonnelStatistics';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { usePermissions } from '@/hooks/usePermissions';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import {
    dashboardNavigationGroupStyles,
    filterDashboardNavigationGroups,
    getDashboardNavigationGroups,
    type DashboardNavigationGroup,
    type DashboardNavigationGroupKey,
    type DashboardNavigationItem,
} from '@/lib/dashboard-navigation';
import {
    buildDashboardPermission,
    hasCompatibleDashboardPermission,
    type DashboardTestPermissionCardSlug,
} from '@/lib/dashboard-test-permissions';
import { toArabicNumerals } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    Activity,
    Award,
    BookOpen,
    Calendar,
    ChevronLeft,
    EyeOff,
    FileText,
    Globe,
    GraduationCap,
    Loader2,
    Pill,
    Repeat,
    Search,
    ShieldAlert,
    Sparkles,
    TrendingUp,
    Users,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { route } from 'ziggy-js';

function SectionJumpButton({
    group,
    onSelect,
}: {
    group: DashboardNavigationGroup;
    onSelect: (groupKey: DashboardNavigationGroupKey) => void;
}) {
    const styles = dashboardNavigationGroupStyles[group.key];

    return (
        <button
            type="button"
            onClick={() => onSelect(group.key)}
            className={`flex items-center gap-2 rounded-full border bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:shadow-sm ${styles.hubBorderClass}`}
        >
            <span>{group.title}</span>
            <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${styles.hubBadgeClass}`}
            >
                {toArabicNumerals(group.items.length)}
            </span>
        </button>
    );
}

function QuickLaunchButton({
    item,
    group,
    unreadCount,
}: {
    item: DashboardNavigationItem;
    group: DashboardNavigationGroup;
    unreadCount: number;
}) {
    const Icon = item.icon;
    const styles = dashboardNavigationGroupStyles[group.key];
    const shouldShowUnread =
        item.routeName === 'notifications' && unreadCount > 0;

    return (
        <button
            type="button"
            onClick={() => router.visit(item.href)}
            className="group flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-right transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm"
        >
            <div className="flex flex-1 items-center justify-start gap-3">
                <div className={`rounded-xl p-2.5 ${styles.hubIconBgClass}`}>
                    <Icon className={`h-4 w-4 ${styles.hubIconClass}`} />
                </div>

                <div className="min-w-0 text-right">
                    <div className="flex items-center justify-start gap-2">
                        <p className="truncate text-lg font-bold text-slate-900">
                            {item.label}
                        </p>
                        {shouldShowUnread ? (
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                {toArabicNumerals(unreadCount)}
                            </span>
                        ) : (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                                سريع
                            </span>
                        )}
                    </div>
                    <p className="mt-1 line-clamp-1 hidden text-[11px] leading-5 text-slate-500 sm:block">
                        {item.description}
                    </p>
                </div>
            </div>

            <ChevronLeft className="h-4 w-4 flex-shrink-0 text-slate-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-slate-600" />
        </button>
    );
}

function NavigationTile({
    item,
    group: _group,
    unreadCount,
}: {
    item: DashboardNavigationItem;
    group: DashboardNavigationGroup;
    unreadCount: number;
}) {
    const Icon = item.icon;
    const shouldShowUnread =
        item.routeName === 'notifications' && unreadCount > 0;
    const popupIconBgClass = premiumGoldCardTheme.iconBg;
    const popupIconColorClass = premiumGoldCardTheme.iconColor;

    return (
        <button
            type="button"
            onClick={() => router.visit(item.href)}
            className={`group flex min-h-[68px] items-center justify-between gap-3 rounded-2xl border bg-white px-3 py-3 text-right transition-all hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-sm ${premiumGoldPopupBorderClass}`}
        >
            <div className="flex flex-1 items-center justify-start gap-3">
                <div className={`rounded-xl p-2.5 ${popupIconBgClass}`}>
                    <Icon className={`h-4 w-4 ${popupIconColorClass}`} />
                </div>

                <div className="min-w-0 text-right">
                    <div className="flex items-center justify-start gap-2">
                        <p className="truncate text-lg font-bold text-slate-900">
                            {item.label}
                        </p>
                        {shouldShowUnread && (
                            <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${premiumGoldPopupBadgeClass}`}
                            >
                                {toArabicNumerals(unreadCount)}
                            </span>
                        )}
                    </div>
                    <p className="mt-1 line-clamp-1 hidden text-[11px] leading-5 text-slate-500 md:block">
                        {item.description}
                    </p>
                </div>
            </div>

            <ChevronLeft className="h-4 w-4 flex-shrink-0 text-slate-300 transition-transform group-hover:-translate-x-0.5 group-hover:text-slate-500" />
        </button>
    );
}

type ExpandedGroupsState = Partial<
    Record<DashboardNavigationGroupKey, boolean>
>;

type PersonnelLookupResult = {
    id: number | string;
    name: string;
    police_number?: string | null;
    rank?: string | null;
    department?: string | null;
    subDepartment?: string | null;
    excel_m?: string | null;
};

function mapExpandedGroups(
    groups: DashboardNavigationGroup[],
    getIsExpanded: (group: DashboardNavigationGroup) => boolean,
): ExpandedGroupsState {
    return groups.reduce<ExpandedGroupsState>((accumulator, group) => {
        accumulator[group.key] = getIsExpanded(group);
        return accumulator;
    }, {});
}

type SpecializedShortcutItem = {
    key: string;
    label: string;
    description: string;
    icon: LucideIcon;
    href?: string;
    countKey?: string;
    permission?: string;
    dashboardPermission?: string;
    children?: SpecializedShortcutItem[];
};

type SpecializedShortcutNavigableItem = SpecializedShortcutItem & {
    href: string;
};

type SpecializedShortcutGroup = {
    key: string;
    title: string;
    description: string;
    icon: LucideIcon;
    borderClass: string;
    iconBgClass: string;
    iconClass: string;
    badgeClass: string;
    items: SpecializedShortcutItem[];
};

type DashboardQuickCard = {
    title: string;
    description: string;
    icon: LucideIcon;
    route: string;
    iconBg: string;
    iconColor: string;
    borderColor: string;
    statValue: number | null;
    statLabel: string | null;
    previewLabels?: string[];
    isDialog?: boolean;
    permission?: string;
    dashboardPermission?: string;
};

const premiumGoldShortcutTheme = {
    borderClass: 'border-[#E7C979]/80',
    iconBgClass:
        'bg-[linear-gradient(135deg,#FFF8D6_0%,#F4DC8A_52%,#D4A63B_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_8px_18px_-12px_rgba(161,114,15,0.55)]',
    iconClass: 'text-[#7A5412]',
    badgeClass:
        'border border-[#E7C979]/70 bg-[linear-gradient(135deg,#FFF4C2_0%,#E8C56A_100%)] text-[#7A5412]',
} as const;

const premiumGoldCardTheme = {
    iconBg: 'bg-[linear-gradient(135deg,#FFF8D6_0%,#F4DC8A_52%,#D4A63B_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_10px_22px_-14px_rgba(161,114,15,0.55)]',
    iconColor: 'text-[#7A5412]',
    borderColor: 'border-[#E7C979]/90',
} as const;

const dashboardStatisticsClassNames = {
    chartCard:
        'overflow-hidden rounded-[28px] border border-emerald-200/80 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.10),rgba(255,255,255,0.98)_58%)] shadow-[0_18px_45px_-32px_rgba(16,185,129,0.28)]',
    detailsCard:
        'overflow-hidden rounded-[28px] border border-cyan-200/80 bg-[radial-gradient(circle_at_top,rgba(6,182,212,0.08),rgba(255,255,255,0.98)_58%)] shadow-[0_18px_45px_-32px_rgba(6,182,212,0.22)]',
    header: 'border-b border-slate-200/80 bg-[linear-gradient(135deg,rgba(236,253,245,0.96)_0%,rgba(239,246,255,0.92)_52%,rgba(255,255,255,0.96)_100%)]',
    chartTitle: 'text-slate-900',
    detailsTitle: 'text-slate-900',
    chartIconWrapper:
        'rounded-xl bg-emerald-100/90 p-2 ring-1 ring-emerald-200 shadow-sm',
    detailsIconWrapper:
        'rounded-xl bg-cyan-100/90 p-2 ring-1 ring-cyan-200 shadow-sm',
    chartIcon: 'text-emerald-600',
    detailsIcon: 'text-cyan-600',
    printButton:
        'border-emerald-200 bg-white/80 text-emerald-700 hover:bg-emerald-50',
    donutTrack: 'stroke-slate-200 dark:stroke-slate-700',
    totalLabel: 'text-emerald-700',
    totalValue: 'text-emerald-600',
    totalUnit: 'text-slate-500',
    actualPresentCard:
        'border-green-300 bg-[linear-gradient(135deg,rgba(240,253,244,0.98)_0%,rgba(255,255,255,0.98)_100%)]',
    actualPresentIconWrapper:
        'bg-green-100 text-green-600 ring-1 ring-green-200 dark:bg-green-900/30',
    actualPresentIcon: 'text-green-600 dark:text-green-400',
    actualPresentValue: 'text-green-600 dark:text-green-400',
    actualPresentBadge:
        'border border-green-200 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    outsideCard:
        'border-cyan-300 bg-[linear-gradient(135deg,rgba(236,254,255,0.98)_0%,rgba(255,255,255,0.98)_100%)]',
    outsideIconWrapper:
        'bg-cyan-100 text-cyan-600 ring-1 ring-cyan-200 dark:bg-cyan-900/30',
    outsideIcon: 'text-cyan-600 dark:text-cyan-400',
    outsideValue: 'text-cyan-600 dark:text-cyan-400',
    outsideBadge:
        'border border-cyan-200 bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
    statisticCard:
        'border-slate-200 bg-white/92 hover:border-slate-300 hover:bg-white',
    statisticLabel: 'text-slate-700 dark:text-slate-200',
    statisticValue: 'text-slate-900 dark:text-white',
    statisticPercentage: 'text-slate-500 dark:text-slate-400',
} satisfies DashboardPersonnelStatisticsClassNames;

const premiumGoldPopupBorderClass =
    'border-[#E7C979]/70 hover:border-[#D4A63B]/80';
const premiumGoldPopupBadgeClass =
    'border border-[#E7C979]/70 bg-[linear-gradient(135deg,#FFF4C2_0%,#E8C56A_100%)] text-[#7A5412]';

function applyDashboardPermissionToShortcutItems(
    cardSlug: DashboardTestPermissionCardSlug,
    items: SpecializedShortcutItem[],
): SpecializedShortcutItem[] {
    return items.map((item) => ({
        ...item,
        dashboardPermission: item.dashboardPermission || (item.href
            ? buildDashboardPermission(cardSlug, item.key)
            : item.dashboardPermission),
        children: item.children
            ? applyDashboardPermissionToShortcutItems(cardSlug, item.children)
            : undefined,
    }));
}

function applyDashboardPermissionToShortcutGroups(
    cardSlug: DashboardTestPermissionCardSlug,
    groups: SpecializedShortcutGroup[],
): SpecializedShortcutGroup[] {
    return groups.map((group) => ({
        ...group,
        items: applyDashboardPermissionToShortcutItems(cardSlug, group.items),
    }));
}

function getGeneralShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups('general', [
        {
            key: 'general-military-cards',
            title: 'البطاقات العسكرية',
            description: 'الوصول المباشر لدفاتر البطاقات العسكرية.',
            icon: BookOpen,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'military-cards-ledger',
                    label: 'البطاقات العسكرية',
                    description:
                        'متابعة استخراج وتسليم البطاقات العسكرية للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'military-cards-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'general-budget-ledgers',
            title: 'الميزانية',
            description:
                'الوصول السريع لدفاتر الرواتب الإضافية المرتبطة بالميزانية.',
            icon: FileText,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'additional-salaries-ledger',
                    label: 'قيد الرواتب الإضافية',
                    description: 'متابعة الرواتب الإضافية للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'additional-salaries-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'professionals-additional-salaries-ledger',
                    label: 'الرواتب الإضافية للمهنيين',
                    description: 'متابعة الرواتب الإضافية للمهنيين.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'professionals-additional-salaries-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'general-drivers-and-conscripts',
            title: 'السائقين والمجندين',
            description:
                'دفاتر السائقين والمجندين المرتبطة بالعمل بهيئة الشرطة.',
            icon: Users,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'conscripts-police-applications-ledger',
                    label: 'المجندين الراغبين للعمل بهيئة الشرطة',
                    description:
                        'تسجيل ومتابعة طلبات المجندين الراغبين للعمل بهيئة الشرطة.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'conscripts-police-applications-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'drivers-booklets-delivery-ledger',
                    label: 'تسليم كراسات السائقين افراد',
                    description: 'متابعة تسليم كراسات السائقين للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'drivers-booklets-delivery-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'drivers-ledger',
                    label: 'الأفــــــــــــراد الســــــائقين',
                    description: 'متابعة بيانات الأفراد السائقين.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'drivers-ledger' }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'general-outgoing',
            title: 'الصادر والوارد',
            description: 'الوصول المباشر لدفاتر الصادر والوارد.',
            icon: FileText,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'outgoing-mail-ledger',
                    label: 'الصــــــــــادر',
                    description: 'تسجيل ومتابعة الخطابات الصادرة.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'outgoing-mail-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'incoming-mail-ledger',
                    label: 'الــــــــــوارد',
                    description: 'تسجيل ومتابعة الخطابات الواردة.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'incoming-mail-ledger' }),
                    permission: 'view-ledgers',
                },
            ],
        },
    ]);
}

function getSpecializedShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups('specialized', [
        {
            key: 'secret-reports',
            title: 'التقارير السرية',
            description:
                'الوصول المباشر لدفاتر التقارير السرية والتظلمات المرتبطة بها.',
            icon: EyeOff,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'secret-reports-appeal-ledger',
                    label: 'التظلم من التقارير السرية',
                    description: 'متابعة التظلمات ونتائجها داخل دفتر مستقل.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'secret-reports-appeal-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'secret-reports-ledger',
                    label: 'التقاريــــــــــر السريــــــــــــة',
                    description: 'عرض وإدارة درجات التقارير السرية السنوية.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'secret-reports-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'evaluation-summary',
                    label: 'ملخص التقييم',
                    description: 'عرض وإدارة درجات التقارير السرية السنوية.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'evaluation-summary' }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'promotions',
            title: 'الترقيات',
            description: 'دفاتر وسجل الترقيات مع مسارات التأهيل للدرجة الأعلى.',
            icon: TrendingUp,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'postponed-promotions-ledger',
                    label: 'الافراد المؤجلة ترقيتهم',
                    description: 'متابعة المؤجلين وأسباب تأجيل الترقية.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'postponed-promotions-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'promotions.index',
                    label: 'سجل الترقيات',
                    description: 'نظام الترقيات الذكي مع سجل الترقية الحالي.',
                    icon: TrendingUp,
                    href: route('promotions.index'),
                    permission: 'view-ledgers',
                },
                {
                    key: 'promotion-training-groups',
                    label: 'التأهيل للترقي للدرجة الأعلى',
                    description: 'دفاتر المرشحين وفرق التأهيل الخاصة بالترقي.',
                    icon: BookOpen,
                    children: [
                        {
                            key: 'assistants-candidates-ledger',
                            label: 'الأفراد المرشحين لكادر الأمناء',
                            description: 'قيد الأفراد المرشحين لكادر الأمناء.',
                            icon: BookOpen,
                            href: route('ledgers.view', {
                                id: 'assistants-candidates-ledger',
                            }),
                            permission: 'view-ledgers',
                        },
                        {
                            key: 'officers-candidates-ledger',
                            label: 'الامناء المرشحين لكادر الضباط',
                            description: 'قيد الأمناء المرشحين لكادر الضباط.',
                            icon: BookOpen,
                            href: route('ledgers.view', {
                                id: 'officers-candidates-ledger',
                            }),
                            permission: 'view-ledgers',
                        },
                        {
                            key: 'promotion-training-groups-ledger',
                            label: 'فرق التأهيل للترقي',
                            description: 'متابعة فرق وبرامج التأهيل للترقي.',
                            icon: BookOpen,
                            href: route('ledgers.view', {
                                id: 'promotion-training-groups-ledger',
                            }),
                            permission: 'view-ledgers',
                        },
                    ],
                },
            ],
        },
        {
            key: 'bonuses',
            title: 'العلاوات',
            description:
                'دفاتر العلاوات الرئيسية والتشجيعية والحالات المحرومة.',
            icon: Award,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'bonuses-register-ledger',
                    label: 'العــــــلاوات',
                    description: 'قيد ومراجعة العلاوات الممنوحة للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'bonuses-register-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'incentive-bonuses-ledger',
                    label: 'العـــلاوات التشجيعيــــة',
                    description: 'متابعة سجل العلاوات التشجيعية مباشرة.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'incentive-bonuses-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'deprived-periodic-bonuses-ledger',
                    label: 'المحــــرومين من العـــــلاوات الــــــدورية',
                    description:
                        'حصر ومتابعة الأفراد المحرومين من العلاوات الدورية.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'deprived-periodic-bonuses-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
    ]);
}

function getSecondarySpecializedShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups('secondary', [
        {
            key: 'transfers',
            title: 'التنقلات',
            description: 'دفتر التنقلات العامة والداخلية',
            icon: Repeat,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'external-departments-transfers-ledger',
                    label: 'التنقلات الخارجية',
                    description: 'التنقلات الخارجية',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'external-departments-transfers-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'internal-transfers-ledger',
                    label: 'التنقلات الداخلية',
                    description: 'التنقلات الداخلية',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'internal-transfers-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'external-delegation-ledger',
                    label: 'الندب الخارجي',
                    description: 'الندب الخارجي',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'external-delegation-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'internal-delegation-ledger',
                    label: 'الندب الداخلي',
                    description: 'الندب الداخلي',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'internal-delegation-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'universities',
            title: 'الانتساب للجامعات',
            description: 'الانتساب للجامعات',
            icon: GraduationCap,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'university-enrollment-ledger',
                    label: 'الانتساب للجامعات',
                    description: 'سجل الأفراد المنتسبين للجامعات والمعاهد',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'university-enrollment-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'high-qualifications-ledger',
                    label: 'الحاصلين علي مؤهلات عليا',
                    description: 'سجل الأفراد الحاصلين علي مؤهلات عليا',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'high-qualifications-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'peacekeeping',
            title: 'مأموريات وحفظ السلام والخارجيه',
            description: 'سجل قوات حفظ السلام والبعثات',
            icon: Globe,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'peacekeeping-mission-ledger',
                    label: 'مأموريات حفظ السلام',
                    description: 'سجل قوات حفظ السلام خارج البلاد',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'peacekeeping-mission-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'external-mission-ledger',
                    label: 'المأموريات الخارجية',
                    description: 'المأموريات الخارجية',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'external-mission-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'internal-mission-ledger',
                    label: 'المأموريات الداخلية',
                    description: 'المأموريات الداخلية',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'internal-mission-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'daily-mission-ledger',
                    label: 'المأموريات اليومية',
                    description: 'المأموريات اليومية',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'daily-mission-ledger' }),
                    permission: 'view-ledgers',
                },
            ],
        },
    ]);
}

function getTeamsShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups('teams', [
        {
            key: 'teams-general',
            title: 'الفرق',
            description: 'إدارة وتوزيع الفرق',
            icon: Users,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'teams.index',
                    label: 'إدارة الفرق',
                    description: 'شاشة إدارة وتوزيع الفرق.',
                    icon: Users,
                    href: route('teams.index'),
                    permission: 'view-teams',
                },
            ],
        },
        {
            key: 'cultural-parade',
            title: 'الطابور الثقافي',
            description: 'إدارة الطابور وإدخالاته',
            icon: BookOpen,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'cultural-parade.index',
                    label: 'الطابور الثقافي',
                    description: 'إدارة الطابور الثقافي اليومي.',
                    icon: BookOpen,
                    href: route('cultural-parade.index'),
                    permission: 'view-cultural-parade',
                },
            ],
        },
        {
            key: 'training-teams-ledgers',
            title: 'الفرق التدريبية',
            description: 'الفرق والدورات',
            icon: BookOpen,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'teams.periodic-training-report',
                    label: 'تقرير الفئات الثلاث',
                    description:
                        'تقرير موحد للفئة الأولى والثانية والثالثة وكبار السن.',
                    icon: FileText,
                    href: route('teams.periodic-training-report'),
                    permission: 'view-teams',
                },
                {
                    key: 'general-periodic-training-category-one-ledger',
                    label: 'الفئة الأولى',
                    description: 'سجل حصر الأفراد التدريب الدوري العام.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'general-periodic-training-category-one-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'general-periodic-training-category-two-ledger',
                    label: 'الفئة الثانية',
                    description: 'سجل حصر الأفراد التدريب الدوري العام.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'general-periodic-training-category-two-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'general-periodic-training-category-three-ledger',
                    label: 'الفئة الثالثة وكبار السن',
                    description: 'حصر الأفراد تدريب دوري.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'general-periodic-training-category-three-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'periodic-training-completion-ledger',
                    label: 'إتمام التدريب الدوري والتكراري',
                    description:
                        'سجل حصر الأفراد الذين أتموا التدريب الدوري العام والتكراري.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'periodic-training-completion-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'specialized-training-courses-ledger',
                    label: 'الفرق التخصصية',
                    description: 'الحاصلين على فرق تخصصية.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'specialized-training-courses-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'teams-inventory',
            title: 'حصر الفرق التعليمية',
            description: 'التقارير الخاصة بحصر الفرق',
            icon: FileText,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'educational-teams-soldiers-ledger',
                    label: 'حصر الفرق التعليمية (جنود)',
                    description: 'سجل حصر الفرق التعليمية للجنود.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'educational-teams-soldiers-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'educational-teams-officers-ledger',
                    label: 'حصر الفرق التعليمية (صف)',
                    description: 'سجل حصر الفرق التعليمية للصف.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'educational-teams-officers-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'educational-teams-assistants-ledger',
                    label: 'حصر الفرق التعليمية (أمناء ومساعدين)',
                    description: 'سجل حصر الفرق التعليمية للأمناء والمساعدين.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'educational-teams-assistants-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
    ]);
}

function getSickShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups('sick', [
        {
            key: 'medical-affairs',
            title: 'الشئون الطبية',
            description: 'السجلات والإجراءات الطبية',
            icon: Activity,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'disease-reporting-ledger',
                    label: 'الإبلاغ بالمرضى',
                    description: 'تسجيل ومتابعة الإبلاغ عن مرضى الأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'disease-reporting-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'medical-decisions-ledger',
                    label: 'القرارات الطبية',
                    description:
                        'تسجيل ومتابعة الأفراد العاملين بالقرارات الطبية.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'medical-decisions-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'work-injuries-ledger',
                    label: 'إصابات العمل',
                    description: 'تسجيل ومتابعة إصابات العمل للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'work-injuries-ledger' }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'weapon-banned',
            title: 'الممنوعين من حمل السلاح',
            description: 'حصر الممنوعين من السلاح طبياً، جنائياً وسياسياً',
            icon: ShieldAlert,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'weapons-ban-medical-ledger',
                    label: 'ممنوع من حمل السلاح (طبي)',
                    description: 'عرض كشوف الممنوعين من السلاح طبياً.',
                    icon: ShieldAlert,
                    href: route('ledgers.view', {
                        id: 'weapons-ban-medical-ledger',
                    }),
                    permission: 'view-dashboard',
                },
                {
                    key: 'weapons-ban-criminal-ledger',
                    label: 'ممنوع من حمل السلاح (جنائي)',
                    description: 'عرض كشوف الممنوعين من السلاح جنائياً.',
                    icon: ShieldAlert,
                    href: route('ledgers.view', {
                        id: 'weapons-ban-criminal-ledger',
                    }),
                    permission: 'view-dashboard',
                },
                {
                    key: 'weapons-ban-political-ledger',
                    label: 'ممنوع من حمل السلاح (سياسي)',
                    description: 'عرض كشوف الممنوعين من السلاح سياسياً.',
                    icon: ShieldAlert,
                    href: route('ledgers.view', {
                        id: 'weapons-ban-political-ledger',
                    }),
                    permission: 'view-dashboard',
                },
            ],
        },
        {
            key: 'sick-leaves',
            title: 'الاجازات مرضي',
            description: 'إدارة الاجازات المرضية',
            icon: Pill,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'sick-leave-ledger',
                    label: ' الاجازات المرضي',
                    description: 'سجل حصر الاجازات المرضية.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'sick-leave-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'medical-active-report',
                    label: 'المرضى الحاليين',
                    description: 'تقرير الحالات المرضية النشطة.',
                    icon: Activity,
                    href: route('reports.medical'),
                    permission: 'view-ledgers',
                },
            ],
        },
    ]);
}

function getServiceTerminationShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups('service-termination', [
        {
            key: 'service-termination',
            title: 'إنهاء الخدمة',
            description:
                'دفاتر إنهاء الخدمة بمختلف الأسباب والإجراءات المرتبطة بها.',
            icon: FileText,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'service-termination-ledger',
                    label: 'النقل لوظيفة مدنية وعدم اللياقة الطبية',
                    description:
                        'دفتر إنهاء الخدمة للنقل لوظيفة مدنية وعدم اللياقة الطبية.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'service-termination-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'service-termination-retirement-ledger',
                    label: 'بلوغ السن القانوني وأسباب أخرى',
                    description:
                        'دفتر إنهاء الخدمة لبلوغ السن القانوني وأسباب أخرى.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'service-termination-retirement-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'service-termination-death-ledger',
                    label: 'الوفاة والإصابة والاستشهاد',
                    description:
                        'دفتر إنهاء الخدمة للوفاة والوفاة الإصابية والاستشهاد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'service-termination-death-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'service-termination-absence-ledger',
                    label: 'الانقطاع عن العمل',
                    description: 'دفتر إنهاء الخدمة بسبب الانقطاع عن العمل.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'service-termination-absence-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'service-termination-resignation-ledger',
                    label: 'الاستقالة',
                    description: 'دفتر إنهاء الخدمة للأفراد بسبب الاستقالة.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'service-termination-resignation-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'service-termination-evaluation-ledger',
                    label: 'إنهاء الخدمة للتقييم',
                    description:
                        'دفتر إنهاء الخدمة للتقييم مع بيانات المعاش والخدمة الفعلية.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'service-termination-evaluation-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'pensions',
            title: 'المعاشات',
            description: 'دفاتر المعاشات والمنهي خدمتهم وإرسال ملفاتهم.',
            icon: Award,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'pensions-register-ledger',
                    label: 'دفتر قيد أفراد المعاشات والمنهي خدمتهم',
                    description: 'متابعة قيد أفراد المعاشات والمنهي خدمتهم.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'pensions-register-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
    ]);
}

function getDeviantsAndSecretMonitoringShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups(
        'deviants-secret-monitoring',
        [
            {
                key: 'deviants-affairs-follow-up',
                title: 'شئون المنحرفين',
                description:
                    'دفاتر المتابعة والانضباط والشكاوى والقضايا المرتبطة بشئون المنحرفين.',
                icon: ShieldAlert,
                ...premiumGoldShortcutTheme,
                items: [
                    {
                        key: 'suspended-personnel-ledger',
                        label: 'الموقوفين عن العمل',
                        description:
                            'دفتر قيد الموقوفين عن العمل وإجراءات الوقف.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'suspended-personnel-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'absent-personnel-ledger',
                        label: 'المنقطعين عن العمل',
                        description: 'دفتر قيد الأفراد المنقطعين عن العمل.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'absent-personnel-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'reserve-transfer-ledger',
                        label: 'المحالين للاحتياط',
                        description: 'دفتر المحالين للاحتياط وقرارات النقل.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'reserve-transfer-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    // {
                    //     key: 'complaints-ledger',
                    //     label: 'الشكاوى',
                    //     description: 'دفتر قيد الشكاوى ومتابعة بياناتها.',
                    //     icon: BookOpen,
                    //     href: route('ledgers.view', { id: 'complaints-ledger' }),
                    //     permission: 'view-ledgers',
                    // },
                    {
                        key: 'judicial-follow-up-ledger',
                        label: 'المتابعة القضائية',
                        description:
                            'دفتر المتابعة القضائية في الدعاوى الجنائية والمدنية.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'judicial-follow-up-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                ],
            },
            {
                key: 'penalties-ledgers-shortcuts',
                title: 'الجزاءات ومحوها',
                description:
                    'دفاتر الجزاءات ومحوها كما تظهر في صفحة تصنيف الدفاتر.',
                icon: ShieldAlert,
                ...premiumGoldShortcutTheme,
                items: [
                    {
                        key: 'minor-penalties-ledger',
                        label: ' الجزاءات الصغرى',
                        description: 'تسجيل ومتابعة الجزاءات الصغرى للأفراد.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'minor-penalties-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'major-penalties-ledger',
                        label: ' الجزاءات الكبرى',
                        description: 'تسجيل ومتابعة الجزاءات الكبرى للأفراد.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'major-penalties-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'penalties-clearance-ledger',
                        label: ' محو الجزاءات الإدارية',
                        description: 'متابعة قرارات محو الجزاءات الإدارية.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'penalties-clearance-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'financial-deduction-ledger',
                        label: ' الخصم المالي',
                        description:
                            'تسجيل الخصومات المالية والجزاءات الموقعة على الأفراد.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'financial-deduction-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'memorandum-census-ledger',
                        label: ' حصر المذكرات',
                        description: 'تسجيل ومتابعة حصر المذكرات.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'memorandum-census-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                ],
            },
            {
                key: 'deviants-affairs-restrictions',
                title: 'قيود وإجراءات',
                description: 'دفاتر المنع المالي والإداري ومنع حمل السلاح.',
                icon: FileText,
                ...premiumGoldShortcutTheme,
                items: [
                    {
                        key: 'alimony-ledger',
                        label: 'النفقة الشرعية',
                        description:
                            'دفتر النفقة الشرعية ومتابعة الأحكام والمستحقين.',
                        icon: BookOpen,
                        href: route('ledgers.view', { id: 'alimony-ledger' }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'monthly-installments-ledger',
                        label: 'القروض والأقساط',
                        description: 'دفتر القروض والأقساط المستحقة للأفراد.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'monthly-installments-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'reports.complaints',
                        label: ' الشكاوى',
                        description:
                            'عرض ومتابعة دفتر الشكاوى من الصفحة المتخصصة.',
                        icon: BookOpen,
                        href: route('reports.complaints'),
                        countKey: 'complaints-ledger',
                        permission: 'view-ledgers',
                    },
                    {
                        key: 'disciplinary-cases-register-ledger',
                        label: 'قيد الدعاوى التأديبية',
                        description:
                            'مسلسل قيد الدعاوى التأديبية الابتدائية وبيانات الإحالة والقيد.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'disciplinary-cases-register-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                ],
            },
            {
                key: 'secret-monitoring-shortcuts',
                title: 'الملاحظة السرية',
                description:
                    'الوصول إلى شاشة الملاحظة السرية ودفتر القيد المرتبط بها.',
                icon: EyeOff,
                ...premiumGoldShortcutTheme,
                items: [
                    {
                        key: 'secret-monitoring.index',
                        label: 'شاشة الملاحظة السرية',
                        description:
                            'متابعة الأفراد الموضوعين تحت الملاحظة السرية من الشاشة المخصصة.',
                        icon: EyeOff,
                        href: route('secret-monitoring.index'),
                        permission: 'view-secret-monitoring',
                    },
                    {
                        key: 'secret-observation-ledger',
                        label: ' الملاحظة السرية',
                        description:
                            'دفتر قيد الأفراد الموضوعين تحت الملاحظة السرية.',
                        icon: BookOpen,
                        href: route('ledgers.view', {
                            id: 'secret-observation-ledger',
                        }),
                        permission: 'view-ledgers',
                    },
                ],
            },
        ],
    );
}

function getAppointmentAndEvaluationsShortcutGroups(): SpecializedShortcutGroup[] {
    return applyDashboardPermissionToShortcutGroups('appointment-evaluations', [
        {
            key: 'appointment-confirmation-replacement',
            title: 'التعيين والتثبيت والإحلال',
            description:
                'دفاتر التعيين والتثبيت والإحلال والاختبار المرتبطة بها.',
            icon: FileText,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'appointment-confirmation-service-ledger',
                    label: 'التعيين والتثبيت بالخدمة',
                    description:
                        'متابعة قرارات التعيين والتثبيت بالخدمة للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'appointment-confirmation-service-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'probation-period-ledger',
                    label: 'الموضوعين تحت الاختبار والمرجأ تثبيتهم',
                    description:
                        'متابعة الأفراد الموضوعين تحت الاختبار أو المرجأ تثبيتهم.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'probation-period-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'police-sergeants-replacement-ledger',
                    label: 'الإحلال محل السادة الضباط',
                    description:
                        'دفتر حصر أمناء الشرطة الصادر لهم قرار بالإحلال محل السادة الضباط.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'police-sergeants-replacement-ledger',
                    }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'officers-delegated-work-ledger',
                    label: 'الأمناء المسند إليهم بعض أعمال السادة الضباط',
                    description:
                        'تسجيل ومتابعة الأمناء المسند إليهم بعض أعمال السادة الضباط.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'officers-delegated-work-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'evaluations-shortcuts',
            title: 'التقييمات',
            description: 'الوصول المباشر لصفحات وتقارير ودفاتر التقييمات.',
            icon: Award,
            ...premiumGoldShortcutTheme,
            items: [
                {
                    key: 'dashboard.evaluation',
                    label: 'المستحقون للتقييم',
                    description: 'تقرير المستحقين للتقييم السنوي.',
                    icon: FileText,
                    href: route('dashboard.evaluation'),
                    permission: 'view-dashboard',
                },
                {
                    key: 'dashboard.evaluation-summary',
                    label: 'ملخص التقييمات',
                    description: 'عرض آخر ثلاث سنوات من التقييمات لكل الأفراد.',
                    icon: FileText,
                    href: route('dashboard.evaluation-summary'),
                    permission: 'view-dashboard',
                },
                // {
                //     key: 'secret-reports-ledger',
                //     label: 'دفتر التقارير السرية',
                //     description: 'متابعة درجات التقارير السرية السنوية.',
                //     icon: BookOpen,
                //     href: route('ledgers.view', { id: 'secret-reports-ledger' }),
                //     permission: 'view-ledgers',
                // },
                {
                    key: 'evaluations-ledger',
                    label: 'التقييمات',
                    description: 'قيد ومتابعة بيانات التقييمات للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'evaluations-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'evaluation-confirmation-ledger',
                    label: 'التقييم والتثبيت',
                    description:
                        'متابعة التقييم والتثبيت للأفراد داخل دفتر واحد.',
                    icon: BookOpen,
                    href: route('ledgers.view', {
                        id: 'evaluation-confirmation-ledger',
                    }),
                    permission: 'view-ledgers',
                },
            ],
        },
    ]);
}

function filterSpecializedShortcutItems(
    items: SpecializedShortcutItem[],
    hasAnyPermission: (permissions: string[]) => boolean,
): SpecializedShortcutItem[] {
    return items.flatMap((item) => {
        if (!hasCompatibleDashboardPermission(item, hasAnyPermission)) {
            return [];
        }

        if (item.children) {
            const children = filterSpecializedShortcutItems(
                item.children,
                hasAnyPermission,
            );

            if (children.length === 0) {
                return [];
            }

            return [{ ...item, children }];
        }

        return [item];
    });
}

function filterSpecializedShortcutGroups(
    groups: SpecializedShortcutGroup[],
    hasAnyPermission: (permissions: string[]) => boolean,
): SpecializedShortcutGroup[] {
    return groups
        .map((group) => ({
            ...group,
            items: filterSpecializedShortcutItems(
                group.items,
                hasAnyPermission,
            ),
        }))
        .filter((group) => group.items.length > 0);
}

function countSpecializedShortcutItems(
    items: SpecializedShortcutItem[],
): number {
    return items.reduce(
        (total, item) =>
            total +
            (item.children ? countSpecializedShortcutItems(item.children) : 1),
        0,
    );
}

function isSpecializedShortcutNavigableItem(
    item: SpecializedShortcutItem,
): item is SpecializedShortcutNavigableItem {
    return typeof item.href === 'string' && item.href.length > 0;
}

function hasSpecializedShortcutChildren(
    item: SpecializedShortcutItem,
): item is SpecializedShortcutItem & { children: SpecializedShortcutItem[] } {
    return Array.isArray(item.children) && item.children.length > 0;
}

function getSpecializedShortcutNavigableItems(
    items: SpecializedShortcutItem[],
): SpecializedShortcutNavigableItem[] {
    return items.flatMap((item) => {
        if (hasSpecializedShortcutChildren(item)) {
            return getSpecializedShortcutNavigableItems(item.children);
        }
        if (isSpecializedShortcutNavigableItem(item)) {
            return [item];
        }
        return [];
    });
}

function SpecializedShortcutGroupCard({
    group,
}: {
    group: SpecializedShortcutGroup;
}) {
    const { ledgers_counts } = usePage<any>().props;
    const Icon = group.icon;
    const navigableItems = getSpecializedShortcutNavigableItems(group.items);
    const popupIconBgClass = premiumGoldCardTheme.iconBg;
    const popupIconColorClass = premiumGoldCardTheme.iconColor;

    return (
        <Card
            className={`gap-0 overflow-hidden border bg-white shadow-sm transition-all ${group.borderClass}`}
        >
            <div className="w-full bg-slate-50/20 px-4 py-5 text-right">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex w-full flex-col items-start justify-start gap-4">
                        <div className="flex items-center gap-2">
                            <div
                                className={`rounded-2xl p-3 shadow-sm ${popupIconBgClass}`}
                            >
                                <Icon
                                    className={`h-6 w-6 ${popupIconColorClass}`}
                                />
                            </div>

                            <div className="flex-1 text-right">
                                <div className="flex items-center justify-start gap-2">
                                    <span className="text-lg font-black text-slate-900">
                                        {group.title}
                                    </span>
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${group.badgeClass}`}
                                    >
                                        {toArabicNumerals(
                                            navigableItems.length,
                                        )}
                                    </span>
                                </div>
                                <p className="mt-1.5 text-xs leading-5 text-slate-500">
                                    {group.description}
                                </p>
                            </div>
                        </div>

                        <div className="mt-2 w-full">
                            <div className="flex w-full flex-col gap-2.5">
                                {navigableItems.map((navigableItem) => {
                                    const countKey =
                                        navigableItem.countKey ??
                                        (navigableItem.href?.includes(
                                            '/ledgers/',
                                        )
                                            ? navigableItem.key
                                            : null);

                                    return (
                                        <button
                                            type="button"
                                            key={`${group.key}-link-${navigableItem.key}`}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                router.visit(
                                                    navigableItem.href,
                                                );
                                            }}
                                            className={`group/btn flex w-full items-center justify-between gap-3 rounded-2xl border bg-white px-3 py-2.5 pr-4 text-[13px] font-bold text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md active:scale-[0.98] ${premiumGoldPopupBorderClass}`}
                                        >
                                            <div className="ml-2 flex flex-1 items-center justify-start gap-3 overflow-hidden">
                                                {countKey && (
                                                    <span
                                                        className={`shrink-0 rounded-full px-2 py-0.5 text-[12px] font-extrabold shadow-sm transition-colors ${premiumGoldPopupBadgeClass}`}
                                                    >
                                                        {toArabicNumerals(
                                                            (ledgers_counts &&
                                                                ledgers_counts[
                                                                countKey
                                                                ]) ||
                                                            0,
                                                        )}
                                                    </span>
                                                )}
                                                <span className="truncate tracking-wide">
                                                    {navigableItem.label}
                                                </span>
                                            </div>
                                            <div className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-colors group-hover/btn:bg-slate-200 group-hover/btn:text-slate-700">
                                                <ChevronLeft className="h-4 w-4 transition-transform group-hover/btn:-translate-x-[3px]" />
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}

export default function DashboardTest() {
    const { can, canAny } = usePermissions();
    const {
        default_department,
        globalNotifications,
        today_leaves_count,
        statistics,
    } = usePage<SharedData>().props;

    const canUsePersonnelLookup =
        can('view-personnel') && can('view-personnel-details');
    const [personnelSearchQuery, setPersonnelSearchQuery] = useState('');
    const deferredPersonnelSearchQuery = useDeferredValue(
        personnelSearchQuery.trim(),
    );
    const [searchFirstNameOnly, setSearchFirstNameOnly] = useState(false);
    const [personnelSearchResults, setPersonnelSearchResults] = useState<
        PersonnelLookupResult[]
    >([]);
    const [isSearchingPersonnel, setIsSearchingPersonnel] = useState(false);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const unreadCount = globalNotifications?.unreadCount ?? 0;
    const searchContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                searchContainerRef.current &&
                !searchContainerRef.current.contains(event.target as Node)
            ) {
                clearPersonnelSearch();
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const navigationGroups = filterDashboardNavigationGroups(
        getDashboardNavigationGroups(),
        canAny,
        'hub',
    );
    const [expandedGroups, setExpandedGroups] = useState<ExpandedGroupsState>(
        () => {
            try {
                const stored = sessionStorage.getItem(
                    'dashboard_expandedGroups',
                );
                if (stored) return JSON.parse(stored);
            } catch (e) { }
            return mapExpandedGroups(navigationGroups, () => false);
        },
    );
    const [isSpecializedSectionExpanded, setIsSpecializedSectionExpanded] =
        useState(
            () =>
                sessionStorage.getItem(
                    'dashboard_isSpecializedSectionExpanded',
                ) === 'true',
        );
    const [isSecondarySectionExpanded, setIsSecondarySectionExpanded] =
        useState(
            () =>
                sessionStorage.getItem(
                    'dashboard_isSecondarySectionExpanded',
                ) === 'true',
        );
    const [isTeamsSectionExpanded, setIsTeamsSectionExpanded] = useState(
        () =>
            sessionStorage.getItem('dashboard_isTeamsSectionExpanded') ===
            'true',
    );
    const [isSickSectionExpanded, setIsSickSectionExpanded] = useState(
        () =>
            sessionStorage.getItem('dashboard_isSickSectionExpanded') ===
            'true',
    );
    const [
        isServiceTerminationSectionExpanded,
        setIsServiceTerminationSectionExpanded,
    ] = useState(
        () =>
            sessionStorage.getItem(
                'dashboard_isServiceTerminationSectionExpanded',
            ) === 'true',
    );
    const [isDeviantsSectionExpanded, setIsDeviantsSectionExpanded] = useState(
        () =>
            sessionStorage.getItem('dashboard_isDeviantsSectionExpanded') ===
            'true',
    );
    const [
        isAppointmentEvaluationsSectionExpanded,
        setIsAppointmentEvaluationsSectionExpanded,
    ] = useState(
        () =>
            sessionStorage.getItem(
                'dashboard_isAppointmentEvaluationsSectionExpanded',
            ) === 'true',
    );
    const [isGeneralSectionExpanded, setIsGeneralSectionExpanded] = useState(
        () =>
            sessionStorage.getItem('dashboard_isGeneralSectionExpanded') ===
            'true',
    );
    const [isStatisticsSectionExpanded, setIsStatisticsSectionExpanded] =
        useState(
            () =>
                sessionStorage.getItem(
                    'dashboard_isStatisticsSectionExpanded',
                ) === 'true',
        );

    useEffect(() => {
        sessionStorage.setItem(
            'dashboard_expandedGroups',
            JSON.stringify(expandedGroups),
        );
        sessionStorage.setItem(
            'dashboard_isSpecializedSectionExpanded',
            isSpecializedSectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isSecondarySectionExpanded',
            isSecondarySectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isTeamsSectionExpanded',
            isTeamsSectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isSickSectionExpanded',
            isSickSectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isServiceTerminationSectionExpanded',
            isServiceTerminationSectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isDeviantsSectionExpanded',
            isDeviantsSectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isAppointmentEvaluationsSectionExpanded',
            isAppointmentEvaluationsSectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isGeneralSectionExpanded',
            isGeneralSectionExpanded.toString(),
        );
        sessionStorage.setItem(
            'dashboard_isStatisticsSectionExpanded',
            isStatisticsSectionExpanded.toString(),
        );
    }, [
        expandedGroups,
        isSpecializedSectionExpanded,
        isSecondarySectionExpanded,
        isTeamsSectionExpanded,
        isSickSectionExpanded,
        isServiceTerminationSectionExpanded,
        isDeviantsSectionExpanded,
        isAppointmentEvaluationsSectionExpanded,
        isGeneralSectionExpanded,
        isStatisticsSectionExpanded,
    ]);

    const filteredGroups = navigationGroups.filter((g) => g.key === 'main');

    const quickLaunchRouteNames = [
        'persons.index',
        'personnel.inquiry',
        'ledgers.*',
        'vacations.index',
        'absences.index',
        'teams.index',
        'users.index',
        'notifications',
    ];

    const quickLaunchItems = quickLaunchRouteNames
        .map((routeName) => {
            for (const group of navigationGroups) {
                const item = group.items.find(
                    (entry) => entry.routeName === routeName,
                );
                if (item) {
                    return { item, group };
                }
            }

            return null;
        })
        .filter(
            (
                entry,
            ): entry is {
                item: DashboardNavigationItem;
                group: DashboardNavigationGroup;
            } => entry !== null,
        );

    const specializedShortcutGroups = filterSpecializedShortcutGroups(
        getSpecializedShortcutGroups(),
        canAny,
    );
    const specializedSectionPreviewTitles = specializedShortcutGroups
        .slice(0, 2)
        .map((group) => group.title);
    const remainingSpecializedGroupsCount =
        specializedShortcutGroups.length -
        specializedSectionPreviewTitles.length;
    const totalSpecializedShortcutItems = specializedShortcutGroups.reduce(
        (sum, group) => sum + countSpecializedShortcutItems(group.items),
        0,
    );

    const secondaryShortcutGroups = filterSpecializedShortcutGroups(
        getSecondarySpecializedShortcutGroups(),
        canAny,
    );
    const secondarySectionPreviewTitles = secondaryShortcutGroups
        .slice(0, 3)
        .map((group) => group.title);
    const remainingSecondaryGroupsCount =
        secondaryShortcutGroups.length - secondarySectionPreviewTitles.length;
    const totalSecondaryShortcutItems = secondaryShortcutGroups.reduce(
        (sum, group) => sum + countSpecializedShortcutItems(group.items),
        0,
    );

    const teamsShortcutGroups = filterSpecializedShortcutGroups(
        getTeamsShortcutGroups(),
        canAny,
    );
    const teamsSectionPreviewTitles = teamsShortcutGroups
        .slice(0, 3)
        .map((group) => group.title);
    const remainingTeamsGroupsCount =
        teamsShortcutGroups.length - teamsSectionPreviewTitles.length;

    const sickShortcutGroups = filterSpecializedShortcutGroups(
        getSickShortcutGroups(),
        canAny,
    );
    const sickSectionPreviewTitles = sickShortcutGroups
        .slice(0, 3)
        .map((group) => group.title);
    const remainingSickGroupsCount =
        sickShortcutGroups.length - sickSectionPreviewTitles.length;

    const serviceTerminationShortcutGroups = filterSpecializedShortcutGroups(
        getServiceTerminationShortcutGroups(),
        canAny,
    );
    const serviceTerminationSectionPreviewTitles =
        serviceTerminationShortcutGroups
            .slice(0, 3)
            .map((group) => group.title);
    const remainingServiceTerminationGroupsCount =
        serviceTerminationShortcutGroups.length -
        serviceTerminationSectionPreviewTitles.length;

    const deviantsShortcutGroups = filterSpecializedShortcutGroups(
        getDeviantsAndSecretMonitoringShortcutGroups(),
        canAny,
    );
    const deviantsSectionPreviewTitles = deviantsShortcutGroups
        .slice(0, 3)
        .map((group) => group.title);
    const remainingDeviantsGroupsCount =
        deviantsShortcutGroups.length - deviantsSectionPreviewTitles.length;

    const appointmentEvaluationsShortcutGroups =
        filterSpecializedShortcutGroups(
            getAppointmentAndEvaluationsShortcutGroups(),
            canAny,
        );
    const appointmentEvaluationsSectionPreviewTitles =
        appointmentEvaluationsShortcutGroups
            .slice(0, 3)
            .map((group) => group.title);
    const remainingAppointmentEvaluationsGroupsCount =
        appointmentEvaluationsShortcutGroups.length -
        appointmentEvaluationsSectionPreviewTitles.length;

    const generalPopupGroups = filterSpecializedShortcutGroups(
        getGeneralShortcutGroups(),
        canAny,
    );
    const generalSectionPreviewTitles = generalPopupGroups
        .slice(0, 4)
        .map((group) => group.title);
    const remainingGeneralGroupsCount =
        generalPopupGroups.length - generalSectionPreviewTitles.length;

    const quickSummaryCards: DashboardQuickCard[] = [
        {
            title: 'دفـــــتـــــر ٤٣',
            description: 'عرض ومراجعة التمام اليومي',
            icon: BookOpen,
            route: 'reports.ledger43',
            permission: 'view-ledgers',
            dashboardPermission: buildDashboardPermission(
                'ledger43',
                'reports.ledger43',
            ),
            ...premiumGoldCardTheme,
            statValue: null,
            statLabel: null,
            previewLabels: ['دفتر 43', 'اليومية'],
        },
        {
            title: 'الأجـــــــــازات',
            description: 'إدارة وتسكين أجازات الأفراد',
            icon: Calendar,
            route: 'vacations.index',
            permission: 'view-vacations',
            dashboardPermission: buildDashboardPermission(
                'vacations',
                'vacations.index',
            ),
            ...premiumGoldCardTheme,
            statValue: today_leaves_count ?? 0,
            statLabel: 'أجازات اليوم',
            previewLabels: ['دورية', 'خاصة', 'مرضية', 'طارئة'],
        },
        {
            title: 'الـــــفـــــرق',
            description: 'متابعة وتوزيع الفرق التعليمية',
            icon: Users,
            route: 'teams.index',
            ...premiumGoldCardTheme,
            statValue: statistics?.teams ?? 0,
            statLabel: 'الفرق الحالية',
            isDialog: true,
        },
        {
            title: 'مــرضــي',
            description: 'إدارة الشئون الطبية والممنوعين طبياً',
            icon: Activity,
            route: 'sick.index',
            ...premiumGoldCardTheme,
            statValue: null,
            statLabel: 'متابعة مرضي',
            previewLabels: ['شئون طبية', 'ممنوعين من السلاح', 'أجازات'],
            isDialog: true,
        },
        {
            title: 'انتهاء الخدمة والمعاش',
            description: 'دفاتر إنهاء الخدمة والمعاشات في مكان واحد.',
            icon: FileText,
            route: 'service-termination.dialog',
            ...premiumGoldCardTheme,
            statValue: null,
            statLabel: null,
            isDialog: true,
        },
        {
            title: 'شئون المنحرفين والملاحظة السرية',
            description:
                'وصول مباشر لدفاتر شئون المنحرفين وشاشة الملاحظة السرية.',
            icon: ShieldAlert,
            route: 'deviants-secret-monitoring.dialog',
            ...premiumGoldCardTheme,
            statValue: null,
            statLabel: null,
            isDialog: true,
        },
        {
            title: 'التعيين والتثبيت والتقييمات',
            description:
                'وصول مباشر لدفاتر التعيين والتثبيت والإحلال وصفحات التقييمات.',
            icon: Award,
            route: 'appointment-evaluations.dialog',
            ...premiumGoldCardTheme,
            statValue: null,
            statLabel: null,
            isDialog: true,
        },
        {
            title: 'عام',
            description: 'وصول مباشر لأهم شاشات النظام العامة والأساسية.',
            icon: Sparkles,
            route: 'general.dialog',
            ...premiumGoldCardTheme,
            statValue: null,
            statLabel: null,
            isDialog: true,
        },
        {
            title: 'إحصائيات القوة',
            description: 'عرض التوزيع البياني وتفاصيل القوة داخل نافذة كاملة.',
            icon: TrendingUp,
            route: 'statistics.dialog',
            iconBg: 'bg-[linear-gradient(135deg,#DCFCE7_0%,#A7F3D0_48%,#BAE6FD_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_10px_24px_-16px_rgba(16,185,129,0.45)]',
            iconColor: 'text-emerald-700',
            borderColor: 'border-emerald-200/90',
            statValue: null,
            statLabel: null,
            previewLabels: ['التوزيع البياني', 'الموجود فعلي', 'إجمالي الخارج'],
            isDialog: true,
        },
    ];

    const visibleQuickSummaryCards = quickSummaryCards.filter((card) => {
        if (card.route === 'teams.index') return teamsShortcutGroups.length > 0;
        if (card.route === 'sick.index') return sickShortcutGroups.length > 0;
        if (card.route === 'service-termination.dialog')
            return serviceTerminationShortcutGroups.length > 0;
        if (card.route === 'deviants-secret-monitoring.dialog')
            return deviantsShortcutGroups.length > 0;
        if (card.route === 'appointment-evaluations.dialog')
            return appointmentEvaluationsShortcutGroups.length > 0;
        if (card.route === 'general.dialog')
            return generalPopupGroups.length > 0;
        if (card.route === 'statistics.dialog') return Boolean(statistics);

        return hasCompatibleDashboardPermission(card, canAny);
    });

    const hasAnyDashboardSections =
        filteredGroups.length > 0 ||
        specializedShortcutGroups.length > 0 ||
        secondaryShortcutGroups.length > 0 ||
        visibleQuickSummaryCards.length > 0;

    const totalFilteredLinks = filteredGroups.reduce(
        (sum, group) => sum + group.items.length,
        0,
    );
    const shouldShowPersonnelResults =
        canUsePersonnelLookup && personnelSearchQuery.trim().length >= 2;

    useEffect(() => {
        if (!canUsePersonnelLookup || deferredPersonnelSearchQuery.length < 2) {
            return;
        }

        let isCancelled = false;

        const loadPersonnelResults = async () => {
            setIsSearchingPersonnel(true);

            try {
                const response = await axios.get(route('personnel.search'), {
                    params: {
                        search: deferredPersonnelSearchQuery,
                        first_name_only: searchFirstNameOnly,
                    },
                });

                if (isCancelled) {
                    return;
                }

                setPersonnelSearchResults(
                    Array.isArray(response.data?.data)
                        ? response.data.data
                        : [],
                );
            } catch {
                if (!isCancelled) {
                    setPersonnelSearchResults([]);
                }
            } finally {
                if (!isCancelled) {
                    setIsSearchingPersonnel(false);
                }
            }
        };

        void loadPersonnelResults();

        return () => {
            isCancelled = true;
        };
    }, [
        canUsePersonnelLookup,
        deferredPersonnelSearchQuery,
        searchFirstNameOnly,
    ]);

    const highlightName = (name: string, query: string) => {
        if (!query) return name;
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedQuery})`, 'gi');
        const parts = name.split(regex);
        return (
            <>
                {parts.map((part, i) =>
                    regex.test(part) ? (
                        <mark
                            key={i}
                            className="rounded-[2px] bg-yellow-200 px-0.5 font-bold text-slate-900"
                        >
                            {part}
                        </mark>
                    ) : (
                        <span key={i}>{part}</span>
                    ),
                )}
            </>
        );
    };

    const scrollToGroup = (groupId: string) => {
        document.getElementById(groupId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    };

    const setGroupExpanded = (
        groupKey: DashboardNavigationGroupKey,
        isExpanded: boolean,
    ) => {
        setExpandedGroups((current) => ({
            ...current,
            [groupKey]: isExpanded,
        }));
    };

    const setAllGroupsExpanded = (isExpanded: boolean) => {
        setExpandedGroups(
            mapExpandedGroups(navigationGroups, () => isExpanded),
        );
    };

    const handleJumpToGroup = (groupKey: DashboardNavigationGroupKey) => {
        setGroupExpanded(groupKey, true);

        window.setTimeout(() => {
            scrollToGroup(`dashboard-group-${groupKey}`);
        }, 140);
    };

    const clearPersonnelSearch = () => {
        setPersonnelSearchQuery('');
        setPersonnelSearchResults([]);
        setIsSearchingPersonnel(false);
    };

    const handlePersonnelSearchChange = (value: string) => {
        setPersonnelSearchQuery(value);

        if (value.trim().length < 2) {
            setPersonnelSearchResults([]);
            setIsSearchingPersonnel(false);
        }
    };

    const openPersonnelProfile = (personId: PersonnelLookupResult['id']) => {
        router.visit(route('personnel.view', personId));
    };

    const openPersonnelLedgersReport = (
        personId: PersonnelLookupResult['id'],
    ) => {
        window.open(route('personnel.ledgers-report', personId), '_blank');
    };

    return (
        <DashboardLayout>
            <Head title="بوابة النظام" />

            <div className="relative space-y-4" dir="rtl">
                <PageGradientHeader
                    title={
                        default_department
                            ? `بوابة النظام - ${default_department.name}`
                            : 'بوابة النظام'
                    }
                    className="mb-6"
                    pageInfo={{
                        title: 'بوابة النظام السريعة',
                        description: 'تعتبر هذه الصفحة مركز الانطلاق المباشر لمعظم أجزاء النظام مع خاصية البحث الفوري.',
                        sections: [
                            {
                                title: 'البحث الفوري',
                                items: [
                                    'استخدم شريط البحث للوصول السريع لبيانات أي فرد بالاسم أو رقم الشرطة.',
                                    'مفتاح "اسم أول فقط" يسهل عليك العثور على الأفراد دون الحاجة لكتابة الاسم الكامل.'
                                ]
                            },
                            {
                                title: 'الوصول المباشر',
                                items: [
                                    'توفر البطاقات وصولاً سريعاً لدفاتر وسجلات الإدارات المختلفة كالبطاقات العسكرية، التنقلات، العلاوات وغيرها.',
                                    'الأقسام مجمعة منطقياً، ويمكنك الضغط على أي قسم لعرض جميع الدفاتر والاختصارات المتاحة بداخله.'
                                ]
                            }
                        ],
                        tips: [
                            'استخدم شريط البحث المدمج فهو أسرع طريقة للوصول لسجل الفرد المطلوب دون الحاجة للتنقل بين الصفحات.'
                        ]
                    }}
                />

                <CardContent>
                    <div className="flex flex-col gap-5">
                        <div>
                            <div className="space-y-3">
                                <div
                                    className="flex gap-2 sm:flex-row sm:items-center"
                                    ref={searchContainerRef}
                                >
                                    <div className="relative flex-1">
                                        <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            value={personnelSearchQuery}
                                            onChange={(event) =>
                                                handlePersonnelSearchChange(
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={() =>
                                                setIsSearchFocused(true)
                                            }
                                            placeholder={
                                                canUsePersonnelLookup
                                                    ? 'ابحث باسم الفرد أو رقم الشرطة'
                                                    : 'لا تملك صلاحية الاستعلام عن الأفراد'
                                            }
                                            disabled={!canUsePersonnelLookup}
                                            className="h-12 rounded-2xl border-slate-400 bg-slate-100 pr-10 pl-10 text-right text-lg shadow-inner shadow-slate-100"
                                        />
                                        {isSearchingPersonnel && (
                                            <Loader2 className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" />
                                        )}
                                        {!isSearchingPersonnel &&
                                            personnelSearchQuery && (
                                                <button
                                                    type="button"
                                                    onClick={
                                                        clearPersonnelSearch
                                                    }
                                                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            )}

                                        {shouldShowPersonnelResults && (
                                            <div className="absolute top-[calc(100%+0.5rem)] left-1/2 z-40 w-full max-w-5xl -translate-x-1/2">
                                                <Card className="overflow-hidden rounded-[26px] border-slate-200/90 bg-white/95 shadow-[0_24px_70px_-34px_rgba(15,23,42,0.42)] backdrop-blur">
                                                    <CardContent className="p-2.5">
                                                        <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                                                            {!isSearchingPersonnel &&
                                                                personnelSearchResults.length ===
                                                                0 && (
                                                                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center text-lg text-slate-500">
                                                                        لا يوجد
                                                                        فرد
                                                                        مطابق.
                                                                        جرّب
                                                                        الاسم أو
                                                                        رقم
                                                                        الشرطة
                                                                        أو الرقم
                                                                        المسلسل.
                                                                    </div>
                                                                )}

                                                            {personnelSearchResults.map(
                                                                (person) => (
                                                                    <div
                                                                        key={`person-search-${person.id}`}
                                                                        className="cursor-pointer border-b border-slate-200 p-2 hover:bg-slate-100"
                                                                        onClick={() => {
                                                                            window.location.href =
                                                                                route(
                                                                                    'personnel.ledgers-report',
                                                                                    person.id,
                                                                                );
                                                                        }}
                                                                    >
                                                                        <div className="flex items-center justify-between gap-3">
                                                                            <div className="flex flex-1 items-center justify-start gap-3">
                                                                                <span className="text-[15px] font-extrabold text-slate-900">
                                                                                    {highlightName(
                                                                                        person.name,
                                                                                        deferredPersonnelSearchQuery,
                                                                                    )}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        )}
                                    </div>
                                    <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-200/50 p-3 text-slate-600">
                                        <Switch
                                            id="first-name-toggle"
                                            checked={searchFirstNameOnly}
                                            onCheckedChange={
                                                setSearchFirstNameOnly
                                            }
                                            disabled={!canUsePersonnelLookup}
                                        />
                                        <Label
                                            htmlFor="first-name-toggle"
                                            className="cursor-pointer text-xs font-bold select-none"
                                        >
                                            اسم أول فقط
                                        </Label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>



                {!hasAnyDashboardSections ? (
                    <Card className="mx-auto max-w-3xl gap-0 rounded-[32px] border-2 border-dashed border-slate-300/80 bg-white/90 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.35)]">
                        <CardContent className="flex flex-col items-center justify-center gap-5 px-8 py-16 text-center sm:px-12">
                            <div className="rounded-full bg-slate-100 p-5 shadow-inner shadow-slate-200/70">
                                <Search className="h-8 w-8 text-slate-500" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-2xl font-black text-slate-900">
                                    لا توجد عناصر متاحة
                                </p>
                                <p className="mx-auto max-w-2xl text-base leading-8 text-slate-500">
                                    لا يملك هذا الحساب أي صلاحية مفعلة لبطاقات
                                    لوحة النظام، لذلك تم إخفاء جميع الأقسام من
                                    هذه الصفحة.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid grid-cols-3 gap-4 2xl:grid-cols-2">
                            {filteredGroups.length > 0 && (
                                <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
                                    {filteredGroups.map((group) => {
                                        const styles =
                                            dashboardNavigationGroupStyles[
                                            group.key
                                            ];
                                        const GroupIcon = group.icon;
                                        const previewItems = group.items.slice(
                                            0,
                                            3,
                                        );
                                        const remainingItemsCount =
                                            group.items.length -
                                            previewItems.length;
                                        const isExpanded = Boolean(
                                            expandedGroups[group.key],
                                        );
                                        const summaryIconBgClass =
                                            group.key === 'main'
                                                ? premiumGoldCardTheme.iconBg
                                                : styles.hubIconBgClass;
                                        const summaryIconColorClass =
                                            group.key === 'main'
                                                ? premiumGoldCardTheme.iconColor
                                                : styles.hubIconClass;
                                        const summaryCardBorderClass =
                                            group.key === 'main'
                                                ? premiumGoldCardTheme.borderColor
                                                : styles.hubBorderClass;

                                        return (
                                            <Dialog
                                                key={group.key}
                                                open={isExpanded}
                                                onOpenChange={(open) =>
                                                    setGroupExpanded(
                                                        group.key,
                                                        open,
                                                    )
                                                }
                                            >
                                                <Card
                                                    id={`dashboard-group-${group.key}`}
                                                    className={`scroll-mt-28 gap-0 overflow-hidden rounded-[28px] border bg-white/90 shadow-[0_16px_40px_-34px_rgba(15,23,42,0.4)] ${summaryCardBorderClass}`}
                                                >
                                                    <DialogTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className="w-full cursor-pointer bg-slate-50/65 text-right transition-colors hover:bg-slate-50/85"
                                                        >
                                                            <div className="px-4 py-4 sm:px-5">
                                                                <div className="flex items-start justify-between gap-3">
                                                                    <div className="flex flex-1 items-start justify-start gap-3">
                                                                        <div
                                                                            className={`rounded-2xl p-2.5 ${summaryIconBgClass}`}
                                                                        >
                                                                            <GroupIcon
                                                                                className={`h-5 w-5 ${summaryIconColorClass}`}
                                                                            />
                                                                        </div>

                                                                        <div className="flex-1 text-right">
                                                                            <div className="flex items-center justify-start gap-2">
                                                                                <span className="text-lg font-black text-slate-900">
                                                                                    {
                                                                                        group.title
                                                                                    }
                                                                                </span>
                                                                                {/* <span
                                                                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${styles.hubBadgeClass}`}
                                                                    >
                                                                        {toArabicNumerals(group.items.length)}
                                                                    </span> */}
                                                                            </div>
                                                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                                                {
                                                                                    group.description
                                                                                }
                                                                            </p>

                                                                            <div className="mt-3 flex flex-wrap justify-start gap-2">
                                                                                {previewItems.map(
                                                                                    (
                                                                                        item,
                                                                                    ) => (
                                                                                        <span
                                                                                            key={`${group.key}-preview-${item.routeName}`}
                                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                                        >
                                                                                            {
                                                                                                item.label
                                                                                            }
                                                                                        </span>
                                                                                    ),
                                                                                )}
                                                                                {remainingItemsCount >
                                                                                    0 && (
                                                                                        <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                                            +
                                                                                            {toArabicNumerals(
                                                                                                remainingItemsCount,
                                                                                            )}
                                                                                        </span>
                                                                                    )}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </button>
                                                    </DialogTrigger>

                                                    <DialogContent
                                                        className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                        style={{
                                                            maxWidth: '1800px',
                                                            width: '98vw',
                                                        }}
                                                        dir="rtl"
                                                    >
                                                        <DialogHeader>
                                                            <DialogTitle className="mb-4 flex items-center gap-3 text-2xl font-black text-slate-900">
                                                                <div
                                                                    className={`rounded-2xl p-2.5 ${summaryIconBgClass}`}
                                                                >
                                                                    <GroupIcon
                                                                        className={`h-6 w-6 ${summaryIconColorClass}`}
                                                                    />
                                                                </div>
                                                                {group.title}
                                                            </DialogTitle>
                                                        </DialogHeader>
                                                        <div className="mt-2 grid grid-cols-3 gap-4 pb-4 lg:grid-cols-2">
                                                            {group.items.map(
                                                                (item) => (
                                                                    <NavigationTile
                                                                        key={`${group.key}-${item.routeName}`}
                                                                        item={
                                                                            item
                                                                        }
                                                                        group={
                                                                            group
                                                                        }
                                                                        unreadCount={
                                                                            unreadCount
                                                                        }
                                                                    />
                                                                ),
                                                            )}
                                                        </div>
                                                    </DialogContent>
                                                </Card>
                                            </Dialog>
                                        );
                                    })}
                                </div>
                            )}

                            {specializedShortcutGroups.length > 0 && (
                                <Dialog
                                    open={isSpecializedSectionExpanded}
                                    onOpenChange={
                                        setIsSpecializedSectionExpanded
                                    }
                                >
                                    <Card
                                        className={`gap-0 overflow-hidden rounded-[28px] border bg-white/90 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.35)] ${premiumGoldCardTheme.borderColor}`}
                                    >
                                        <DialogTrigger asChild>
                                            <button
                                                type="button"
                                                className={`w-full text-right transition-colors ${isSpecializedSectionExpanded
                                                    ? 'bg-slate-50/80'
                                                    : 'bg-slate-50/65 hover:bg-slate-50/85'
                                                    }`}
                                            >
                                                <div className="cursor-pointer px-4 py-4 sm:px-5">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex flex-1 items-start justify-start gap-3">
                                                            <div
                                                                className={`rounded-xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <Sparkles
                                                                    className={`h-5 w-5 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>

                                                            <div className="flex-1 text-right">
                                                                <div className="flex items-center justify-start gap-2">
                                                                    <span className="text-lg font-black text-slate-900 sm:text-lg">
                                                                        التقارير
                                                                        السرية
                                                                        والترقيات
                                                                        والعلاوات
                                                                    </span>
                                                                    {/* <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                                                            {toArabicNumerals(totalSpecializedShortcutItems)}
                                                        </span> */}
                                                                </div>
                                                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                                                    وصول مباشر
                                                                    لدفاتر
                                                                    التقارير
                                                                    السرية
                                                                    والترقيات
                                                                    والعلاوات.
                                                                </p>

                                                                <div className="mt-3 flex flex-wrap justify-start gap-2">
                                                                    {specializedSectionPreviewTitles.map(
                                                                        (
                                                                            title,
                                                                        ) => (
                                                                            <span
                                                                                key={`specialized-preview-${title}`}
                                                                                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                            >
                                                                                {
                                                                                    title
                                                                                }
                                                                            </span>
                                                                        ),
                                                                    )}
                                                                    {remainingSpecializedGroupsCount >
                                                                        0 && (
                                                                            <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                                +
                                                                                {toArabicNumerals(
                                                                                    remainingSpecializedGroupsCount,
                                                                                )}
                                                                            </span>
                                                                        )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </button>
                                        </DialogTrigger>

                                        <DialogContent
                                            className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                            style={{
                                                maxWidth: '1800px',
                                                width: '98vw',
                                            }}
                                            dir="rtl"
                                        >
                                            <DialogHeader>
                                                <DialogTitle className="mb-2 text-2xl font-black text-slate-900">
                                                    التقارير السرية والترقيات
                                                    والعلاوات
                                                </DialogTitle>
                                            </DialogHeader>
                                            <div className="mt-4 grid grid-cols-1 gap-4 pb-4 lg:grid-cols-3">
                                                {specializedShortcutGroups.map(
                                                    (group) => (
                                                        <SpecializedShortcutGroupCard
                                                            key={group.key}
                                                            group={group}
                                                        />
                                                    ),
                                                )}
                                            </div>
                                        </DialogContent>
                                    </Card>
                                </Dialog>
                            )}

                            {secondaryShortcutGroups.length > 0 && (
                                <Dialog
                                    open={isSecondarySectionExpanded}
                                    onOpenChange={setIsSecondarySectionExpanded}
                                >
                                    <Card
                                        className={`gap-0 overflow-hidden rounded-[28px] border bg-white/90 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.35)] ${premiumGoldCardTheme.borderColor}`}
                                    >
                                        <DialogTrigger asChild>
                                            <button
                                                type="button"
                                                className={`w-full text-right transition-colors ${isSecondarySectionExpanded
                                                    ? 'bg-slate-50/80'
                                                    : 'bg-slate-50/65 hover:bg-slate-50/85'
                                                    }`}
                                            >
                                                <div className="cursor-pointer px-4 py-4 sm:px-5">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex flex-1 items-start justify-start gap-3">
                                                            <div
                                                                className={`rounded-xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <Repeat
                                                                    className={`h-5 w-5 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>

                                                            <div className="flex-1 text-right">
                                                                <div className="flex items-center justify-start gap-2">
                                                                    <span className="text-lg font-black text-slate-900 sm:text-lg">
                                                                        التنقلات
                                                                        والاعارة
                                                                        والجامعات
                                                                    </span>
                                                                    {/* <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                                                            {toArabicNumerals(totalSecondaryShortcutItems)}
                                                        </span> */}
                                                                </div>
                                                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                                                    وصول مباشر
                                                                    لحركة
                                                                    التنقلات
                                                                    والخارجية.
                                                                </p>

                                                                <div className="mt-3 flex flex-wrap justify-start gap-2">
                                                                    {secondarySectionPreviewTitles.map(
                                                                        (
                                                                            title,
                                                                        ) => (
                                                                            <span
                                                                                key={`secondary-preview-${title}`}
                                                                                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                            >
                                                                                {
                                                                                    title
                                                                                }
                                                                            </span>
                                                                        ),
                                                                    )}
                                                                    {remainingSecondaryGroupsCount >
                                                                        0 && (
                                                                            <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                                +
                                                                                {toArabicNumerals(
                                                                                    remainingSecondaryGroupsCount,
                                                                                )}
                                                                            </span>
                                                                        )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </button>
                                        </DialogTrigger>

                                        <DialogContent
                                            className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                            style={{
                                                maxWidth: '1800px',
                                                width: '98vw',
                                            }}
                                            dir="rtl"
                                        >
                                            <DialogHeader>
                                                <DialogTitle className="mb-2 text-2xl font-black text-slate-900">
                                                    التنقلات والاعارة والجامعات
                                                </DialogTitle>
                                            </DialogHeader>
                                            <div className="mt-4 grid grid-cols-1 gap-4 pb-4 lg:grid-cols-3">
                                                {secondaryShortcutGroups.map(
                                                    (group) => (
                                                        <SpecializedShortcutGroupCard
                                                            key={group.key}
                                                            group={group}
                                                        />
                                                    ),
                                                )}
                                            </div>
                                        </DialogContent>
                                    </Card>
                                </Dialog>
                            )}
                        </div>

                        {visibleQuickSummaryCards.length > 0 && (
                            <div className="grid grid-cols-3 gap-4 sm:grid-cols-3 xl:grid-cols-3">
                                {visibleQuickSummaryCards.map((card, idx) => {
                                    const cardElement = (
                                        <button
                                            key={`quick-card-${idx}`}
                                            type="button"
                                            onClick={() =>
                                                !card.isDialog &&
                                                router.visit(route(card.route))
                                            }
                                            className={`group flex h-full w-full cursor-pointer flex-col items-start justify-between rounded-[28px] border bg-slate-50/65 p-4 text-right shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] hover:bg-slate-50/85 ${card.borderColor}`}
                                        >
                                            <div className="flex w-full items-start gap-3">
                                                <div
                                                    className={`mb-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${card.iconBg}`}
                                                >
                                                    <card.icon
                                                        className={`h-6 w-6 ${card.iconColor}`}
                                                    />
                                                </div>
                                                <div className="flex-1 text-right">
                                                    <div className="flex items-center gap-3">
                                                        <h3 className="block text-lg leading-tight font-black text-slate-900">
                                                            {card.title}
                                                        </h3>
                                                        {/* {card.statValue !== null && (
                                                <div >
                                                    <span className={`rounded-xl px-2.5 py-1 text-xs font-bold leading-none ${card.iconBg} ${card.iconColor}`}>
                                                        {toArabicNumerals(card.statValue)}
                                                    </span>
                                                </div>
                                            )} */}
                                                    </div>
                                                    <p className="mt-1.5 block text-xs leading-relaxed font-medium text-slate-500">
                                                        {card.description}
                                                    </p>

                                                    {card.route ===
                                                        'teams.index' &&
                                                        card.isDialog &&
                                                        teamsShortcutGroups.length >
                                                        0 && (
                                                            <div className="mt-4 flex flex-wrap justify-start gap-2">
                                                                {teamsSectionPreviewTitles.map(
                                                                    (title) => (
                                                                        <span
                                                                            key={`teams-preview-${title}`}
                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                        >
                                                                            {
                                                                                title
                                                                            }
                                                                        </span>
                                                                    ),
                                                                )}
                                                                {remainingTeamsGroupsCount >
                                                                    0 && (
                                                                        <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                            +
                                                                            {toArabicNumerals(
                                                                                remainingTeamsGroupsCount,
                                                                            )}
                                                                        </span>
                                                                    )}
                                                            </div>
                                                        )}

                                                    {card.route ===
                                                        'service-termination.dialog' &&
                                                        card.isDialog &&
                                                        serviceTerminationShortcutGroups.length >
                                                        0 && (
                                                            <div className="mt-4 flex flex-wrap justify-start gap-2">
                                                                {serviceTerminationSectionPreviewTitles.map(
                                                                    (title) => (
                                                                        <span
                                                                            key={`service-termination-preview-${title}`}
                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                        >
                                                                            {
                                                                                title
                                                                            }
                                                                        </span>
                                                                    ),
                                                                )}
                                                                {remainingServiceTerminationGroupsCount >
                                                                    0 && (
                                                                        <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                            +
                                                                            {toArabicNumerals(
                                                                                remainingServiceTerminationGroupsCount,
                                                                            )}
                                                                        </span>
                                                                    )}
                                                            </div>
                                                        )}

                                                    {card.route ===
                                                        'general.dialog' &&
                                                        card.isDialog &&
                                                        generalPopupGroups.length >
                                                        0 && (
                                                            <div className="mt-4 flex flex-wrap justify-start gap-2">
                                                                {generalSectionPreviewTitles.map(
                                                                    (title) => (
                                                                        <span
                                                                            key={`general-preview-${title}`}
                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                        >
                                                                            {
                                                                                title
                                                                            }
                                                                        </span>
                                                                    ),
                                                                )}
                                                                {remainingGeneralGroupsCount >
                                                                    0 && (
                                                                        <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                            +
                                                                            {toArabicNumerals(
                                                                                remainingGeneralGroupsCount,
                                                                            )}
                                                                        </span>
                                                                    )}
                                                            </div>
                                                        )}

                                                    {card.route ===
                                                        'deviants-secret-monitoring.dialog' &&
                                                        card.isDialog &&
                                                        deviantsShortcutGroups.length >
                                                        0 && (
                                                            <div className="mt-4 flex flex-wrap justify-start gap-2">
                                                                {deviantsSectionPreviewTitles.map(
                                                                    (title) => (
                                                                        <span
                                                                            key={`deviants-preview-${title}`}
                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                        >
                                                                            {
                                                                                title
                                                                            }
                                                                        </span>
                                                                    ),
                                                                )}
                                                                {remainingDeviantsGroupsCount >
                                                                    0 && (
                                                                        <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                            +
                                                                            {toArabicNumerals(
                                                                                remainingDeviantsGroupsCount,
                                                                            )}
                                                                        </span>
                                                                    )}
                                                            </div>
                                                        )}

                                                    {card.route ===
                                                        'appointment-evaluations.dialog' &&
                                                        card.isDialog &&
                                                        appointmentEvaluationsShortcutGroups.length >
                                                        0 && (
                                                            <div className="mt-4 flex flex-wrap justify-start gap-2">
                                                                {appointmentEvaluationsSectionPreviewTitles.map(
                                                                    (title) => (
                                                                        <span
                                                                            key={`appointment-evaluations-preview-${title}`}
                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                        >
                                                                            {
                                                                                title
                                                                            }
                                                                        </span>
                                                                    ),
                                                                )}
                                                                {remainingAppointmentEvaluationsGroupsCount >
                                                                    0 && (
                                                                        <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                            +
                                                                            {toArabicNumerals(
                                                                                remainingAppointmentEvaluationsGroupsCount,
                                                                            )}
                                                                        </span>
                                                                    )}
                                                            </div>
                                                        )}

                                                    {card.previewLabels &&
                                                        card.previewLabels
                                                            .length > 0 && (
                                                            <div className="mt-4 flex flex-wrap justify-start gap-2">
                                                                {card.previewLabels.map(
                                                                    (
                                                                        lbl,
                                                                        idx,
                                                                    ) => (
                                                                        <span
                                                                            key={`card-lbl-${idx}`}
                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                        >
                                                                            {
                                                                                lbl
                                                                            }
                                                                        </span>
                                                                    ),
                                                                )}
                                                            </div>
                                                        )}
                                                </div>
                                            </div>
                                        </button>
                                    );

                                    if (
                                        card.isDialog &&
                                        card.route === 'statistics.dialog' &&
                                        statistics
                                    ) {
                                        return (
                                            <Dialog
                                                key={`quick-card-dialog-statistics-${idx}`}
                                                open={isStatisticsSectionExpanded}
                                                onOpenChange={
                                                    setIsStatisticsSectionExpanded
                                                }
                                            >
                                                <DialogTrigger asChild>
                                                    {cardElement}
                                                </DialogTrigger>
                                                <DialogContent
                                                    className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                    style={{
                                                        maxWidth: '1800px',
                                                        width: '98vw',
                                                    }}
                                                    dir="rtl"
                                                >
                                                    <DialogHeader>
                                                        <DialogTitle className="mb-2 flex items-center gap-3 text-2xl font-black text-slate-900">
                                                            <div
                                                                className={`rounded-2xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <TrendingUp
                                                                    className={`h-6 w-6 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>
                                                            {card.title}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="mt-4 pb-4">
                                                        <DashboardPersonnelStatistics
                                                            statistics={
                                                                statistics
                                                            }
                                                            classNames={
                                                                dashboardStatisticsClassNames
                                                            }
                                                            useStatisticAccentColors
                                                        />
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        );
                                    }

                                    if (
                                        card.isDialog &&
                                        card.route === 'teams.index' &&
                                        teamsShortcutGroups.length > 0
                                    ) {
                                        return (
                                            <Dialog
                                                key={`quick-card-dialog-${idx}`}
                                                open={isTeamsSectionExpanded}
                                                onOpenChange={
                                                    setIsTeamsSectionExpanded
                                                }
                                            >
                                                <DialogTrigger asChild>
                                                    {cardElement}
                                                </DialogTrigger>
                                                <DialogContent
                                                    className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                    style={{
                                                        maxWidth: '1800px',
                                                        width: '98vw',
                                                    }}
                                                    dir="rtl"
                                                >
                                                    <DialogHeader>
                                                        <DialogTitle className="mb-2 text-2xl font-black text-slate-900">
                                                            {card.title}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="mt-4 grid grid-cols-1 gap-4 pb-4 md:grid-cols-2 lg:grid-cols-4">
                                                        {teamsShortcutGroups.map(
                                                            (group) => (
                                                                <SpecializedShortcutGroupCard
                                                                    key={
                                                                        group.key
                                                                    }
                                                                    group={
                                                                        group
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        );
                                    }

                                    if (
                                        card.isDialog &&
                                        card.route === 'sick.index' &&
                                        sickShortcutGroups.length > 0
                                    ) {
                                        return (
                                            <Dialog
                                                key={`quick-card-dialog-sick-${idx}`}
                                                open={isSickSectionExpanded}
                                                onOpenChange={
                                                    setIsSickSectionExpanded
                                                }
                                            >
                                                <DialogTrigger asChild>
                                                    {cardElement}
                                                </DialogTrigger>
                                                <DialogContent
                                                    className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                    style={{
                                                        maxWidth: '1800px',
                                                        width: '98vw',
                                                    }}
                                                    dir="rtl"
                                                >
                                                    <DialogHeader>
                                                        <DialogTitle className="mb-2 flex items-center gap-3 text-2xl font-black text-slate-900">
                                                            <div
                                                                className={`rounded-2xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <Activity
                                                                    className={`h-6 w-6 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>
                                                            {card.title}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="mt-4 grid grid-cols-1 gap-4 pb-4 md:grid-cols-2 lg:grid-cols-3">
                                                        {sickShortcutGroups.map(
                                                            (group) => (
                                                                <SpecializedShortcutGroupCard
                                                                    key={
                                                                        group.key
                                                                    }
                                                                    group={
                                                                        group
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        );
                                    }

                                    if (
                                        card.isDialog &&
                                        card.route === 'general.dialog' &&
                                        generalPopupGroups.length > 0
                                    ) {
                                        return (
                                            <Dialog
                                                key={`quick-card-dialog-general-${idx}`}
                                                open={isGeneralSectionExpanded}
                                                onOpenChange={
                                                    setIsGeneralSectionExpanded
                                                }
                                            >
                                                <DialogTrigger asChild>
                                                    {cardElement}
                                                </DialogTrigger>
                                                <DialogContent
                                                    className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                    style={{
                                                        maxWidth: '1800px',
                                                        width: '98vw',
                                                    }}
                                                    dir="rtl"
                                                >
                                                    <DialogHeader>
                                                        <DialogTitle className="mb-2 flex items-center gap-3 text-2xl font-black text-slate-900">
                                                            <div
                                                                className={`rounded-2xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <Sparkles
                                                                    className={`h-6 w-6 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>
                                                            {card.title}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="mt-4 grid grid-cols-1 gap-4 pb-4 md:grid-cols-2 lg:grid-cols-4">
                                                        {generalPopupGroups.map(
                                                            (group) => (
                                                                <SpecializedShortcutGroupCard
                                                                    key={
                                                                        group.key
                                                                    }
                                                                    group={
                                                                        group
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        );
                                    }

                                    if (
                                        card.isDialog &&
                                        card.route ===
                                        'service-termination.dialog' &&
                                        serviceTerminationShortcutGroups.length >
                                        0
                                    ) {
                                        return (
                                            <Dialog
                                                key={`quick-card-dialog-service-termination-${idx}`}
                                                open={
                                                    isServiceTerminationSectionExpanded
                                                }
                                                onOpenChange={
                                                    setIsServiceTerminationSectionExpanded
                                                }
                                            >
                                                <DialogTrigger asChild>
                                                    {cardElement}
                                                </DialogTrigger>
                                                <DialogContent
                                                    className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                    style={{
                                                        maxWidth: '1800px',
                                                        width: '98vw',
                                                    }}
                                                    dir="rtl"
                                                >
                                                    <DialogHeader>
                                                        <DialogTitle className="mb-2 flex items-center gap-3 text-2xl font-black text-slate-900">
                                                            <div
                                                                className={`rounded-2xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <FileText
                                                                    className={`h-6 w-6 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>
                                                            {card.title}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="mt-4 grid grid-cols-1 gap-4 pb-4 md:grid-cols-2 lg:grid-cols-2">
                                                        {serviceTerminationShortcutGroups.map(
                                                            (group) => (
                                                                <SpecializedShortcutGroupCard
                                                                    key={
                                                                        group.key
                                                                    }
                                                                    group={
                                                                        group
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        );
                                    }

                                    if (
                                        card.isDialog &&
                                        card.route ===
                                        'deviants-secret-monitoring.dialog' &&
                                        deviantsShortcutGroups.length > 0
                                    ) {
                                        return (
                                            <Dialog
                                                key={`quick-card-dialog-deviants-${idx}`}
                                                open={isDeviantsSectionExpanded}
                                                onOpenChange={
                                                    setIsDeviantsSectionExpanded
                                                }
                                            >
                                                <DialogTrigger asChild>
                                                    {cardElement}
                                                </DialogTrigger>
                                                <DialogContent
                                                    className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                    style={{
                                                        maxWidth: '1800px',
                                                        width: '98vw',
                                                    }}
                                                    dir="rtl"
                                                >
                                                    <DialogHeader>
                                                        <DialogTitle className="mb-2 flex items-center gap-3 text-2xl font-black text-slate-900">
                                                            <div
                                                                className={`rounded-2xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <ShieldAlert
                                                                    className={`h-6 w-6 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>
                                                            {card.title}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="mt-4 grid grid-cols-1 gap-4 pb-4 md:grid-cols-2 lg:grid-cols-4">
                                                        {deviantsShortcutGroups.map(
                                                            (group) => (
                                                                <SpecializedShortcutGroupCard
                                                                    key={
                                                                        group.key
                                                                    }
                                                                    group={
                                                                        group
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        );
                                    }

                                    if (
                                        card.isDialog &&
                                        card.route ===
                                        'appointment-evaluations.dialog' &&
                                        appointmentEvaluationsShortcutGroups.length >
                                        0
                                    ) {
                                        return (
                                            <Dialog
                                                key={`quick-card-dialog-appointment-evaluations-${idx}`}
                                                open={
                                                    isAppointmentEvaluationsSectionExpanded
                                                }
                                                onOpenChange={
                                                    setIsAppointmentEvaluationsSectionExpanded
                                                }
                                            >
                                                <DialogTrigger asChild>
                                                    {cardElement}
                                                </DialogTrigger>
                                                <DialogContent
                                                    className="max-h-[95vh] !max-w-[1800px] overflow-y-auto"
                                                    style={{
                                                        maxWidth: '1800px',
                                                        width: '98vw',
                                                    }}
                                                    dir="rtl"
                                                >
                                                    <DialogHeader>
                                                        <DialogTitle className="mb-2 flex items-center gap-3 text-2xl font-black text-slate-900">
                                                            <div
                                                                className={`rounded-2xl p-2.5 ${premiumGoldCardTheme.iconBg}`}
                                                            >
                                                                <Award
                                                                    className={`h-6 w-6 ${premiumGoldCardTheme.iconColor}`}
                                                                />
                                                            </div>
                                                            {card.title}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="mt-4 grid grid-cols-1 gap-4 pb-4 md:grid-cols-2 lg:grid-cols-2">
                                                        {appointmentEvaluationsShortcutGroups.map(
                                                            (group) => (
                                                                <SpecializedShortcutGroupCard
                                                                    key={
                                                                        group.key
                                                                    }
                                                                    group={
                                                                        group
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        );
                                    }

                                    return cardElement;
                                })}
                            </div>
                        )}
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

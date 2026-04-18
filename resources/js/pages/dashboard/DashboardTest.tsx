import axios from 'axios';
import { useDeferredValue, useEffect, useState, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { Award, BookOpen, ChevronDown, ChevronLeft, EyeOff, Loader2, Printer, Search, Sparkles, TrendingUp, Globe, GraduationCap, Repeat, Calendar, Users, type LucideIcon, X } from 'lucide-react';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { usePermissions } from '@/hooks/usePermissions';
import {
    dashboardNavigationGroupStyles,
    filterDashboardNavigationGroups,
    getDashboardNavigationGroups,
    type DashboardNavigationGroup,
    type DashboardNavigationGroupKey,
    type DashboardNavigationItem,
} from '@/lib/dashboard-navigation';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { toArabicNumerals } from '@/lib/utils';
import { type SharedData } from '@/types';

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
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${styles.hubBadgeClass}`}>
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
    const shouldShowUnread = item.routeName === 'notifications' && unreadCount > 0;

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
                        <p className="truncate text-lg font-bold text-slate-900">{item.label}</p>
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
                    <p className="mt-1 hidden line-clamp-1 text-[11px] leading-5 text-slate-500 sm:block">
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
    group,
    unreadCount,
}: {
    item: DashboardNavigationItem;
    group: DashboardNavigationGroup;
    unreadCount: number;
}) {
    const Icon = item.icon;
    const styles = dashboardNavigationGroupStyles[group.key];
    const shouldShowUnread = item.routeName === 'notifications' && unreadCount > 0;

    return (
        <button
            type="button"
            onClick={() => router.visit(item.href)}
            className="group flex min-h-[68px] items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-3 py-3 text-right transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm"
        >
            <div className="flex flex-1 items-center justify-start gap-3">
                <div className={`rounded-xl p-2.5 ${styles.hubIconBgClass}`}>
                    <Icon className={`h-4 w-4 ${styles.hubIconClass}`} />
                </div>

                <div className="min-w-0 text-right">
                    <div className="flex items-center justify-start gap-2">
                        <p className="truncate text-lg font-bold text-slate-900">{item.label}</p>
                        {shouldShowUnread && (
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                {toArabicNumerals(unreadCount)}
                            </span>
                        )}
                    </div>
                    <p className="mt-1 hidden line-clamp-1 text-[11px] leading-5 text-slate-500 md:block">
                        {item.description}
                    </p>
                </div>
            </div>

            <ChevronLeft className="h-4 w-4 flex-shrink-0 text-slate-300 transition-transform group-hover:-translate-x-0.5 group-hover:text-slate-500" />
        </button>
    );
}

type ExpandedGroupsState = Partial<Record<DashboardNavigationGroupKey, boolean>>;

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
    permission?: string;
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

function getSpecializedShortcutGroups(): SpecializedShortcutGroup[] {
    return [
        {
            key: 'secret-reports',
            title: 'التقارير السرية',
            description: 'الوصول المباشر لدفاتر التقارير السرية والتظلمات المرتبطة بها.',
            icon: EyeOff,
            borderClass: 'border-blue-200/80',
            iconBgClass: 'bg-blue-100',
            iconClass: 'text-blue-700',
            badgeClass: 'bg-blue-100 text-blue-700',
            items: [
                {
                    key: 'secret-reports-appeal-ledger',
                    label: 'دفتر التظلم من التقارير السرية',
                    description: 'متابعة التظلمات ونتائجها داخل دفتر مستقل.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'secret-reports-appeal-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'secret-reports-ledger',
                    label: 'دفتـــــــر التقاريــــــــــر السريــــــــــــة',
                    description: 'عرض وإدارة درجات التقارير السرية السنوية.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'secret-reports-ledger' }),
                    permission: 'view-ledgers',
                },
            ],
        },
        {
            key: 'promotions',
            title: 'الترقيات',
            description: 'دفاتر وسجل الترقيات مع مسارات التأهيل للدرجة الأعلى.',
            icon: TrendingUp,
            borderClass: 'border-blue-200/80',
            iconBgClass: 'bg-blue-100',
            iconClass: 'text-blue-700',
            badgeClass: 'bg-blue-100 text-blue-700',
            items: [
                {
                    key: 'postponed-promotions-ledger',
                    label: 'الافراد المؤجلة ترقيتهم',
                    description: 'متابعة المؤجلين وأسباب تأجيل الترقية.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'postponed-promotions-ledger' }),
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
                    label: 'دفاتر التأهيل للترقي للدرجة الأعلى',
                    description: 'دفاتر المرشحين وفرق التأهيل الخاصة بالترقي.',
                    icon: BookOpen,
                    children: [
                        {
                            key: 'assistants-candidates-ledger',
                            label: 'الأفراد المرشحين لكادر الأمناء',
                            description: 'قيد الأفراد المرشحين لكادر الأمناء.',
                            icon: BookOpen,
                            href: route('ledgers.view', { id: 'assistants-candidates-ledger' }),
                            permission: 'view-ledgers',
                        },
                        {
                            key: 'officers-candidates-ledger',
                            label: 'الامناء المرشحين لكادر الضباط',
                            description: 'قيد الأمناء المرشحين لكادر الضباط.',
                            icon: BookOpen,
                            href: route('ledgers.view', { id: 'officers-candidates-ledger' }),
                            permission: 'view-ledgers',
                        },
                        {
                            key: 'promotion-training-groups-ledger',
                            label: 'دفتر فرق التأهيل للترقي',
                            description: 'متابعة فرق وبرامج التأهيل للترقي.',
                            icon: BookOpen,
                            href: route('ledgers.view', { id: 'promotion-training-groups-ledger' }),
                            permission: 'view-ledgers',
                        },
                    ],
                },
            ],
        },
        {
            key: 'bonuses',
            title: 'العلاوات',
            description: 'دفاتر العلاوات الرئيسية والتشجيعية والحالات المحرومة.',
            icon: Award,
            borderClass: 'border-blue-200/80',
            iconBgClass: 'bg-blue-100',
            iconClass: 'text-blue-700',
            badgeClass: 'bg-blue-100 text-blue-700',
            items: [
                {
                    key: 'bonuses-register-ledger',
                    label: 'العــــــلاوات',
                    description: 'قيد ومراجعة العلاوات الممنوحة للأفراد.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'bonuses-register-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'incentive-bonuses-ledger',
                    label: 'دفتــــــــــر العـــلاوات التشجيعيــــة',
                    description: 'متابعة سجل العلاوات التشجيعية مباشرة.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'incentive-bonuses-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'deprived-periodic-bonuses-ledger',
                    label: 'المحــــرومين من العـــــلاوات الــــــدورية',
                    description: 'حصر ومتابعة الأفراد المحرومين من العلاوات الدورية.',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'deprived-periodic-bonuses-ledger' }),
                    permission: 'view-ledgers',
                },
            ],
        },
    ];
}

function getSecondarySpecializedShortcutGroups(): SpecializedShortcutGroup[] {
    return [
        {
            key: 'transfers',
            title: 'التنقلات',
            description: 'دفتر التنقلات العامة والداخلية',
            icon: Repeat,
            borderClass: 'border-blue-200/80',
            iconBgClass: 'bg-blue-100',
            iconClass: 'text-blue-700',
            badgeClass: 'bg-blue-100 text-blue-700',
            items: [
                {
                    key: 'external-departments-transfers-ledger',
                    label: 'التنقلات الخارجية',
                    description: 'دفتر التنقلات الخارجية',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'external-departments-transfers-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'internal-transfers-ledger',
                    label: 'التنقلات الداخلية',
                    description: 'دفتر التنقلات الداخلية',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'internal-transfers-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'external-delegation-ledger',
                    label: 'الندب الخارجي',
                    description: 'دفتر الندب الخارجي',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'external-delegation-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'internal-delegation-ledger',
                    label: 'الندب الداخلي',
                    description: 'دفتر الندب الداخلي',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'internal-delegation-ledger' }),
                    permission: 'view-ledgers',
                }
            ]
        },
        {
            key: 'universities',
            title: 'الانتساب للجامعات',
            description: 'دفتر قيد الدارسين والمنتسبين',
            icon: GraduationCap,
            borderClass: 'border-blue-200/80',
            iconBgClass: 'bg-blue-100',
            iconClass: 'text-blue-700',
            badgeClass: 'bg-blue-100 text-blue-700',
            items: [
                {
                    key: 'university-enrollment-ledger',
                    label: 'الانتساب للجامعات',
                    description: 'سجل الأفراد المنتسبين للجامعات والمعاهد',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'university-enrollment-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'high-qualifications-ledger',
                    label: 'الحاصلين علي مؤهلات عليا',
                    description: 'سجل الأفراد الحاصلين علي مؤهلات عليا',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'high-qualifications-ledger' }),
                    permission: 'view-ledgers',
                }
            ]
        },
        {
            key: 'peacekeeping',
            title: 'مأموريات وحفظ السلام والخارجيه',
            description: 'سجل قوات حفظ السلام والبعثات',
            icon: Globe,
            borderClass: 'border-blue-200/80',
            iconBgClass: 'bg-blue-100',
            iconClass: 'text-blue-700',
            badgeClass: 'bg-blue-100 text-blue-700',
            items: [
                {
                    key: 'peacekeeping-mission-ledger',
                    label: 'مأموريات حفظ السلام',
                    description: 'سجل قوات حفظ السلام خارج البلاد',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'peacekeeping-mission-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'external-mission-ledger',
                    label: 'المأموريات الخارجية',
                    description: 'دفتر المأموريات الخارجية',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'external-mission-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'internal-mission-ledger',
                    label: 'المأموريات الداخلية',
                    description: 'دفتر المأموريات الداخلية',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'internal-mission-ledger' }),
                    permission: 'view-ledgers',
                },
                {
                    key: 'daily-mission-ledger',
                    label: 'المأموريات اليومية',
                    description: 'دفتر المأموريات اليومية',
                    icon: BookOpen,
                    href: route('ledgers.view', { id: 'daily-mission-ledger' }),
                    permission: 'view-ledgers',
                }
            ]
        }
    ];
}

function filterSpecializedShortcutItems(
    items: SpecializedShortcutItem[],
    hasPermission: (permission: string) => boolean,
): SpecializedShortcutItem[] {
    return items.flatMap((item) => {
        if (item.permission && !hasPermission(item.permission)) {
            return [];
        }

        if (item.children) {
            const children = filterSpecializedShortcutItems(item.children, hasPermission);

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
    hasPermission: (permission: string) => boolean,
): SpecializedShortcutGroup[] {
    return groups
        .map((group) => ({
            ...group,
            items: filterSpecializedShortcutItems(group.items, hasPermission),
        }))
        .filter((group) => group.items.length > 0);
}

function countSpecializedShortcutItems(items: SpecializedShortcutItem[]): number {
    return items.reduce((total, item) => total + (item.children ? countSpecializedShortcutItems(item.children) : 1), 0);
}

function isSpecializedShortcutNavigableItem(item: SpecializedShortcutItem): item is SpecializedShortcutNavigableItem {
    return typeof item.href === 'string' && item.href.length > 0;
}

function hasSpecializedShortcutChildren(
    item: SpecializedShortcutItem,
): item is SpecializedShortcutItem & { children: SpecializedShortcutItem[] } {
    return Array.isArray(item.children) && item.children.length > 0;
}

function getSpecializedShortcutNavigableItems(items: SpecializedShortcutItem[]): SpecializedShortcutNavigableItem[] {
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

    return (
        <Card className={`gap-0 overflow-hidden border bg-white shadow-sm transition-all ${group.borderClass}`}>
            <div className="w-full px-4 py-5 text-right bg-slate-50/20">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col items-start justify-start gap-4 w-full">
                        <div className="flex items-center gap-2">

                        <div className={`rounded-2xl p-3 shadow-sm ${group.iconBgClass}`}>
                            <Icon className={`h-6 w-6 ${group.iconClass}`} />
                        </div>

                        <div className="flex-1 text-right">
                            <div className="flex items-center justify-start gap-2">
                                <span className="text-lg font-black text-slate-900">{group.title}</span>
                                <span
                                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${group.badgeClass}`}
                                >
                                    {toArabicNumerals(navigableItems.length)}
                                </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-5 text-slate-500">{group.description}</p>
                        </div>
                        </div>

                        <div className="w-full mt-2">
                            <div className="flex flex-col gap-2.5 w-full">
                                {navigableItems.map((navigableItem) => (
                                    <button
                                        type="button"
                                        key={`${group.key}-link-${navigableItem.key}`}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            router.visit(navigableItem.href);
                                        }}
                                        className="group/btn flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 pr-4 text-[13px] font-bold text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md active:scale-[0.98] w-full"
                                    >
                                        <div className="flex flex-1 items-center justify-start gap-3 overflow-hidden ml-2">
                                            {navigableItem.href?.includes('/ledgers/') && (
                                                <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-extrabold text-blue-700 group-hover/btn:bg-blue-200 group-hover/btn:text-blue-700 transition-colors">
                                                    {toArabicNumerals((ledgers_counts && ledgers_counts[navigableItem.key]) || 0)}
                                                </span>
                                            )}
                                            <span className="truncate tracking-wide">{navigableItem.label}</span>
                                        </div>
                                        <div className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-colors group-hover/btn:bg-slate-200 group-hover/btn:text-slate-700">
                                            <ChevronLeft className="h-4 w-4 transition-transform group-hover/btn:-translate-x-[3px]" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}

export default function DashboardTest() {
    const { can } = usePermissions();
    const { default_department, globalNotifications, today_leaves_count, statistics, ledgers_counts } = usePage<any>().props;

    const canUsePersonnelLookup = can('view-personnel') && can('view-personnel-details');
    const [personnelSearchQuery, setPersonnelSearchQuery] = useState('');
    const deferredPersonnelSearchQuery = useDeferredValue(personnelSearchQuery.trim());
    const [searchFirstNameOnly, setSearchFirstNameOnly] = useState(false);
    const [personnelSearchResults, setPersonnelSearchResults] = useState<PersonnelLookupResult[]>([]);
    const [isSearchingPersonnel, setIsSearchingPersonnel] = useState(false);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const unreadCount = globalNotifications?.unreadCount ?? 0;
    const searchContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                clearPersonnelSearch();
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const navigationGroups = filterDashboardNavigationGroups(getDashboardNavigationGroups(), can, 'hub');
    const [expandedGroups, setExpandedGroups] = useState<ExpandedGroupsState>(() =>
        mapExpandedGroups(navigationGroups, () => false),
    );
    const [isSpecializedSectionExpanded, setIsSpecializedSectionExpanded] = useState(false);
    const [isSecondarySectionExpanded, setIsSecondarySectionExpanded] = useState(false);

    const filteredGroups = navigationGroups.filter(g => g.key === 'main');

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
                const item = group.items.find((entry) => entry.routeName === routeName);
                if (item) {
                    return { item, group };
                }
            }

            return null;
        })
        .filter((entry): entry is { item: DashboardNavigationItem; group: DashboardNavigationGroup } => entry !== null);

    const specializedShortcutGroups = filterSpecializedShortcutGroups(getSpecializedShortcutGroups(), can);
    const specializedSectionPreviewTitles = specializedShortcutGroups.slice(0, 2).map((group) => group.title);
    const remainingSpecializedGroupsCount = specializedShortcutGroups.length - specializedSectionPreviewTitles.length;
    const totalSpecializedShortcutItems = specializedShortcutGroups.reduce(
        (sum, group) => sum + countSpecializedShortcutItems(group.items),
        0,
    );

    const secondaryShortcutGroups = filterSpecializedShortcutGroups(getSecondarySpecializedShortcutGroups(), can);
    const secondarySectionPreviewTitles = secondaryShortcutGroups.slice(0, 3).map((group) => group.title);
    const remainingSecondaryGroupsCount = secondaryShortcutGroups.length - secondarySectionPreviewTitles.length;
    const totalSecondaryShortcutItems = secondaryShortcutGroups.reduce(
        (sum, group) => sum + countSpecializedShortcutItems(group.items),
        0,
    );

    const totalFilteredLinks = filteredGroups.reduce((sum, group) => sum + group.items.length, 0);
    const shouldShowPersonnelResults = canUsePersonnelLookup && personnelSearchQuery.trim().length >= 2;

    useEffect(() => {
        if (!canUsePersonnelLookup || deferredPersonnelSearchQuery.length < 2) {
            return;
        }

        let isCancelled = false;

        const loadPersonnelResults = async () => {
            setIsSearchingPersonnel(true);

            try {
                const response = await axios.get(route('personnel.search'), {
                    params: { search: deferredPersonnelSearchQuery, first_name_only: searchFirstNameOnly },
                });

                if (isCancelled) {
                    return;
                }

                setPersonnelSearchResults(Array.isArray(response.data?.data) ? response.data.data : []);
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
    }, [canUsePersonnelLookup, deferredPersonnelSearchQuery, searchFirstNameOnly]);

    const highlightName = (name: string, query: string) => {
        if (!query) return name;
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedQuery})`, 'gi');
        const parts = name.split(regex);
        return (
            <>
                {parts.map((part, i) =>
                    regex.test(part) ? (
                        <mark key={i} className="bg-yellow-200 text-slate-900 rounded-[2px] px-0.5 font-bold">
                            {part}
                        </mark>
                    ) : (
                        <span key={i}>{part}</span>
                    )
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

    const setGroupExpanded = (groupKey: DashboardNavigationGroupKey, isExpanded: boolean) => {
        setExpandedGroups((current) => ({
            ...current,
            [groupKey]: isExpanded,
        }));
    };

    const setAllGroupsExpanded = (isExpanded: boolean) => {
        setExpandedGroups(mapExpandedGroups(navigationGroups, () => isExpanded));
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

    const openPersonnelLedgersReport = (personId: PersonnelLookupResult['id']) => {
        window.open(route('personnel.ledgers-report', personId), '_blank');
    };

    return (
        <DashboardLayout>
            <Head title="بوابة النظام" />

            <div className="relative space-y-4 pb-4" dir="rtl">
                <PageGradientHeader
                    title={default_department ? `بوابة النظام - ${default_department.name}` : 'بوابة النظام'}
                    description="صفحة دخول أخف للوصول السريع لمعظم أجزاء النظام وبحث فوري في قاعدة البيانات."
                    className="mb-6"
                />
                
                    
                        <CardContent>
                            <div className="flex flex-col gap-5">
                                <div >
                                    <div className="space-y-3">

                                    <div className="flex gap-2 sm:flex-row sm:items-center" ref={searchContainerRef}>
                                        
                                        <div className="relative flex-1">
                                            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                value={personnelSearchQuery}
                                                onChange={(event) => handlePersonnelSearchChange(event.target.value)}
                                                onFocus={() => setIsSearchFocused(true)}
                                                placeholder={
                                                    canUsePersonnelLookup
                                                        ? 'ابحث باسم الفرد أو رقم الشرطة'
                                                        : 'لا تملك صلاحية الاستعلام عن الأفراد'
                                                }
                                                disabled={!canUsePersonnelLookup}
                                                className="h-12 rounded-2xl border-slate-400 bg-slate-100 pr-10 pl-10 text-right text-lg shadow-inner shadow-slate-100"
                                            />
                                            {isSearchingPersonnel && (
                                                <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" />
                                            )}
                                            {!isSearchingPersonnel && personnelSearchQuery && (
                                                <button
                                                    type="button"
                                                    onClick={clearPersonnelSearch}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            )}

                                            

                                            {shouldShowPersonnelResults && (
                                                <div className="w-full max-w-5xl absolute left-1/2 -translate-x-1/2 top-[calc(100%+0.5rem)] z-40">
                                                    <Card className="overflow-hidden rounded-[26px] border-slate-200/90 bg-white/95 shadow-[0_24px_70px_-34px_rgba(15,23,42,0.42)] backdrop-blur">
                                                        <CardContent className="p-2.5">
                                                            

                                                            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                                                                {!isSearchingPersonnel && personnelSearchResults.length === 0 && (
                                                                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center text-lg text-slate-500">
                                                                        لا يوجد فرد مطابق. جرّب الاسم أو رقم الشرطة أو الرقم المسلسل.
                                                                    </div>
                                                                )}

                                                                {personnelSearchResults.map((person) => (
                                                                    <div
                                                                        key={`person-search-${person.id}`}
                                                                        className="cursor-pointer hover:bg-slate-100 border-b border-slate-200 p-2"
                                                                        onClick={() => { window.location.href = route('personnel.ledgers-report', person.id); }}
                                                                    >
                                                                        <div className="flex items-center justify-between gap-3">
                                                                            <div className="flex-1 flex items-center justify-start gap-3">
                                                                                <span className="text-[15px] font-extrabold text-slate-900">
                                                                                    {highlightName(person.name, deferredPersonnelSearchQuery)}
                                                                                </span>
                                                                                
                                                                            </div>
                                                                            
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex gap-2 items-center text-slate-600 bg-slate-200/50 p-3 rounded-xl border border-slate-300 pointer-events-auto">
                                                <Switch 
                                                    id="first-name-toggle" 
                                                    checked={searchFirstNameOnly}
                                                    onCheckedChange={setSearchFirstNameOnly}
                                                    disabled={!canUsePersonnelLookup}
                                                />
                                                <Label htmlFor="first-name-toggle" className="text-xs font-bold cursor-pointer select-none">اسم أول فقط</Label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    
                

                <div className="grid grid-cols-3 gap-4 sm:grid-cols-3 xl:grid-cols-3">
                    {[
                        {
                            title: 'دفتر ٤٣',
                            description: 'عرض ومراجعة التمام اليومي',
                            icon: BookOpen,
                            route: 'reports.ledger43',
                            iconBg: 'bg-blue-100',
                            iconColor: 'text-blue-600',
                            borderColor: 'border-blue-200/60',
                            statValue: null,
                            statLabel: null,
                        },
                        {
                            title: 'الأجازات',
                            description: 'إدارة وتسكين أجازات الأفراد',
                            icon: Calendar,
                            route: 'vacations.index',
                            iconBg: 'bg-blue-100',
                            iconColor: 'text-blue-600',
                            borderColor: 'border-blue-200/60',
                            statValue: today_leaves_count ?? 0,
                            statLabel: 'أجازات اليوم',
                        },
                        {
                            title: 'الفرق',
                            description: 'متابعة وتوزيع الفرق التعليمية',
                            icon: Users,
                            route: 'teams.index',
                            iconBg: 'bg-blue-100',
                            iconColor: 'text-blue-600',
                            borderColor: 'border-blue-200/60',
                            statValue: statistics?.teams ?? 0,
                            statLabel: 'الفرق الحالية',
                        }
                    ].map((card, idx) => (
                        <button
                            key={`quick-card-${idx}`}
                            type="button"
                            onClick={() => router.visit(route(card.route))}
                            className={`group flex flex-col items-start justify-between rounded-[28px] border bg-white p-5 text-right cursor-pointer shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] transition-all hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgba(0,0,0,0.15)] ${card.borderColor}`}
                        >
                            <div className="flex w-full items-start justify-between">
                                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconBg}`}>
                                    <card.icon className={`h-6 w-6 ${card.iconColor}`} />
                                </div>
                                <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-colors group-hover:bg-slate-100 group-hover:text-slate-700">
                                    <ChevronLeft className="h-4 w-4" />
                                </div>
                            </div>
                            <div className="flex items-center justify-between w-full">
                                <div className="">
                                    <h3 className="block text-lg font-black leading-tight text-slate-900">{card.title}</h3>
                                    <p className="mt-1.5 block text-xs leading-relaxed text-slate-500 font-medium">{card.description}</p>
                                </div>
                            {card.statValue !== null && (
                                <div className="mt-4 flex flex-col w-full items-end gap-2">
                                    <span className={`rounded-xl px-2.5 py-1 text-xs font-bold leading-none ${card.iconBg} ${card.iconColor}`}>
                                        {toArabicNumerals(card.statValue)}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-500">{card.statLabel}</span>
                                </div>
                            )}
                            </div>
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-3 gap-4 2xl:grid-cols-2">
                {specializedShortcutGroups.length > 0 && (
                    <Dialog open={isSpecializedSectionExpanded} onOpenChange={setIsSpecializedSectionExpanded}>
                        <Card className="gap-0 overflow-hidden rounded-[28px] border-blue-200/90 bg-white/90 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.35)]">
                            <DialogTrigger asChild>
                                <button
                                    type="button"
                                    className={`w-full text-right transition-colors ${
                                        isSpecializedSectionExpanded
                                            ? 'bg-slate-50/80'
                                            : 'bg-slate-50/65 hover:bg-slate-50/85'
                                    }`}
                                >
                                    <div className="px-4 py-4 sm:px-5 cursor-pointer">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex  flex-1 items-start justify-start gap-3">
                                                <div className="rounded-xl bg-blue-100 p-2.5">
                                                    <Sparkles className="h-5 w-5 text-blue-700" />
                                                </div>

                                                <div className="flex-1 text-right">
                                                    <div className="flex items-center justify-start gap-2">
                                                        <span className="text-lg font-black text-slate-900 sm:text-lg">
                                                            التقارير السرية والترقيات والعلاوات
                                                        </span>
                                                        <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                                                            {toArabicNumerals(totalSpecializedShortcutItems)}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                                        وصول مباشر للدفاتر المطلوبة بدون المرور على قائمة الدفاتر بالكامل.
                                                    </p>

                                                    <div className="mt-3 flex flex-wrap justify-start gap-2">
                                                        {specializedSectionPreviewTitles.map((title) => (
                                                            <span
                                                                key={`specialized-preview-${title}`}
                                                                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                            >
                                                                {title}
                                                            </span>
                                                        ))}
                                                        {remainingSpecializedGroupsCount > 0 && (
                                                            <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                +{toArabicNumerals(remainingSpecializedGroupsCount)}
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
                                className="max-h-[85vh] overflow-y-auto !max-w-[1300px]" 
                                style={{ maxWidth: '1300px', width: '95vw' }}
                                dir="rtl"
                            >
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-black text-slate-900 mb-2">
                                        التقارير السرية والترقيات والعلاوات
                                    </DialogTitle>
                                </DialogHeader>
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mt-4 pb-4">
                                    {specializedShortcutGroups.map((group) => (
                                        <SpecializedShortcutGroupCard key={group.key} group={group} />
                                    ))}
                                </div>
                            </DialogContent>
                        </Card>
                    </Dialog>
                )}

                {secondaryShortcutGroups.length > 0 && (
                    <Dialog open={isSecondarySectionExpanded} onOpenChange={setIsSecondarySectionExpanded}>
                        <Card className="gap-0 overflow-hidden rounded-[28px] border-blue-200/90 bg-white/90 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.35)]">
                            <DialogTrigger asChild>
                                <button
                                    type="button"
                                    className={`w-full text-right transition-colors ${
                                        isSecondarySectionExpanded
                                            ? 'bg-slate-50/80'
                                            : 'bg-slate-50/65 hover:bg-slate-50/85'
                                    }`}
                                >
                                    <div className="px-4 py-4 sm:px-5 cursor-pointer">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex flex-1 items-start justify-start gap-3">
                                                <div className="rounded-xl bg-blue-100 p-2.5">
                                                    <Repeat className="h-5 w-5 text-blue-700" />
                                                </div>

                                                <div className="flex-1 text-right">
                                                    <div className="flex items-center justify-start gap-2">
                                                        <span className="text-lg font-black text-slate-900 sm:text-lg">
                                                            التنقلات والاعارة والجامعات
                                                        </span>
                                                        <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                                                            {toArabicNumerals(totalSecondaryShortcutItems)}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                                        وصول مباشر لحركة التنقلات والخارجية.
                                                    </p>

                                                    <div className="mt-3 flex flex-wrap justify-start gap-2">
                                                        {secondarySectionPreviewTitles.map((title) => (
                                                            <span
                                                                key={`secondary-preview-${title}`}
                                                                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                            >
                                                                {title}
                                                            </span>
                                                        ))}
                                                        {remainingSecondaryGroupsCount > 0 && (
                                                            <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                +{toArabicNumerals(remainingSecondaryGroupsCount)}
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
                                className="max-h-[85vh] overflow-y-auto !max-w-[950px]" 
                                style={{ maxWidth: '950px', width: '90vw' }}
                                dir="rtl"
                            >
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-black text-slate-900 mb-2">
                                        التنقلات والاعارة والجمعات
                                    </DialogTitle>
                                </DialogHeader>
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mt-4 pb-4">
                                    {secondaryShortcutGroups.map((group) => (
                                        <SpecializedShortcutGroupCard key={group.key} group={group} />
                                    ))}
                                </div>
                            </DialogContent>
                        </Card>
                    </Dialog>
                )}

                {filteredGroups.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
                        {filteredGroups.map((group) => {
                            const styles = dashboardNavigationGroupStyles[group.key];
                            const GroupIcon = group.icon;
                            const previewItems = group.items.slice(0, 3);
                            const remainingItemsCount = group.items.length - previewItems.length;
                            const isExpanded = Boolean(expandedGroups[group.key]);

                            return (
                                <Dialog key={group.key}>
                                    <Card
                                        id={`dashboard-group-${group.key}`}
                                        className={`scroll-mt-28 gap-0 overflow-hidden rounded-[28px] border-slate-200/90 bg-white/90 shadow-[0_16px_40px_-34px_rgba(15,23,42,0.4)] transition-all ${styles.hubBorderClass} hover:shadow-md cursor-pointer`}
                                    >
                                        <DialogTrigger asChild>
                                            <button
                                                type="button"
                                                className="w-full text-right transition-colors bg-slate-50/65 hover:bg-slate-50/85"
                                            >
                                                <div className="px-4 py-4 sm:px-5">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex flex-1 items-start justify-start gap-3">
                                                            <div className={`rounded-2xl p-2.5 ${styles.hubIconBgClass}`}>
                                                                <GroupIcon className={`h-5 w-5 ${styles.hubIconClass}`} />
                                                            </div>

                                                            <div className="flex-1 text-right">
                                                                <div className="flex items-center justify-start gap-2">
                                                                    <span className="text-lg font-black text-slate-900">
                                                                        {group.title}
                                                                    </span>
                                                                    <span
                                                                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${styles.hubBadgeClass}`}
                                                                    >
                                                                        {toArabicNumerals(group.items.length)}
                                                                    </span>
                                                                </div>
                                                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                                                    {group.description}
                                                                </p>

                                                                <div className="mt-3 flex flex-wrap justify-start gap-2">
                                                                    {previewItems.map((item) => (
                                                                        <span
                                                                            key={`${group.key}-preview-${item.routeName}`}
                                                                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                        >
                                                                            {item.label}
                                                                        </span>
                                                                    ))}
                                                                    {remainingItemsCount > 0 && (
                                                                        <span className="rounded-full border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                                                                            +{toArabicNumerals(remainingItemsCount)}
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
                                            className="max-h-[85vh] overflow-y-auto !max-w-[1300px]" 
                                            style={{ maxWidth: '1300px', width: '95vw' }}
                                            dir="rtl"
                                        >
                                            <DialogHeader>
                                                <DialogTitle className="text-2xl font-black text-slate-900 mb-4 flex items-center gap-3">
                                                    <div className={`rounded-2xl p-2.5 ${styles.hubIconBgClass}`}>
                                                        <GroupIcon className={`h-6 w-6 ${styles.hubIconClass}`} />
                                                    </div>
                                                    {group.title}
                                                </DialogTitle>
                                            </DialogHeader>
                                            <div className="grid grid-cols-3 gap-4 lg:grid-cols-2 mt-2 pb-4">
                                                {group.items.map((item) => (
                                                    <NavigationTile
                                                        key={`${group.key}-${item.routeName}`}
                                                        item={item}
                                                        group={group}
                                                        unreadCount={unreadCount}
                                                    />
                                                ))}
                                            </div>
                                        </DialogContent>
                                    </Card>
                                </Dialog>
                            );
                        })}
                    </div>

                ) : (
                    <Card className="gap-0 rounded-[28px] border-2 border-dashed border-slate-300 bg-white/80 shadow-[0_16px_40px_-34px_rgba(15,23,42,0.4)]">
                        <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
                            <div className="rounded-full bg-slate-100 p-4">
                                <Search className="h-6 w-6 text-slate-500" />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-slate-900">لا توجد نتائج مطابقة</p>
                                <p className="mt-1 text-lg text-slate-500">
                                    جرّب كلمة أقصر أو امسح البحث لعرض كل الروابط المتاحة لك.
                                </p>
                            </div>
                            <Button variant="outline" onClick={clearPersonnelSearch}>
                                مسح الاستعلام
                            </Button>
                        </CardContent>
                    </Card>
                )} 
                </div>
            </div>
        </DashboardLayout>
    );
}

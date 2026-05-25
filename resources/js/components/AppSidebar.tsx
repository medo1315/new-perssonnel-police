import { useEffect, useState, Fragment } from 'react';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
} from './ui/sidebar';
import { ChevronDown, ChevronLeft, ClipboardList, ExternalLink, LogOut, Shield } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from './ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import LogoIcon from '../assets/logo_d_m_m_s-02.svg';
import { Link, router, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { route } from 'ziggy-js';
import { usePermissions } from '@/hooks/usePermissions';
import {
    getDashboardPermissionForItemKey,
    hasCompatibleDashboardPermission,
} from '@/lib/dashboard-test-permissions';
import {
    dashboardNavigationGroupStyles,
    filterDashboardNavigationGroups,
    getDashboardNavigationGroups,
    type DashboardNavigationGroup,
    type DashboardNavigationGroupKey,
    type DashboardNavigationItem,
} from '@/lib/dashboard-navigation';

const defaultOpenGroups: Record<DashboardNavigationGroupKey, boolean> = {
    main: true,
    inquiry: true,
    records: true,
    ledger43: true,
    data: true,
    admin: true,
    reports: true,
};

export function AppSidebar() {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const user = auth.user;
    const { canAny } = usePermissions();
    const [openGroups, setOpenGroups] = useState(() => {
        const initial: Record<DashboardNavigationGroupKey, boolean> = { ...defaultOpenGroups };
        if (typeof window !== 'undefined') {
            (Object.keys(defaultOpenGroups) as DashboardNavigationGroupKey[]).forEach((key) => {
                const stored = localStorage.getItem(`sidebar-group-${key}`);
                if (stored !== null) {
                    initial[key] = stored === 'true';
                }
            });
        }
        return initial;
    });

    const currentPage = page.url.split('?')[0];
    const logout = () => {
        router.post(route('logout'));
    };

    const visibleGroups = filterDashboardNavigationGroups(getDashboardNavigationGroups(), canAny, 'sidebar');
    const evaluationSummaryDashboardPermission = getDashboardPermissionForItemKey('dashboard.evaluation-summary');
    const evaluationSummaryItem: DashboardNavigationItem | null = hasCompatibleDashboardPermission(
        {
            permission: 'view-dashboard',
            dashboardPermission: evaluationSummaryDashboardPermission,
        },
        canAny,
    )
        ? {
              group: 'reports',
              routeName: 'dashboard.evaluation-summary',
              href: route('dashboard.evaluation-summary'),
              label: 'ملخص التقييمات',
              description: 'عرض آخر ثلاث سنوات من التقييمات لكل الأفراد.',
              icon: ClipboardList,
              permission: 'view-dashboard',
              dashboardItemKey: 'dashboard.evaluation-summary',
              dashboardPermission: evaluationSummaryDashboardPermission ?? undefined,
          }
        : null;

    useEffect(() => {
        const timer = setTimeout(() => {
            const activeItem = document.getElementById('active-sidebar-item');
            if (activeItem) {
                activeItem.scrollIntoView({ behavior: 'auto', block: 'center' });
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [currentPage]);

    const setGroupOpen = (groupKey: DashboardNavigationGroupKey, isOpen: boolean) => {
        setOpenGroups((current) => {
            const next = {
                ...current,
                [groupKey]: isOpen,
            };
            if (typeof window !== 'undefined') {
                localStorage.setItem(`sidebar-group-${groupKey}`, String(isOpen));
            }
            return next;
        });
    };

    const renderMenuItem = (item: DashboardNavigationItem) => {
        const isActive = route().current(item.routeName);
        const Icon = item.icon;

        return (
            <SidebarMenuItem key={`${item.routeName}-${item.label}`}>
                <TooltipProvider delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="w-full group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:w-auto">
                                <SidebarMenuButton
                                    asChild
                                    isActive={isActive}
                                    id={isActive ? 'active-sidebar-item' : undefined}
                                    className="group h-10 w-full flex-row-reverse justify-end gap-3 rounded-xl font-medium transition-all duration-200 hover:bg-blue-50/80 hover:shadow-sm data-[active=true]:bg-gradient-to-l data-[active=true]:from-blue-600 data-[active=true]:to-blue-700 data-[active=true]:shadow-md data-[active=true]:shadow-blue-500/20 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:p-2 dark:hover:bg-blue-900/20 dark:data-[active=true]:from-blue-500 dark:data-[active=true]:to-blue-600"
                                >
                                    <Link href={item.href}>
                                        <span
                                            className={`flex-1 text-right text-[14px] group-data-[collapsible=icon]:hidden ${
                                                isActive
                                                    ? 'font-semibold text-white'
                                                    : 'font-medium text-slate-900 dark:text-slate-100'
                                            }`}
                                        >
                                            {item.label}
                                        </span>
                                        <div
                                            className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg transition-colors duration-200 group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:bg-transparent ${
                                                isActive
                                                    ? 'bg-white/20'
                                                    : 'bg-slate-100 group-hover:bg-white dark:bg-slate-800 dark:group-hover:bg-slate-700'
                                            }`}
                                        >
                                            <Icon
                                                className={`w-[15px] group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-4 ${
                                                    isActive ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                                                }`}
                                                strokeWidth={2.2}
                                            />
                                        </div>
                                    </Link>
                                </SidebarMenuButton>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent
                            side="left"
                            className="border-slate-800 bg-slate-900 font-medium text-white dark:border-slate-700 dark:bg-slate-800"
                        >
                            <p className="font-semibold">{item.label}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </SidebarMenuItem>
        );
    };

    const renderGroup = (group: DashboardNavigationGroup) => {
        const styles = dashboardNavigationGroupStyles[group.key];
        const isOpen = openGroups[group.key];

        return (
            <Collapsible
                key={group.key}
                open={isOpen}
                onOpenChange={(value) => setGroupOpen(group.key, value)}
                className="border-b border-slate-200/60 dark:border-slate-700"
            >
                <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                    <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                        <SidebarGroupLabel
                            className={`group flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-right text-xs font-bold uppercase tracking-wide text-slate-500 transition-all duration-200 dark:text-slate-400 ${styles.sidebarHoverClass}`}
                        >
                            <span className="flex-1 text-right text-sm">{group.title}</span>
                            <div
                                className="ml-2 transition-transform duration-300 ease-in-out"
                                style={{
                                    transform: isOpen ? 'rotate(0deg)' : 'rotate(90deg)',
                                }}
                            >
                                <ChevronDown className="h-4 w-4" />
                            </div>
                        </SidebarGroupLabel>
                    </CollapsibleTrigger>
                    <div className={`mx-2 mb-2 hidden h-1 rounded-full group-data-[collapsible=icon]:block ${styles.sidebarAccentClass}`} />
                    <CollapsibleContent className="transition-all duration-300 ease-in-out">
                        <SidebarGroupContent>
                            <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                {group.items.map(renderMenuItem)}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </CollapsibleContent>
                </SidebarGroup>
            </Collapsible>
        );
    };

    const renderEvaluationSummaryGroup = () => {
        if (!evaluationSummaryItem) {
            return null;
        }

        const styles = dashboardNavigationGroupStyles.reports;
        const isOpen = openGroups.reports;

        return (
            <Collapsible
                key="reports-direct"
                open={isOpen}
                onOpenChange={(value) => setGroupOpen('reports', value)}
                className="border-b border-slate-200/60 dark:border-slate-700"
            >
                <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                    <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                        <SidebarGroupLabel
                            className={`group flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-right text-xs font-bold uppercase tracking-wide text-slate-500 transition-all duration-200 dark:text-slate-400 ${styles.sidebarHoverClass}`}
                        >
                            <span className="flex-1 text-right text-sm">التقارير</span>
                            <div
                                className="ml-2 transition-transform duration-300 ease-in-out"
                                style={{
                                    transform: isOpen ? 'rotate(0deg)' : 'rotate(90deg)',
                                }}
                            >
                                <ChevronDown className="h-4 w-4" />
                            </div>
                        </SidebarGroupLabel>
                    </CollapsibleTrigger>
                    <div className={`mx-2 mb-2 hidden h-1 rounded-full group-data-[collapsible=icon]:block ${styles.sidebarAccentClass}`} />
                    <CollapsibleContent className="transition-all duration-300 ease-in-out">
                        <SidebarGroupContent>
                            <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                {renderMenuItem(evaluationSummaryItem)}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </CollapsibleContent>
                </SidebarGroup>
            </Collapsible>
        );
    };

    return (
        <Sidebar
            collapsible="icon"
            className="border-l border-slate-200/80 bg-gradient-to-b from-slate-50 to-white dark:border-slate-800 dark:from-slate-900 dark:to-slate-950"
            side="right"
            dir="rtl"
        >
            <SidebarHeader className="border-b border-slate-200/80 bg-white/50 p-4 backdrop-blur-sm group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:pt-3 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="mb-6 flex flex-row-reverse items-center gap-3 group-data-[collapsible=icon]:mb-3 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2">
                    <div className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 shadow-xl shadow-blue-500/40 group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:rounded-xl group-data-[collapsible=icon]:shadow-md">
                        <div className="absolute inset-0 rounded-2xl bg-white/20 blur-sm group-data-[collapsible=icon]:rounded-xl" />
                        <Shield
                            className="relative z-10 h-6 w-6 text-white group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-5"
                            strokeWidth={2.5}
                        />
                    </div>
                    <div className="flex-1 overflow-hidden group-data-[collapsible=icon]:hidden">
                        <p className="truncate text-base font-bold uppercase tracking-wide text-slate-900 dark:text-slate-100">
                            {page.props.defaultDepartment?.name || ''}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                            {page.props.defaultDepartment?.header_center_text?.split('\n')[0] || ''}
                        </p>
                    </div>
                    <SidebarTrigger className="mr-auto flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200 hover:bg-slate-200/60 group-data-[collapsible=icon]:mr-0 dark:hover:bg-slate-800">
                        <ChevronLeft className="h-4 w-4 text-slate-600 transition-transform duration-300 group-data-[collapsible=icon]:rotate-180 dark:text-slate-400" />
                    </SidebarTrigger>
                </div>

                <TooltipProvider delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="flex cursor-pointer flex-col items-center justify-center gap-3 group-data-[collapsible=icon]:gap-0">
                                <Avatar className="h-24 w-24 border-3 border-blue-300 shadow-xl ring-4 ring-blue-100 transition-all duration-300 group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:border-2 group-data-[collapsible=icon]:border-blue-400 group-data-[collapsible=icon]:ring-1">
                                    <AvatarFallback className="bg-gradient-to-br from-blue-600 to-blue-700 text-white group-data-[collapsible=icon]:p-1">
                                        <img
                                            src={
                                                page.props.defaultDepartment?.logo
                                                    ? `/storage/${page.props.defaultDepartment.logo}`
                                                    : page.props.systemLogo
                                                      ? `/storage/${page.props.systemLogo}`
                                                      : LogoIcon
                                            }
                                            alt="User Logo"
                                            className="h-full w-full object-cover"
                                        />
                                    </AvatarFallback>
                                </Avatar>
                                <p className="text-center text-base font-bold text-slate-900 group-data-[collapsible=icon]:hidden dark:text-slate-100">
                                    {user?.name}
                                </p>
                                {auth?.roles && auth.roles.length > 0 && (
                                    <Badge
                                        variant={auth.roles[0] === 'officer' ? 'default' : 'secondary'}
                                        className={`border-0 text-xs font-semibold text-white shadow-md hover:shadow-lg group-data-[collapsible=icon]:hidden ${
                                            auth.roles[0] === 'officer'
                                                ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-500 dark:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700'
                                                : auth.roles[0] === 'soldier'
                                                  ? 'bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 dark:from-slate-500 dark:to-slate-600 dark:hover:from-slate-600 dark:hover:to-slate-700'
                                                  : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 dark:from-purple-500 dark:to-purple-600 dark:hover:from-purple-600 dark:hover:to-purple-700'
                                        }`}
                                    >
                                        {auth.roles[0] === 'officer'
                                            ? 'ضابط'
                                            : auth.roles[0] === 'soldier'
                                              ? 'عسكري'
                                              : auth.roles[0]}
                                    </Badge>
                                )}
                            </div>
                        </TooltipTrigger>
                        <TooltipContent
                            side="left"
                            className="border-slate-800 bg-slate-900 text-white dark:border-slate-700 dark:bg-slate-800"
                        >
                            <p className="text-base font-bold">{user?.name}</p>
                            {auth?.roles && auth.roles.length > 0 && (
                                <p className="mt-1 text-xs font-medium opacity-80">
                                    {auth.roles[0] === 'officer'
                                        ? 'ضابط'
                                        : auth.roles[0] === 'soldier'
                                          ? 'عسكري'
                                          : auth.roles[0]}
                                </p>
                            )}
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </SidebarHeader>

            <SidebarContent className="px-3 py-1 group-data-[collapsible=icon]:px-1.5 group-data-[collapsible=icon]:py-3">
                <div className="border-b border-slate-200/60 pb-2 pt-1 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center dark:border-slate-700">
                    <SidebarMenu className="group-data-[collapsible=icon]:w-auto">
                        <SidebarMenuItem>
                            <TooltipProvider delayDuration={0}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="w-full group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:w-auto">
                                            {(() => {
                                                const isGatewayActive = currentPage === '/dashboard/test';
                                                return (
                                                    <SidebarMenuButton
                                                        asChild
                                                        isActive={isGatewayActive}
                                                        id={isGatewayActive ? 'active-sidebar-item' : undefined}
                                                        className="group h-11 w-full flex-row-reverse justify-end gap-3 rounded-xl font-medium transition-all duration-200 hover:bg-blue-50/80 hover:shadow-sm data-[active=true]:bg-gradient-to-l data-[active=true]:from-blue-600 data-[active=true]:to-blue-700 data-[active=true]:shadow-md data-[active=true]:shadow-blue-500/20 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:p-2 dark:hover:bg-blue-900/20 dark:data-[active=true]:from-blue-500 dark:data-[active=true]:to-blue-600"
                                                    >
                                                        <Link href="/dashboard/test">
                                                            <span className={`flex-1 text-right text-[15px] font-semibold group-data-[collapsible=icon]:hidden ${isGatewayActive ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
                                                                بوابة النظام
                                                            </span>
                                                            <div className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg transition-colors duration-200 group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:bg-transparent ${isGatewayActive ? 'bg-white/20' : 'bg-slate-100 group-hover:bg-white dark:bg-slate-800 dark:group-hover:bg-slate-700'}`}>
                                                                <ExternalLink
                                                                    className={`w-[15px] group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-4 ${isGatewayActive ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}
                                                                    strokeWidth={2.2}
                                                                />
                                                            </div>
                                                        </Link>
                                                    </SidebarMenuButton>
                                                );
                                            })()}
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent
                                        side="left"
                                        className="border-blue-700 bg-blue-600 font-medium text-white dark:border-blue-600 dark:bg-blue-500"
                                    >
                                        <p className="font-semibold">بوابة النظام</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </div>
                {visibleGroups.map((group) => (
                    <Fragment key={group.key}>
                        {group.key === 'admin' && renderEvaluationSummaryGroup()}
                        {renderGroup(group)}
                    </Fragment>
                ))}
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200/80 bg-white/30 p-3 backdrop-blur-sm group-data-[collapsible=icon]:p-2 dark:border-slate-800 dark:bg-slate-900/30">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="w-full group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:w-auto">
                                        <SidebarMenuButton
                                            onClick={logout}
                                            className="group h-11 w-full flex-row-reverse justify-end gap-3 rounded-xl border border-red-200/60 font-medium text-red-600 transition-all duration-200 hover:border-transparent hover:bg-gradient-to-l hover:from-red-600 hover:to-red-700 hover:text-white hover:shadow-md hover:shadow-red-500/20 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:p-2 dark:border-red-800/60 dark:text-red-400 dark:hover:from-red-500 dark:hover:to-red-600"
                                        >
                                            <span className="flex-1 text-right text-[15px] font-semibold group-data-[collapsible=icon]:hidden">
                                                تسجيل الخروج
                                            </span>
                                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-red-50 transition-colors duration-200 group-hover:bg-white/20 group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:bg-transparent dark:bg-red-900/20">
                                                <LogOut
                                                    className="h-[18px] w-[18px] group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-5"
                                                    strokeWidth={2.2}
                                                />
                                            </div>
                                        </SidebarMenuButton>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent
                                    side="left"
                                    className="border-red-700 bg-red-600 font-medium text-white dark:border-red-600 dark:bg-red-500"
                                >
                                    <p className="font-semibold">تسجيل الخروج</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}

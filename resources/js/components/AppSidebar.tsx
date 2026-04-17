import { useState, useEffect } from 'react';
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
import {
    Home,
    UserPlus,
    Users,
    ClipboardList,
    FileText,
    Eye,
    Car,
    Calendar,
    LogOut,
    Shield,
    ChevronLeft,
    HardDrive,
    UserCog,
    Plane,
    Shuffle,
    ChevronDown,
    BookOpen,
    FolderOpen,
    Activity,
    Bell,
    Database,
    Briefcase,
    FileSearch,
    EyeOff,
    TrendingUp,
    Clock,
    AlertTriangle,
    ShieldAlert,
    Award,
    Banknote,
    Stethoscope,
    MessageSquareWarning,
    Gavel,
    Printer,
    UserX,
} from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from './ui/tooltip';
import { Separator } from './ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import LogoIcon from '../assets/logo_d_m_m_s-02.svg';
import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { usePermissions } from '@/hooks/usePermissions';

export function AppSidebar() {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const user = auth.user;
    const { can } = usePermissions();

    // Get pathname without query strings for active route detection
    const currentPage = page.url.split('?')[0];
    const logout = () => {
        router.post(route('logout'));
    };

    // Scroll active item into view
    useEffect(() => {
        const timer = setTimeout(() => {
            const activeItem = document.getElementById('active-sidebar-item');
            if (activeItem) {
                activeItem.scrollIntoView({ behavior: 'auto', block: 'center' });
            }
        }, 100);
        return () => clearTimeout(timer);
    }, [currentPage]);

    // State for collapsible sections
    const [mainMenuOpen, setMainMenuOpen] = useState(true);
    const [dataMenuOpen, setDataMenuOpen] = useState(true);
    const [inquiryMenuOpen, setInquiryMenuOpen] = useState(true);
    const [infoMenuOpen, setInfoMenuOpen] = useState(true);
    const [ledger43MenuOpen, setLedger43MenuOpen] = useState(true);
    const [settingsMenuOpen, setSettingsMenuOpen] = useState(true);
    const mainMenuItems = [
        { routeName: 'dashboard', href: route('dashboard'), label: 'الرئيسية', icon: Home, permission: 'view-dashboard' },
        { routeName: 'rank-overview', href: route('rank-overview'), label: 'الدرجات', icon: Shield, permission: 'view-rank-overview' },
        { routeName: 'departments.index', href: route('departments.index'), label: 'الجهات', icon: Users, permission: 'view-department-overview' },
        { routeName: 'departments.default-sub-departments', href: route('departments.default-sub-departments'), label: 'الأقسام الفرعية', icon: Database, permission: 'view-department-overview' },
        { routeName: 'persons.add', href: route('persons.add'), label: 'إضافة فرد', icon: UserPlus, permission: 'add-personnel' },
        { routeName: 'persons.index', href: route('persons.index'), label: 'إدارة الأفراد', icon: Users, permission: 'view-personnel' },
    ];

    const inquiryMenuItems = [
        { routeName: 'personnel.inquiry', href: route('personnel.inquiry'), label: 'الإستعلامات', icon: FileSearch, permission: 'view-personnel' },
    ];

    const dataMenuItems = [
        { routeName: 'ledgers.*', href: route('ledgers.index'), label: 'الدفاتر', icon: BookOpen, permission: 'view-ledgers' },
        { routeName: 'person-records*', href: route('person-records'), label: 'السجلات', icon: FolderOpen, permission: 'view-person-records' },
    ];

    const infoMenuItems = [
        { routeName: 'vacations.index', href: route('vacations.index'), label: 'الأجازات', icon: Calendar, permission: 'view-vacations' },
        { routeName: 'missions.index', href: route('missions.index'), label: 'المأموريات', icon: Briefcase, permission: 'view-missions' },
        { routeName: 'secondments.index', href: route('secondments.index'), label: 'الإنتداب', icon: FileSearch, permission: 'view-secondments' },
        { routeName: 'secret-monitoring.index', href: route('secret-monitoring.index'), label: 'الملاحظة السرية', icon: EyeOff, permission: 'view-secret-monitoring' },
        { routeName: 'teams.index', href: route('teams.index'), label: 'الفرق', icon: Users, permission: 'view-teams' },
        { routeName: 'teams.report', href: route('teams.report'), label: 'تقرير الفرق', icon: FileText, permission: 'view-teams' },
        { routeName: 'cultural-parade.index', href: route('cultural-parade.index'), label: 'الطابور الثقافي', icon: ClipboardList, permission: 'view-cultural-parade' },
        { routeName: 'promotions.index', href: route('promotions.index'), label: 'الترقيات', icon: TrendingUp, permission: 'view-ledgers' },
    ];

    const ledger43MenuItems = [
        { routeName: 'reports.ledger43', href: route('reports.ledger43'), label: 'دفتر ٤٣', icon: ClipboardList, permission: 'view-ledgers' },
        { routeName: 'absences.index', href: route('absences.index'), label: 'الغياب', icon: UserX, permission: 'view-absences' },
        { routeName: 'hospitals.index', href: route('hospitals.index'), label: 'المستشفى', icon: Stethoscope, permission: 'view-absences' },
        { routeName: 'rests.index', href: route('rests.index'), label: 'الراحات', icon: Clock, permission: 'view-rests' },
    ];

    const settingsItems = [
        { routeName: 'users.index', href: route('users.index'), label: 'إدارة المستخدمين', icon: UserCog, permission: 'view-users' },
        { routeName: 'reminders.index', href: route('reminders.index'), label: 'التنبيهات والمتابعة', icon: Clock, permission: 'view-reminders' },
        { routeName: 'notifications.settings', href: route('notifications.settings'), label: 'إدارة الإشعارات', icon: Bell, permission: 'manage-notification-settings' },
        { routeName: 'settings.print', href: route('settings.print'), label: 'إعدادات الطباعة والنظام', icon: Printer, permission: 'manage-settings' },
        { routeName: 'backup.index', href: route('backup.index'), label: 'النسخ الاحتياطي', icon: HardDrive, permission: 'manage-backup' },
        { routeName: 'activity-log.*', href: route('activity-log.index'), label: 'سجل النشاط', icon: Activity, permission: 'view-activity-logs' },
    ];

    // Filter menu items based on permissions
    const visibleMainItems = mainMenuItems.filter(item => !item.permission || can(item.permission));
    const visibleInquiryItems = inquiryMenuItems.filter(item => !item.permission || can(item.permission));
    const visibleDataItems = dataMenuItems.filter(item => !item.permission || can(item.permission));
    const visibleInfoItems = infoMenuItems.filter(item => !item.permission || can(item.permission));
    const visibleLedger43Items = ledger43MenuItems.filter(item => !item.permission || can(item.permission));
    const visibleSettingsItems = settingsItems.filter(item => !item.permission || can(item.permission));

    const renderMenuItem = (item: any) => {
        // Check if current route matches the routeName (supports wildcards like 'persons.*')
        const isActive = route().current(item.routeName);
        const Icon = item.icon;

        return (
            <SidebarMenuItem key={item.routeName}>
                <TooltipProvider delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="w-full group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:mx-auto">
                                <SidebarMenuButton
                                    onClick={() => router.visit(item.href)}
                                    isActive={isActive}
                                    id={isActive ? 'active-sidebar-item' : undefined}
                                    className="justify-end flex-row-reverse gap-3 h-10 rounded-xl hover:bg-blue-50/80 dark:hover:bg-blue-900/20 hover:shadow-sm data-[active=true]:bg-gradient-to-l data-[active=true]:from-blue-600 data-[active=true]:to-blue-700 dark:data-[active=true]:from-blue-500 dark:data-[active=true]:to-blue-600 data-[active=true]:shadow-md data-[active=true]:shadow-blue-500/20 w-full transition-all duration-200 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-lg font-medium"
                                >
                                    <span className={`flex-1 text-right text-[14px] group-data-[collapsible=icon]:hidden ${isActive ? 'text-white font-semibold' : 'text-slate-900 dark:text-slate-100 font-medium'}`}>
                                        {item.label}
                                    </span>
                                    <div className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors duration-200 flex-shrink-0 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:bg-transparent ${isActive
                                        ? 'bg-white/20'
                                        : 'bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700'
                                        }`}>
                                        <Icon
                                            className={`w-[15px] group-data-[collapsible=icon]:w-4 group-data-[collapsible=icon]:h-5 ${isActive ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}
                                            strokeWidth={2.2}
                                        />
                                    </div>
                                </SidebarMenuButton>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="bg-slate-900 dark:bg-slate-800 text-white border-slate-800 dark:border-slate-700 font-medium">
                            <p className="font-semibold">{item.label}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </SidebarMenuItem>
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
                {/* شعار النظام والزر */}
                <div className="mb-6 flex flex-row-reverse items-center gap-3 group-data-[collapsible=icon]:mb-3 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2">
                    <div className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 shadow-xl shadow-blue-500/40 group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:rounded-xl group-data-[collapsible=icon]:shadow-md">
                        <div className="absolute inset-0 rounded-2xl bg-white/20 blur-sm group-data-[collapsible=icon]:rounded-xl"></div>
                        <Shield
                            className="relative z-10 h-6 w-6 text-white group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-5"
                            strokeWidth={2.5}
                        />
                    </div>
                    <div className="flex-1 overflow-hidden group-data-[collapsible=icon]:hidden">
                        <p className="truncate text-base font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                            {page.props.defaultDepartment?.name || ''}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                            {page.props.defaultDepartment?.header_center_text?.split('\n')[0] || ''}
                        </p>
                    </div>
                    <SidebarTrigger className="mr-auto flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200 group-data-[collapsible=icon]:mr-0 hover:bg-slate-200/60 dark:hover:bg-slate-800">
                        <ChevronLeft className="h-4 w-4 text-slate-600 transition-transform duration-300 group-data-[collapsible=icon]:rotate-180 dark:text-slate-400" />
                    </SidebarTrigger>
                </div>

                {/* معلومات المستخدم - في النص */}
                <TooltipProvider delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="flex cursor-pointer flex-col items-center justify-center gap-3 group-data-[collapsible=icon]:gap-0">
                                {/* الصورة */}
                                <Avatar className="h-24 w-24 border-3 border-blue-300 shadow-xl ring-4 ring-blue-100 transition-all duration-300 group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:border-2 group-data-[collapsible=icon]:border-blue-400 group-data-[collapsible=icon]:ring-1">
                                    <AvatarFallback className="bg-gradient-to-br from-blue-600 to-blue-700 text-white group-data-[collapsible=icon]:p-1">
                                        <img
                                            src={page.props.defaultDepartment?.logo ? `/storage/${page.props.defaultDepartment.logo}` : (page.props.systemLogo ? `/storage/${page.props.systemLogo}` : LogoIcon)}
                                            alt="User Logo"
                                            className="h-full w-full object-cover"
                                        />
                                    </AvatarFallback>
                                </Avatar>
                                {/* الاسم */}
                                <p className="text-center text-base font-bold text-slate-900 group-data-[collapsible=icon]:hidden dark:text-slate-100">
                                    {user?.name}
                                </p>
                                {/* الدرجة */}
                                {auth?.roles && auth.roles.length > 0 && (
                                    <Badge
                                        variant={
                                            auth.roles[0] === 'officer'
                                                ? 'default'
                                                : 'secondary'
                                        }
                                        className={`border-0 text-xs font-semibold text-white shadow-md group-data-[collapsible=icon]:hidden hover:shadow-lg ${auth.roles[0] === 'officer'
                                            ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-500 dark:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700'
                                            : auth.roles[0] === 'soldier'
                                                ? 'bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 dark:from-slate-500 dark:to-slate-600 dark:hover:from-slate-600 dark:hover:to-slate-700'
                                                : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 dark:from-purple-500 dark:to-purple-600 dark:hover:from-purple-600 dark:hover:to-purple-700'
                                            }`}
                                    >
                                        {auth.roles[0] === 'officer' ? 'ضابط' : auth.roles[0] === 'soldier' ? 'عسكري' : auth.roles[0]}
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
                {/* القائمة الرئيسية */}
                {visibleMainItems.length > 0 && (
                    <Collapsible
                        open={mainMenuOpen}
                        onOpenChange={setMainMenuOpen}
                        className="border-b border-slate-200/60 dark:border-slate-700"
                    >
                        <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                            <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                                <SidebarGroupLabel className="group flex cursor-pointer items-center justify-between rounded-lg px-4 text-right text-xs font-bold tracking-wide text-slate-500 uppercase transition-all duration-200 hover:bg-blue-50/50 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-blue-900/10 dark:hover:text-blue-400">
                                    {/* <ChevronDown className={`w-4 h-4 ml-2 transition-all duration-300 ease-in-out transform ${mainMenuOpen ? 'rotate-0 scale-100' : '-rotate-90 scale-90'}`} /> */}
                                    <span className="flex-1 text-right text-sm">
                                        القائمة الرئيسية
                                    </span>
                                    <div
                                        className="ml-2 transition-transform duration-300 ease-in-out"
                                        style={{
                                            transform: mainMenuOpen
                                                ? 'rotate(0deg)'
                                                : 'rotate(90deg)',
                                        }}
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </div>
                                </SidebarGroupLabel>
                            </CollapsibleTrigger>
                            {/* عنوان ثابت في حالة الطي */}
                            <div className="mx-2 mb-2 hidden h-1 rounded-full bg-blue-500/20 group-data-[collapsible=icon]:block" />
                            <CollapsibleContent className="transition-all duration-300 ease-in-out">
                                <SidebarGroupContent>
                                    <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                        {visibleMainItems.map(renderMenuItem)}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </CollapsibleContent>
                        </SidebarGroup>
                    </Collapsible>
                )}

                {/* الاستعلامات */}
                {visibleInquiryItems.length > 0 && (
                    <Collapsible
                        open={inquiryMenuOpen}
                        onOpenChange={setInquiryMenuOpen}
                        className="border-b border-slate-200/60 dark:border-slate-700"
                    >
                        <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                            <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                                <SidebarGroupLabel className="group flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-right text-xs font-bold tracking-wide text-slate-500 uppercase transition-all duration-200 hover:bg-orange-50/50 hover:text-orange-600 dark:text-slate-400 dark:hover:bg-orange-900/10 dark:hover:text-orange-400">
                                    <span className="flex-1 text-right text-sm">
                                        الاستعلامات
                                    </span>
                                    <div
                                        className="ml-2 transition-transform duration-300 ease-in-out"
                                        style={{
                                            transform: inquiryMenuOpen
                                                ? 'rotate(0deg)'
                                                : 'rotate(90deg)',
                                        }}
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </div>
                                </SidebarGroupLabel>
                            </CollapsibleTrigger>
                            <div className="mx-2 mb-2 hidden h-1 rounded-full bg-orange-500/20 group-data-[collapsible=icon]:block" />
                            <CollapsibleContent className="transition-all duration-300 ease-in-out">
                                <SidebarGroupContent>
                                    <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                        {visibleInquiryItems.map(renderMenuItem)}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </CollapsibleContent>
                        </SidebarGroup>
                    </Collapsible>
                )}

                {/* <Separator className="my-4 bg-slate-200/60 dark:bg-slate-700 group-data-[collapsible=icon]:my-2.5" /> */}

                {/* دفتر ٤٣ */}
                {visibleLedger43Items.length > 0 && (
                    <Collapsible
                        open={ledger43MenuOpen}
                        onOpenChange={setLedger43MenuOpen}
                        className="border-b border-slate-200/60 dark:border-slate-700"
                    >
                        <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                            <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                                <SidebarGroupLabel className="group flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-right text-xs font-bold tracking-wide text-slate-500 uppercase transition-all duration-200 hover:bg-red-50/50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-900/10 dark:hover:text-red-400">
                                    <span className="flex-1 text-right text-sm">
                                        ٤٣
                                    </span>
                                    <div
                                        className="ml-2 transition-transform duration-300 ease-in-out"
                                        style={{
                                            transform: ledger43MenuOpen
                                                ? 'rotate(0deg)'
                                                : 'rotate(90deg)',
                                        }}
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </div>
                                </SidebarGroupLabel>
                            </CollapsibleTrigger>
                            {/* عنوان ثابت في حالة الطي */}
                            <div className="mx-2 mb-2 hidden h-1 rounded-full bg-red-500/20 group-data-[collapsible=icon]:block" />
                            <CollapsibleContent className="transition-all duration-300 ease-in-out">
                                <SidebarGroupContent>
                                    <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                        {visibleLedger43Items.map(renderMenuItem)}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </CollapsibleContent>
                        </SidebarGroup>
                    </Collapsible>
                )}

                {/* الدفاتر والسجلات */}
                {visibleDataItems.length > 0 && (
                    <Collapsible
                        open={dataMenuOpen}
                        onOpenChange={setDataMenuOpen}
                        className="border-b border-slate-200/60 dark:border-slate-700"
                    >
                        <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                            <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                                <SidebarGroupLabel className="group flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-right text-xs font-bold tracking-wide text-slate-500 uppercase transition-all duration-200 hover:bg-green-50/50 hover:text-green-600 dark:text-slate-400 dark:hover:bg-green-900/10 dark:hover:text-green-400">
                                    {/* <ChevronDown className={`w-4 h-4 ml-2 transition-all duration-300 ease-in-out transform ${dataMenuOpen ? 'rotate-0 scale-100' : '-rotate-90 scale-90'}`} /> */}

                                    <span className="flex-1 text-right text-sm">
                                        الدفاتر والسجلات
                                    </span>

                                    <div
                                        className="ml-2 transition-transform duration-300 ease-in-out"
                                        style={{
                                            transform: dataMenuOpen
                                                ? 'rotate(0deg)'
                                                : 'rotate(90deg)',
                                        }}
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </div>
                                </SidebarGroupLabel>
                            </CollapsibleTrigger>
                            {/* عنوان ثابت في حالة الطي */}
                            <div className="mx-2 mb-2 hidden h-1 rounded-full bg-green-500/20 group-data-[collapsible=icon]:block" />
                            <CollapsibleContent className="transition-all duration-300 ease-in-out">
                                <SidebarGroupContent>
                                    <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                        {visibleDataItems.map(renderMenuItem)}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </CollapsibleContent>
                        </SidebarGroup>
                    </Collapsible>
                )}

                {/* البيانات */}
                {visibleInfoItems.length > 0 && (
                    <Collapsible
                        open={infoMenuOpen}
                        onOpenChange={setInfoMenuOpen}
                        className="border-b border-slate-200/60 dark:border-slate-700"
                    >
                        <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                            <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                                <SidebarGroupLabel className="group flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-right text-xs font-bold tracking-wide text-slate-500 uppercase transition-all duration-200 hover:bg-cyan-50/50 hover:text-cyan-600 dark:text-slate-400 dark:hover:bg-cyan-900/10 dark:hover:text-cyan-400">
                                    <span className="flex-1 text-right text-sm">
                                        البيانات
                                    </span>
                                    <div
                                        className="ml-2 transition-transform duration-300 ease-in-out"
                                        style={{
                                            transform: infoMenuOpen
                                                ? 'rotate(0deg)'
                                                : 'rotate(90deg)',
                                        }}
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </div>
                                </SidebarGroupLabel>
                            </CollapsibleTrigger>
                            {/* عنوان ثابت في حالة الطي */}
                            <div className="mx-2 mb-2 hidden h-1 rounded-full bg-cyan-500/20 group-data-[collapsible=icon]:block" />
                            <CollapsibleContent className="transition-all duration-300 ease-in-out">
                                <SidebarGroupContent>
                                    <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                        {visibleInfoItems.map(renderMenuItem)}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </CollapsibleContent>
                        </SidebarGroup>
                    </Collapsible>
                )}

                {visibleSettingsItems.length > 0 && (
                    <>
                        {/* <Separator className="my-4 bg-slate-200/60 dark:bg-slate-700 group-data-[collapsible=icon]:my-2.5" /> */}
                        <Collapsible
                            open={settingsMenuOpen}
                            onOpenChange={setSettingsMenuOpen}
                        >
                            <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                                <CollapsibleTrigger className="w-full group-data-[collapsible=icon]:hidden">
                                    <SidebarGroupLabel className="group mb-2 flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-right text-xs font-bold tracking-wide text-slate-500 uppercase transition-all duration-200 hover:bg-purple-50/50 hover:text-purple-600 dark:text-slate-400 dark:hover:bg-purple-900/10 dark:hover:text-purple-400">
                                        {/* <ChevronDown className={`w-4 h-4 ml-2 transition-all duration-300 ease-in-out transform ${settingsMenuOpen ? 'rotate-0 scale-100' : '-rotate-90 scale-90'}`} /> */}

                                        <span className="flex-1 text-right text-sm">
                                            الإدارة والصيانة
                                        </span>

                                        <div
                                            className="ml-2 transition-transform duration-300 ease-in-out"
                                            style={{
                                                transform: settingsMenuOpen
                                                    ? 'rotate(0deg)'
                                                    : 'rotate(90deg)',
                                            }}
                                        >
                                            <ChevronDown className="h-4 w-4" />
                                        </div>
                                    </SidebarGroupLabel>
                                </CollapsibleTrigger>
                                {/* عنوان ثابت في حالة الطي */}
                                <div className="mx-2 mb-2 hidden h-1 rounded-full bg-purple-500/20 group-data-[collapsible=icon]:block" />
                                <CollapsibleContent className="transition-all duration-300 ease-in-out">
                                    <SidebarGroupContent>
                                        <SidebarMenu className="mt-1 space-y-1.5 group-data-[collapsible=icon]:space-y-2">
                                            {visibleSettingsItems.map(
                                                renderMenuItem,
                                            )}
                                        </SidebarMenu>
                                    </SidebarGroupContent>
                                </CollapsibleContent>
                            </SidebarGroup>
                        </Collapsible>
                    </>
                )}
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
                                            className="group h-11 w-full flex-row-reverse justify-end gap-3 rounded-xl border border-red-200/60 font-medium text-red-600 transition-all duration-200 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:p-2 hover:border-transparent hover:bg-gradient-to-l hover:from-red-600 hover:to-red-700 hover:text-white hover:shadow-md hover:shadow-red-500/20 dark:border-red-800/60 dark:text-red-400 dark:hover:from-red-500 dark:hover:to-red-600"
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


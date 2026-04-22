import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { DashboardPersonnelStatistics } from '@/components/DashboardPersonnelStatistics';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Button } from '@/components/ui/button';
import { usePermissions } from '@/hooks/usePermissions';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { formatDateArabic, toArabicNumerals } from '@/lib/utils';
import { type PersonnelStatistics, type SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    AlertTriangle,
    Award,
    Banknote,
    Building2,
    Calendar,
    Car,
    ClipboardList,
    Database,
    LayoutDashboard,
    MessageSquareWarning,
    ShieldAlert,
    Stethoscope,
    TrendingUp,
    Users,
} from 'lucide-react';
import { route } from 'ziggy-js';

export default function Dashboard() {
    const { can } = usePermissions();
    const {
        personnel_total,
        drivers_total,
        today_leaves_count,
        evaluation_due_count,
        globalNotifications,
        statistics: statsData,
        default_department,
        sub_department_stats,
    } = usePage<SharedData>().props;
    const statistics = statsData as PersonnelStatistics | undefined;

    // حساب الإحصائيات
    const totalPersonnel = personnel_total;
    const drivers = drivers_total;
    const todayLeavesCount = today_leaves_count || 0;
    const eligibleForEvaluation = evaluation_due_count || 0;

    const statCards = [
        {
            title: 'القوة كاملة',
            value: totalPersonnel,
            icon: Users,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            onClick: () => router.visit(route('dashboard.full-force')),
            permission: 'view-personnel',
        },
        {
            title: 'السائقين',
            value: drivers,
            icon: Car,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            onClick: () => router.visit(route('dashboard.drivers')),
            permission: 'view-personnel',
        },
        {
            title: 'الإجازات اليوم',
            value: todayLeavesCount,
            icon: Calendar,
            color: 'text-amber-600',
            bgColor: 'bg-amber-50',
            onClick: () => router.visit(route('vacations.index')),
            permission: 'view-vacations',
        },
        {
            title: 'التقييم',
            value: eligibleForEvaluation,
            icon: ClipboardList,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            onClick: () => router.visit('/dashboard/evaluation'),
            permission: 'view-ledgers',
        },
    ].filter((card) => !card.permission || can(card.permission));

    const alerts =
        globalNotifications?.recent.map((n: any) => ({
            id: n.id,
            type: n.type,
            message: n.message,
            date: formatDateArabic(n.created_at),
        })) || [];

    const quickLinks = [
        {
            label: 'الجزاءات',
            page: route('dashboard.penalties'),
            icon: AlertTriangle,
            color: 'text-red-600',
            bgColor: 'bg-red-50',
            darkBg: 'dark:bg-red-900/20',
            permission: 'view-dashboard',
        },
        {
            label: 'ممنوعين من السلاح',
            page: route('dashboard.weapons-ban'),
            icon: ShieldAlert,
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
            darkBg: 'dark:bg-orange-900/20',
            permission: 'view-dashboard',
        },
        {
            label: 'المعاملين بقرارات طبية',
            page: route('reports.medical'),
            icon: Activity,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            darkBg: 'dark:bg-blue-900/20',
            permission: 'view-ledgers',
        },
        {
            label: 'العلاوات التشجيعية',
            page: route('reports.incentive'),
            icon: Award,
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
            darkBg: 'dark:bg-yellow-900/20',
            permission: 'view-ledgers',
        },
        {
            label: 'تقرير النفقة',
            page: route('reports.alimony'),
            icon: Banknote,
            color: 'text-amber-600',
            bgColor: 'bg-amber-50',
            darkBg: 'dark:bg-amber-900/20',
            permission: 'view-ledgers',
        },
        {
            label: 'تقرير المرضى',
            page: route('reports.disease'),
            icon: Stethoscope,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            darkBg: 'dark:bg-blue-900/20',
            permission: 'view-ledgers',
        },
        {
            label: 'الشكاوى',
            page: route('reports.complaints'),
            icon: MessageSquareWarning,
            color: 'text-rose-600',
            bgColor: 'bg-rose-50',
            darkBg: 'dark:bg-rose-900/20',
            permission: 'view-ledgers',
        },
        {
            label: 'الأحكام القضائية',
            page: route('reports.judicial'),
            icon: MessageSquareWarning,
            color: 'text-cyan-600',
            bgColor: 'bg-cyan-50',
            darkBg: 'dark:bg-cyan-900/20',
            permission: 'view-ledgers',
        },
        {
            label: 'توزيع القوة',
            page: route('departments.index'),
            icon: LayoutDashboard,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50',
            darkBg: 'dark:bg-emerald-900/20',
            permission: 'view-department-overview',
        },
        {
            label: 'النسخ الاحتياطي',
            page: route('backup.index'),
            icon: Database,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            darkBg: 'dark:bg-purple-900/20',
            permission: 'manage-backup',
        },
    ].filter((link) => !link.permission || can(link.permission));

    return (
        <DashboardLayout>
            <div className="space-y-4 sm:space-y-5 md:space-y-6" dir="rtl">
                {/* العنوان */}
                <PageGradientHeader
                    title={
                        default_department
                            ? `لوحة التحكم - ${default_department.name}`
                            : 'لوحة التحكم'
                    }
                    description="نظرة عامة على بيانات الأفراد والإحصائيات"
                />

                {/* بطاقات الإحصائيات */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:gap-5 lg:grid-cols-4">
                    {statCards.map((card: any, index: number) => (
                        <Card
                            key={index}
                            className="cursor-pointer border-2 bg-white pb-4 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-slate-800"
                            onClick={card.onClick}
                        >
                            <CardHeader className="flex flex-row-reverse items-center justify-between pb-3">
                                <div
                                    className={`rounded-xl p-4 ${card.bgColor} dark:bg-opacity-20 shadow-md`}
                                >
                                    <card.icon
                                        className={`h-7 w-7 ${card.color} dark:brightness-125`}
                                    />
                                </div>
                                <CardTitle className="text-lg font-bold text-slate-700 sm:text-xl dark:text-slate-200">
                                    {card.title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-baseline justify-end gap-2">
                                    <span className="font-mono text-4xl font-semibold text-slate-800 dark:text-slate-100">
                                        {toArabicNumerals(card.value)}
                                    </span>
                                    <span className="text-sm text-slate-500 dark:text-slate-400">
                                        فرد
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* الصف الثاني */}
                <div
                    className={`grid grid-cols-1 ${can('view-notifications') ? 'md:grid-cols-2' : 'grid-cols-1'} gap-4 sm:gap-5 md:gap-6`}
                >
                    {/* الوصول السريع */}
                    <Card className="overflow-hidden border-2 bg-white shadow-lg dark:bg-slate-800">
                        <CardHeader className="border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800">
                            <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                                <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                وصول سريع
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-6">
                            <div className="grid grid-cols-2 gap-3">
                                {quickLinks.map((link: any, index: number) => (
                                    <button
                                        key={index}
                                        onClick={() => router.visit(link.page)}
                                        className="group flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-slate-200 bg-slate-50/50 p-4 transition-all duration-300 hover:border-blue-200 hover:bg-white hover:shadow-xl dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-800 dark:hover:bg-slate-800"
                                    >
                                        <div
                                            className={`rounded-xl p-3 ${link.bgColor} ${link.darkBg} transition-transform duration-300 group-hover:scale-110`}
                                        >
                                            <link.icon
                                                className={`h-6 w-6 ${link.color}`}
                                            />
                                        </div>
                                        <span className="text-center text-xs font-bold text-slate-700 sm:text-sm dark:text-slate-200">
                                            {link.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* التنبيهات */}
                    {can('view-notifications') && (
                        <Card className="border-2 bg-white shadow-lg dark:bg-slate-800">
                            <CardHeader className="border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800">
                                <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                                    <AlertCircle className="h-6 w-6 text-amber-600 dark:text-amber-500" />
                                    التنبيهات الهامة
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 pt-4 sm:space-y-3 sm:pt-6">
                                {alerts.length > 0 ? (
                                    alerts.map((alert: any) => (
                                        <div
                                            key={alert.id}
                                            className="flex flex-row-reverse items-start gap-4 rounded-xl border border-slate-100 bg-gradient-to-l from-slate-50 to-white p-4 transition-all hover:shadow-md dark:border-slate-600 dark:from-slate-700 dark:to-slate-700"
                                        >
                                            <AlertCircle
                                                className={`mt-0.5 h-6 w-6 flex-shrink-0 ${
                                                    alert.type === 'warning'
                                                        ? 'text-amber-500 dark:text-amber-400'
                                                        : 'text-blue-600 dark:text-blue-400'
                                                }`}
                                            />
                                            <div className="flex-1 text-right">
                                                <p className="text-xs text-slate-700 sm:text-sm dark:text-slate-200">
                                                    {alert.message}
                                                </p>
                                                <p className="mt-1 text-[10px] text-slate-500 sm:mt-1.5 sm:text-xs dark:text-slate-400">
                                                    {alert.date}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="rounded-lg bg-slate-50 py-6 text-center text-sm text-slate-500 sm:rounded-xl sm:py-8 sm:text-base dark:bg-slate-700 dark:text-slate-400">
                                        لا توجد تنبيهات
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* مخططات الإحصائيات */}
                {statistics && (
                    <DashboardPersonnelStatistics statistics={statistics} />
                )}

                {/* توزيع القوة على الأقسام الفرعية */}
                {default_department &&
                    sub_department_stats &&
                    sub_department_stats.length > 0 && (
                        <Card className="border-2 bg-white shadow-lg dark:bg-slate-800">
                            <CardHeader className="border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800">
                                <CardTitle className="flex w-full items-center justify-between text-slate-800 dark:text-slate-100">
                                    <div className="flex items-center gap-3">
                                        <Building2 className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                                        توزيع القوة - {default_department.name}
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 gap-2 border-slate-200 text-xs hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                                        onClick={() =>
                                            router.visit(
                                                route(
                                                    'departments.default-sub-departments',
                                                    { from: 'dashboard' },
                                                ),
                                            )
                                        }
                                    >
                                        عرض الكل
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                                    {[...sub_department_stats]
                                        .sort(
                                            (a, b) =>
                                                (b.personnels_count || 0) -
                                                (a.personnels_count || 0),
                                        )
                                        .map((sub: any) => (
                                            <div
                                                key={sub.id}
                                                onClick={() =>
                                                    router.visit(
                                                        route(
                                                            'sub-department.show',
                                                            {
                                                                id: sub.id,
                                                                from: 'dashboard',
                                                            },
                                                        ),
                                                    )
                                                }
                                                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-all hover:scale-[1.02] hover:bg-white hover:shadow-lg dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-700"
                                            >
                                                <span className="mb-2 line-clamp-2 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                                                    {toArabicNumerals(sub.name)}
                                                </span>

                                                {sub.breakdown &&
                                                    sub.breakdown.length >
                                                        0 && (
                                                        <div className="mb-3 flex flex-wrap justify-center gap-1">
                                                            {sub.breakdown.map(
                                                                (
                                                                    b: any,
                                                                    i: number,
                                                                ) => (
                                                                    <span
                                                                        key={i}
                                                                        className="rounded-md border border-indigo-100 bg-indigo-50 px-1.5 py-0.5 text-[9px] font-bold text-indigo-600 dark:border-indigo-800/50 dark:bg-indigo-900/30 dark:text-indigo-400"
                                                                    >
                                                                        {toArabicNumerals(
                                                                            b.name,
                                                                        )}
                                                                        :{' '}
                                                                        {toArabicNumerals(
                                                                            b.count,
                                                                        )}
                                                                    </span>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}
                                                <span className="mb-1 text-2xl leading-none font-black text-indigo-600 dark:text-indigo-400">
                                                    {toArabicNumerals(
                                                        sub.personnels_count ||
                                                            0,
                                                    )}
                                                </span>
                                                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                                                    فرد
                                                </span>
                                            </div>
                                        ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
            </div>
        </DashboardLayout>
    );
}

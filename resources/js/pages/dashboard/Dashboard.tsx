import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { DashboardPersonnelStatistics } from '@/components/DashboardPersonnelStatistics';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Button } from '@/components/ui/button';
import { usePermissions } from '@/hooks/usePermissions';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { formatDateArabic, toArabicNumerals, cn } from '@/lib/utils';
import { type PersonnelStatistics, type SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import {
    Activity,
    AlertCircle,
    AlertTriangle,
    Award,
    Banknote,
    Bell,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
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

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ReactSelect } from "@/components/ui/react-select-wrapper";
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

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
        reminders = [],
        due_reminders = [],
    } = usePage<any>().props;
    const statistics = statsData as PersonnelStatistics | undefined;

    const [alertsTab, setAlertsTab] = useState<'alerts' | 'reminders'>('alerts');
    const [alertsSubFilter, setAlertsSubFilter] = useState<'operations' | 'system_alerts'>('system_alerts');
    const [remindersFilter, setRemindersFilter] = useState<'all' | 'upcoming' | 'overdue' | 'finished'>('all');
    const alertedReminders = useRef<Set<number>>(new Set());

    // Optimistic state for reminders and notifications
    const [localReminders, setLocalReminders] = useState(reminders);
    const [localDueReminders, setLocalDueReminders] = useState(due_reminders);
    const [localNotifications, setLocalNotifications] = useState(globalNotifications?.recent || []);

    useEffect(() => {
        setLocalReminders(reminders);
    }, [reminders]);

    useEffect(() => {
        setLocalDueReminders(due_reminders);
    }, [due_reminders]);

    useEffect(() => {
        setLocalNotifications(globalNotifications?.recent || []);
    }, [globalNotifications]);

    const handleDismissReminder = (reminder: any) => {
        // Optimistic update
        if (reminder.isDue) {
            setLocalDueReminders((prev: any[]) => prev.map(r => r.id === reminder.id ? { ...r, is_active: false } : r));
        } else {
            setLocalReminders((prev: any[]) => prev.map(r => r.id === reminder.id ? { ...r, is_active: false } : r));
        }

        router.post(route('reminders.toggle', reminder.id), {}, {
            preserveScroll: true,
            only: ['reminders', 'due_reminders'],
            onSuccess: () => {
                toast.success('تم التحديث بنجاح');
            },
            onError: () => {
                setLocalReminders(reminders);
                setLocalDueReminders(due_reminders);
                toast.error('حدث خطأ ما');
            }
        });
    };

    const handleToggleReminder = (reminder: any) => {
        // Optimistic update
        if (reminder.isDue) {
            setLocalDueReminders((prev: any[]) => prev.map(r => r.id === reminder.id ? { ...r, is_active: !r.is_active } : r));
        } else {
            setLocalReminders((prev: any[]) => prev.map(r => r.id === reminder.id ? { ...r, is_active: !r.is_active } : r));
        }

        router.post(route('reminders.toggle', reminder.id), {}, {
            preserveScroll: true,
            only: ['reminders', 'due_reminders'],
            onSuccess: () => {
                toast.success(reminder.is_active ? 'تم تحديد التذكير كمنتهي' : 'تم تفعيل التذكير');
            },
            onError: () => {
                setLocalReminders(reminders);
                setLocalDueReminders(due_reminders);
                toast.error('حدث خطأ ما');
            }
        });
    };

    const handleReminderClick = (reminder: any) => {
        const modelType = reminder.related_model_type || '';
        const isLedgerEntry = modelType.includes('LedgerEntry');

        // Dismiss the reminder when clicked
        handleDismissReminder(reminder);

        if (isLedgerEntry && reminder.meta?.ledger_id) {
            router.visit(route('ledgers.view', reminder.meta.ledger_id), {
                data: {
                    person_id: reminder.meta.person_id,
                    highlight: reminder.meta.entry_id
                }
            });
        } else if (reminder.person?.id) {
            router.visit(route('personnel.view', reminder.person.id));
        }
    };

    const handleAlertClick = (alert: any) => {
        const numericId = alert.id.includes('notif-') ? parseInt(alert.id.replace('notif-', '')) : null;

        // Mark as read in background (fire and forget) — do NOT update state here to avoid re-render cancelling navigation
        if (numericId && !alert.isReminder) {
            fetch(route('notifications.read', numericId), {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as any)?.content,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({})
            }).catch(() => {});
        }

        // Reminder alert → navigate via reminder logic
        if (alert.isReminder) {
            handleReminderClick({
                id: parseInt(alert.id.split('-')[1]),
                title: alert.message,
                description: alert.description,
                is_active: true,
                related_model_type: alert.related_type,
                related_model_id: alert.related_id,
                meta: alert.metadata,
                person: (alert.metadata?.person_id || alert.metadata?.personnel_id)
                    ? { id: alert.metadata.person_id || alert.metadata.personnel_id }
                    : null
            });
            return;
        }

        // System alert → navigate to linked record
        const type = alert.related_type?.toLowerCase() || '';
        const id = alert.related_id;
        const metadata = alert.metadata || {};

        // A. Named route with optional param (e.g. absences.index, rests.index, hospitals.index, personnel.view)
        if (metadata.route_name) {
            let url = route(metadata.route_name, metadata.route_param || {}) as unknown as string;
            if (metadata.search_term) {
                url += (url.includes('?') ? '&' : '?') + 'search=' + encodeURIComponent(metadata.search_term);
            }
            router.visit(url);
            return;
        }

        // B. Fallback for license notifications (for existing ones or those without explicit route_name)
        if (metadata.source === 'personnel_field' && alert.message?.includes('رخصة قيادة')) {
            let name = '';
            const match = alert.message.match(/الفرد:\s*(.*?)(?:\s+منذ|\s+اليوم|$)/);
            if (match) {
                name = match[1].trim();
            }
            let url = route('dashboard.drivers') as unknown as string;
            if (name) {
                url += (url.includes('?') ? '&' : '?') + 'search=' + encodeURIComponent(name);
            }
            router.visit(url);
            return;
        }

        // C. Fallback for evaluation notifications
        if (alert.message?.includes('مستحق للتقييم')) {
            let name = '';
            const match = alert.message.match(/الفرد:\s*(.*?)\s*مستحق/);
            if (match) {
                name = match[1].trim();
            }
            let url = route('dashboard.evaluation') as unknown as string;
            if (name) {
                url += (url.includes('?') ? '&' : '?') + 'search=' + encodeURIComponent(name);
            }
            router.visit(url);
            return;
        }

        // D. Ledger entry → go directly to the ledger with the specific entry highlighted
        if (metadata.ledger_id) {
            router.visit(route('ledgers.view', metadata.ledger_id), {
                data: {
                    highlight: metadata.entry_id || id,
                    person_id: metadata.person_id || metadata.personnel_id
                }
            });
            return;
        }

        // E. Personnel type → go to the person's profile
        if (type.includes('personnel') && id) {
            router.visit(route('personnel.view', id));
            return;
        }

        // E. Person ID in metadata as a last metadata-based fallback
        if (metadata.person_id || metadata.personnel_id) {
            router.visit(route('personnel.view', metadata.person_id || metadata.personnel_id));
            return;
        }

        // F. Secret Monitoring
        if (type.includes('secretmonitoring')) {
            router.visit(route('secret-monitoring.index'));
            return;
        }

        // G. Team
        if (type.includes('team')) {
            router.visit(route('teams.index'));
            return;
        }

        // H. Last resort: use related_model_id as personnel id
        if (id) {
            router.visit(route('personnel.view', id));
        }
    };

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
            onClick: () => router.visit(route('dashboard.evaluation')),
            permission: 'view-ledgers',
        },
    ].filter((card) => !card.permission || can(card.permission));

    // Regular notifications from DB
    const dbAlerts = localNotifications.map((n: any) => ({
        id: `notif-${n.id}`,
        type: n.type,
        category: n.category,
        isReminder: false,
        message: n.actor_name ? `${n.message} (بواسطة: ${n.actor_name})` : n.message,
        date: formatDateArabic(n.created_at),
        related_type: n.related_model_type,
        related_id: n.related_model_id,
        metadata: n.metadata,
    })) || [];

    const alerts = [...dbAlerts].filter(alert => {
        if (alertsSubFilter === 'operations') {
            return alert.category === 'ledger' || alert.category === 'personnel';
        } else {
            // system_alerts: show alerts that are NOT operations-related
            return alert.category !== 'ledger' && alert.category !== 'personnel';
        }
    });

    // Merge all reminders and apply sorting/filtering
    const allReminders = [
        ...(localDueReminders as any[]).map(r => ({ ...r, isDue: true })),
        ...(localReminders as any[]).map(r => ({ ...r, isDue: false }))
    ]
        .map(r => ({
            ...r,
            status: !r.is_active ? 'finished' : (r.isDue ? 'overdue' : 'upcoming')
        }))
        .filter(r => remindersFilter === 'all' || r.status === remindersFilter)
        .sort((a, b) => {
            // Sort order: upcoming -> overdue -> finished
            const order = { upcoming: 0, overdue: 1, finished: 2 };
            if (order[a.status as keyof typeof order] !== order[b.status as keyof typeof order]) {
                return order[a.status as keyof typeof order] - order[b.status as keyof typeof order];
            }
            // Within same status, show newest (most recently created) first
            const dateA = new Date(a.created_at || a.date).getTime();
            const dateB = new Date(b.created_at || b.date).getTime();
            return dateB - dateA;
        });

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
                    pageInfo={{
                        title: 'لوحة التحكم الرئيسية',
                        description: 'تعتبر لوحة التحكم المركز الشامل لكل معلومات النظام، حيث تتيح لك الوصول السريع لأهم الإحصائيات والإشعارات اليومية.',
                        sections: [
                            {
                                title: 'ملخص الإحصائيات',
                                items: [
                                    'العدادات العلوية توفر نظرة سريعة على القوة كاملة، عدد السائقين، إجازات اليوم، والمستحقين للتقييم.',
                                    'يمكنك الضغط على أي بطاقة إحصائية للانتقال مباشرة لصفحة التفاصيل الخاصة بها.'
                                ]
                            },
                            {
                                title: 'التنبيهات والتذكيرات',
                                items: [
                                    'التنبيهات الهامة: تظهر إشعارات النظام وتحديثات العمليات (الإضافة، التعديل، الحذف).',
                                    'التذكيرات: تنبهك بالمواعيد القادمة، المتأخرة، أو المنتهية (مثل العودة من المأموريات أو انتهاء الإجازات).',
                                    'التفاعل مع الإشعارات: الضغط على أي إشعار سيأخذك فوراً إلى السجل أو صفحة الفرد المتعلقة به.'
                                ]
                            },
                            {
                                title: 'الوصول السريع',
                                items: [
                                    'يتيح قسم الوصول السريع الانتقال لأكثر التقارير والسجلات استخداماً في النظام بنقرة واحدة (مثل تقارير المرضى، الشكاوى، والممنوعين من السلاح).'
                                ]
                            }
                        ],
                        tips: [
                            'قم بفحص التنبيهات والتذكيرات المتأخرة يومياً لضمان عدم تأخر أي قرارات إدارية هامة (يمكنك فلترتها من تبويب التذكيرات).'
                        ]
                    }}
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

                    {/* التنبيهات والتذكيرات */}
                    {can('view-notifications') && (
                        <Card className="border-2 bg-white shadow-lg dark:bg-slate-800 flex flex-col">
                            <CardHeader className="border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800 pb-0">
                                <div className="flex items-center w-full">
                                    <button
                                        onClick={() => setAlertsTab('alerts')}
                                        className={cn(
                                            "flex-1 pb-4 flex items-center justify-center gap-3 transition-all border-b-2",
                                            alertsTab === 'alerts'
                                                ? "border-amber-500 text-amber-600 dark:text-amber-500"
                                                : "border-transparent text-slate-400 hover:text-slate-600"
                                        )}
                                    >
                                        <AlertCircle className="h-6 w-6" />
                                        <span className="font-bold text-lg">التنبيهات الهامة</span>
                                    </button>
                                    <button
                                        onClick={() => setAlertsTab('reminders')}
                                        className={cn(
                                            "flex-1 pb-4 flex items-center justify-center gap-3 transition-all border-b-2",
                                            alertsTab === 'reminders'
                                                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                                                : "border-transparent text-slate-400 hover:text-slate-600"
                                        )}
                                    >
                                        <Calendar className="h-6 w-6" />
                                        <span className="font-bold text-lg">التذكيرات</span>
                                    </button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-2 pt-4 sm:space-y-3 sm:pt-6 flex-1 overflow-y-auto max-h-[600px] custom-scrollbar">
                                {alertsTab === 'alerts' ? (
                                    <div className="flex flex-col gap-4">
                                        {/* Sub-Filters for Alerts */}
                                        <div className="flex items-center justify-center gap-2 p-1 bg-white dark:bg-slate-800 rounded-lg sticky top-0 z-20 shadow-sm border border-slate-100 dark:border-slate-700">
                                            <button
                                                onClick={() => setAlertsSubFilter('system_alerts')}
                                                className={cn(
                                                    "flex-1 w-full flex items-center justify-center px-4 py-1.5 text-xs font-bold rounded-md transition-all",
                                                    alertsSubFilter === 'system_alerts'
                                                        ? "bg-blue-600 text-white shadow-sm dark:bg-blue-500"
                                                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
                                                )}
                                            >
                                                تنبيهات النظام
                                            </button>
                                            <button
                                                onClick={() => setAlertsSubFilter('operations')}
                                                className={cn(
                                                    "flex-1 w-full flex items-center justify-center px-4 py-1.5 text-xs font-bold rounded-md transition-all",
                                                    alertsSubFilter === 'operations'
                                                        ? "bg-amber-600 text-white shadow-sm dark:bg-amber-500"
                                                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
                                                )}
                                            >
                                                الاضافه والتعديل والمسح
                                            </button>
                                        </div>

                                        {alerts.length > 0 ? (
                                            alerts.map((alert: any) => (
                                                <div
                                                    key={alert.id}
                                                    onClick={() => handleAlertClick(alert)}
                                                    className={cn(
                                                        "flex flex-row-reverse items-start gap-4 rounded-xl border p-4 transition-all hover:shadow-md cursor-pointer group/alert dark:border-slate-600",
                                                        alert.isReminder
                                                            ? "bg-gradient-to-l from-amber-50 to-white border-amber-100 dark:from-amber-900/10 dark:to-slate-800"
                                                            : "bg-gradient-to-l from-slate-50 to-white border-slate-100 dark:from-slate-700 dark:to-slate-700"
                                                    )}
                                                >
                                                    {alert.isReminder ? (
                                                        <div className="mt-0.5 p-1.5 bg-amber-100 dark:bg-amber-900/40 rounded-lg text-amber-600 dark:text-amber-400 flex-shrink-0">
                                                            <Bell className="h-5 w-5" />
                                                        </div>
                                                    ) : (
                                                        <AlertCircle
                                                            className={`mt-0.5 h-6 w-6 flex-shrink-0 ${alert.type === 'warning'
                                                                ? 'text-amber-500 dark:text-amber-400'
                                                                : 'text-blue-600 dark:text-blue-400'
                                                                }`}
                                                        />
                                                    )}
                                                    <div className="flex-1 text-right">
                                                        <p className={cn(
                                                            "text-sm sm:text-lg font-bold transition-colors group-hover/alert:text-blue-600 dark:text-slate-200",
                                                            alert.isReminder ? "text-slate-900" : "text-slate-800"
                                                        )}>
                                                            {alert.message}
                                                        </p>
                                                        {alert.isReminder && alert.description && (
                                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                                                                {alert.description}
                                                            </p>
                                                        )}
                                                        <p className="mt-1 text-[10px] text-slate-500 sm:mt-1.5 sm:text-xs dark:text-slate-400">
                                                            {alert.date}
                                                        </p>
                                                    </div>
                                                    {alert.isReminder && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-slate-400 hover:text-red-500 transition-colors"
                                                            onClick={() => handleDismissReminder({
                                                                id: parseInt(alert.id.split('-')[1]),
                                                                title: alert.message,
                                                                description: alert.description,
                                                                frequency: 'once', // Default for system alerts
                                                                is_active: true
                                                            })}
                                                            title="إيقاف التذكير"
                                                        >
                                                            <AlertCircle className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-10 text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200 dark:bg-slate-800/20 dark:border-slate-700">
                                                <Bell className="h-12 w-12 mb-3 opacity-10" />
                                                <p className="text-sm font-medium">لا توجد تنبيهات في هذه الفئة حالياً</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-4">
                                        {/* Filters */}
                                        <div className="flex flex-wrap items-center justify-center gap-2 p-1 bg-white dark:bg-slate-800 rounded-lg sticky top-0 z-20 shadow-sm border border-slate-100 dark:border-slate-700">
                                            {[
                                                { id: 'all', label: 'الكل' },
                                                { id: 'upcoming', label: 'قادمة' },
                                                { id: 'overdue', label: 'متأخرة' },
                                                { id: 'finished', label: 'منتهية' }
                                            ].map(f => (
                                                <button
                                                    key={f.id}
                                                    onClick={() => setRemindersFilter(f.id as any)}
                                                    className={cn(
                                                        "px-3 py-1 text-xs font-bold rounded-md transition-all",
                                                        remindersFilter === f.id
                                                            ? "bg-blue-600 text-white shadow-sm dark:bg-blue-500"
                                                            : "text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
                                                    )}
                                                >
                                                    {f.label}
                                                </button>
                                            ))}
                                        </div>

                                        {allReminders.length > 0 ? (
                                            allReminders.map((reminder: any) => (
                                                <div
                                                    key={`${reminder.status}-${reminder.id}`}
                                                    className={cn(
                                                        "flex flex-row-reverse items-start gap-4 rounded-xl border p-4 transition-all hover:shadow-md dark:border-slate-600 relative overflow-hidden",
                                                        !reminder.is_active
                                                            ? "bg-slate-50 border-slate-200 opacity-75 grayscale-[0.5] dark:bg-slate-800/50 dark:border-slate-700"
                                                            : reminder.isDue
                                                                ? "bg-gradient-to-l from-red-50/50 to-white border-red-100 dark:from-red-900/10 dark:to-slate-700"
                                                                : "bg-gradient-to-l from-blue-50/30 to-white border-slate-100 dark:from-slate-700 dark:to-slate-700"
                                                    )}
                                                >
                                                    {!reminder.is_active && (
                                                        <div className="absolute top-0 right-0 w-1 h-full bg-slate-300 dark:bg-slate-600" />
                                                    )}
                                                    <div className={cn(
                                                        "p-2 rounded-lg flex-shrink-0",
                                                        !reminder.is_active
                                                            ? "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                                                            : reminder.isDue
                                                                ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                                                : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                                                    )}>
                                                        <Calendar className="h-5 w-5" />
                                                    </div>
                                                    <div
                                                        className="flex-1 text-right cursor-pointer group/item"
                                                        onClick={() => handleReminderClick(reminder)}
                                                    >
                                                        <div className="flex flex-row-reverse items-center justify-between mb-1">
                                                            <h4 className={cn(
                                                                "text-base sm:text-lg font-black group-hover/item:text-blue-600 transition-colors",
                                                                !reminder.is_active ? "text-slate-500 dark:text-slate-400" : "text-slate-800 dark:text-slate-100"
                                                            )}>
                                                                {reminder.title}
                                                            </h4>
                                                            <div className="flex gap-1">
                                                                {!reminder.is_active ? (
                                                                    <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold dark:bg-slate-700 dark:text-slate-300">
                                                                        تم الإنجاز
                                                                    </span>
                                                                ) : reminder.isDue ? (
                                                                    <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold animate-pulse dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800">
                                                                        متأخر
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold dark:bg-blue-900/30 dark:text-blue-400">
                                                                        قادم
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {reminder.person && (
                                                            <p className={cn(
                                                                "text-xs font-semibold mt-0.5",
                                                                !reminder.is_active ? "text-slate-400 dark:text-slate-500" : "text-blue-600 dark:text-blue-400"
                                                            )}>
                                                                {reminder.person.rank} / {reminder.person.name}
                                                            </p>
                                                        )}
                                                        <p className={cn(
                                                            "text-sm sm:text-base font-bold mt-1 group-hover/item:text-slate-900 dark:group-hover/item:text-slate-100 transition-colors",
                                                            !reminder.is_active ? "text-slate-400 line-clamp-1 dark:text-slate-500" : "text-slate-700 dark:text-slate-300"
                                                        )}>
                                                            {reminder.description}
                                                        </p>
                                                        <p className="mt-2 text-[10px] text-slate-500 sm:text-xs dark:text-slate-400 flex items-center justify-between gap-1 font-mono">
                                                            {reminder.is_active && can('toggle-reminders') && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-7 gap-1.5 px-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/30 rounded-lg text-[10px]"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleToggleReminder(reminder);
                                                                    }}
                                                                >
                                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                                    <span>إتمام</span>
                                                                </Button>
                                                            )}
                                                            <span className="flex items-center gap-1">
                                                                {toArabicNumerals(reminder.date)}
                                                                <Calendar className="h-3 w-3" />
                                                            </span>
                                                        </p>
                                                    </div>

                                                </div>
                                            ))
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                                                <Calendar className="h-12 w-12 mb-3 opacity-20" />
                                                <p className="text-sm">لا توجد تذكيرات في هذه الفئة</p>
                                            </div>
                                        )}
                                    </div>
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
        </DashboardLayout >
    );
}

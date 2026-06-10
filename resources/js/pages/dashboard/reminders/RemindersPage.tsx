import { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import {
    Bell,
    Clock,
    Calendar,
    Trash2,
    User,
    ExternalLink,
    AlertCircle,
    CheckCircle2,
    ToggleLeft,
    ToggleRight,
    Search,
    Filter
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { toArabicNumerals, formatDateArabic, cn } from '@/lib/utils';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { route } from 'ziggy-js';
import { usePermissions } from '@/hooks/usePermissions';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Reminder {
    id: number;
    title: string;
    description: string;
    remind_at: string;
    frequency: string;
    is_active: boolean;
    person: {
        id: number;
        name: string;
        rank: string;
    } | null;
    related_model_type: string;
    related_model_id: number;
    meta?: {
        ledger_id?: string;
        route_name?: string;
        search_term?: string;
    };
}

interface Props {
    reminders: Reminder[];
}

export default function RemindersPage({ reminders }: Props) {
    const { can } = usePermissions();
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteId, setDeleteId] = useState<number | null>(null);

    // Optimistic state
    const [localReminders, setLocalReminders] = useState(reminders);
    useEffect(() => {
        setLocalReminders(reminders);
    }, [reminders]);

    const filteredReminders = localReminders.filter(r =>
        r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.person?.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleToggle = (id: number) => {
        // Optimistic update
        setLocalReminders(prev => prev.map(r => r.id === id ? { ...r, is_active: !r.is_active } : r));

        router.post(route('reminders.toggle', id), {}, {
            preserveScroll: true,
            only: ['reminders'],
            onSuccess: () => toast.success('تم تحديث حالة التنبيه'),
            onError: () => {
                setLocalReminders(reminders);
                toast.error('حدث خطأ أثناء التحديث');
            }
        });
    };

    const handleDelete = () => {
        if (deleteId) {
            router.delete(route('reminders.destroy', deleteId), {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('تم حذف التنبيه بنجاح');
                    setDeleteId(null);
                }
            });
        }
    };

    const handleVisitRelated = (reminder: Reminder) => {
        if (reminder.meta?.ledger_id) {
            router.visit(route('ledgers.view', reminder.meta.ledger_id), {
                data: {
                    highlight: reminder.related_model_id,
                    search: reminder.person?.name || reminder.meta.search_term || ''
                }
            });
            return;
        }

        if (reminder.meta?.route_name) {
            router.visit(route(reminder.meta.route_name), {
                data: {
                    search: reminder.meta.search_term || reminder.person?.name || ''
                }
            });
            return;
        }
    };

    const getFrequencyLabel = (freq: string) => {
        switch (freq) {
            case 'once': return 'مرة واحدة';
            case 'daily': return 'يومي';
            case 'weekly': return 'أسبوعي';
            case 'monthly': return 'شهري';
            case 'yearly': return 'سنوي';
            default: return freq;
        }
    };

    const isExpired = (date: string) => new Date(date) < new Date();

    return (
        <DashboardLayout>
            <Head title="مركز التنبيهات والمتابعة" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="مركز التنبيهات والمتابعة"
                    description="إدارة جميع التنبيهات والمتابعات التي قمت بضبطها في النظام"
                    pageInfo={{
                        title: 'مركز التنبيهات والمتابعة',
                        description: 'هذه الصفحة تجمع كل التنبيهات التي تم ضبطها عبر النظام بأكمله. يمكن ضبط التنبيه من أي سجل في أي صفحة (ملاحظة، أجازات، إلخ).',
                        sections: [
                            {
                                title: 'معلومات التنبيه',
                                icon: '🔔',
                                items: [
                                    'كل بطاقة تنبيه تعرض: العنوان، وصف، تاريخ التنبيه، ونوع التكرار.',
                                    'التنبيهات باللون الأحمر = فات موعدها ولم يتم إتمامها.',
                                    'كل تنبيه مرتبط بسجل محدد ويمكن الانتقال إليه مباشرة.',
                                ]
                            },
                            {
                                title: 'الإجراءات',
                                icon: '⚙️',
                                items: [
                                    'زر "إتمام" لتحديد التنبيه كمنجز.',
                                    'زر "إعادة تفعيل" لإعادة تفعيل تنبيه منتهي.',
                                    'زر "عرض السجل المرتبط" للانتقال للسجل المعني.',
                                    'يمكن حذف أي تنبيه نهائياً.',
                                ]
                            },
                        ],
                        tips: [
                            'يمكن ضبط تنبيه من أي سجل باستخدام زر الجرس (🔔) في أي صفحة.',
                            'استخدم خاصية التكرار لتنبيهات دورية (يومي، أسبوعي، شهري).',
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right">
                            <h1 className="text-3xl text-white font-bold">مركز التنبيهات والمتابعة</h1>
                            <p className="text-blue-100 mt-2 text-lg">إدارة جميع التنبيهات والمتابعات التي قمت بضبطها</p>
                        </div>
                        <div className="bg-white/15 backdrop-blur-md p-4 rounded-3xl border border-white/20">
                            <Clock className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Sidebar / Stats */}
                    <div className="md:col-span-1 space-y-4">
                        <Card className="border-0 shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
                            <div className="bg-blue-600 h-2 w-full"></div>
                            <CardContent className="p-6 space-y-6">
                                <div>
                                    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold mb-4">إحصائيات سريعة</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
                                            <span className="text-blue-700 dark:text-blue-300 font-bold">نشط</span>
                                            <Badge className="bg-blue-600">{toArabicNumerals(reminders.filter(r => r.is_active).length)}</Badge>
                                        </div>
                                        <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-2xl">
                                            <span className="text-amber-700 dark:text-amber-300 font-bold">بانتظار الموعد</span>
                                            <Badge className="bg-amber-500">{toArabicNumerals(reminders.filter(r => r.is_active && !isExpired(r.remind_at)).length)}</Badge>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                                    <div className="relative">
                                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <Input
                                            placeholder="بحث في التنبيهات..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pr-10 h-11 bg-slate-50 border-0 focus:ring-2 focus:ring-blue-500 rounded-xl"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Reminders List */}
                    <div className="md:col-span-3 space-y-4">
                        {filteredReminders.length > 0 ? (
                            filteredReminders.map((reminder) => (
                                <Card
                                    key={reminder.id}
                                    className={`border-0 shadow-lg transition-all duration-300 hover:shadow-xl ${!reminder.is_active ? 'opacity-75 grayscale-[0.5]' : ''
                                        }`}
                                >
                                    <CardContent className="p-0">
                                        <div className="flex flex-col sm:flex-row">
                                            {/* Date Banner */}
                                            <div className={`p-6 sm:w-48 flex flex-col items-center justify-center text-center gap-2 ${isExpired(reminder.remind_at) && reminder.is_active
                                                ? 'bg-red-50 text-red-600 dark:bg-red-900/20'
                                                : reminder.is_active
                                                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20'
                                                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                                                }`}>
                                                <Calendar className="w-6 h-6 opacity-60" />
                                                <div className="text-xl font-black">
                                                    {formatDateArabic(reminder.remind_at)}
                                                </div>
                                                <div className="text-sm font-bold flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {toArabicNumerals(new Date(reminder.remind_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))}
                                                </div>
                                                {isExpired(reminder.remind_at) && reminder.is_active && (
                                                    <Badge variant="destructive" className="mt-2 animate-pulse">متأخر</Badge>
                                                )}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 p-6 relative">
                                                <div className="flex items-start justify-between gap-4 mb-4">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <h3 className={cn(
                                                                "text-2xl font-black transition-all",
                                                                !reminder.is_active ? "text-slate-500 dark:text-slate-500" : "text-slate-800 dark:text-slate-100"
                                                            )}>
                                                                {reminder.title}
                                                            </h3>
                                                            <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-[10px]">
                                                                تكرار: {getFrequencyLabel(reminder.frequency)}
                                                            </Badge>
                                                        </div>
                                                        <p className={cn(
                                                            "text-base sm:text-lg font-bold leading-relaxed transition-all",
                                                            !reminder.is_active ? "text-slate-400 dark:text-slate-500" : "text-slate-600 dark:text-slate-400"
                                                        )}>
                                                            {reminder.description}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-1">
                                                        {can('toggle-reminders') && (
                                                            <Button
                                                                variant={reminder.is_active ? "outline" : "ghost"}
                                                                size="sm"
                                                                onClick={() => handleToggle(reminder.id)}
                                                                className={cn(
                                                                    "rounded-xl gap-2 h-9",
                                                                    reminder.is_active
                                                                        ? "border-green-200 text-green-600 hover:bg-green-50 hover:text-green-700 dark:border-green-900/30 dark:text-green-400"
                                                                        : "text-slate-400"
                                                                )}
                                                                title={reminder.is_active ? 'تحديد كمنتهي' : 'إعادة تفعيل'}
                                                            >
                                                                {reminder.is_active ? (
                                                                    <>
                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                        <span className="text-xs font-bold">إتمام</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Clock className="w-4 h-4" />
                                                                        <span className="text-xs font-bold">إعادة تفعيل</span>
                                                                    </>
                                                                )}
                                                            </Button>
                                                        )}
                                                        {can('delete-reminders') && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => setDeleteId(reminder.id)}
                                                                className="text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                                                            >
                                                                <Trash2 className="w-5 h-5" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-50 dark:border-slate-800/50">
                                                    {reminder.person && (
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                                                <User className="w-5 h-5 text-slate-500" />
                                                            </div>
                                                            <div>
                                                                <div className="text-xs text-slate-500">مرتبط بالفرد:</div>
                                                                <div className="text-sm font-bold text-blue-700 dark:text-blue-400">
                                                                    {reminder.person.rank} / {reminder.person.name}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {reminder.related_model_type && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="rounded-xl border-blue-100 text-blue-700 hover:bg-blue-50 gap-2"
                                                            onClick={() => handleVisitRelated(reminder)}
                                                        >
                                                            <ExternalLink className="w-4 h-4" />
                                                            عرض السجل المرتبط
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <Card className="border-0 shadow-xl bg-white dark:bg-slate-900 p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                                <div className="bg-slate-50 dark:bg-slate-800 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Bell className="w-12 h-12 text-slate-300" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800  dark:text-slate-100 mb-2">لا توجد تنبيهات حالياً</h2>
                                <p className="text-slate-500 max-w-md mx-auto">
                                    {searchTerm ? 'لم نجد نتائج مطابقة لبحثك، جرب كلمات أخرى.' : 'عندما تقوم بإضافة تنبيه (Remind me) من أي صفحة في النظام، ستظهر جميع التنبيهات هنا لمتابعتها.'}
                                </p>
                            </Card>
                        )}
                    </div>
                </div>

                <AlertDialog open={deleteId !== null} onOpenChange={(o) => !o && setDeleteId(null)}>
                    <AlertDialogContent className="dark:bg-slate-900 border-0" dir="rtl">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-right text-xl font-bold">حذف التنبيه</AlertDialogTitle>
                            <AlertDialogDescription className="text-right text-base mt-2">
                                هل أنت متأكد من حذف هذا التنبيه؟ لن يتم إخطارك به مرة أخرى.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-3 mt-6">
                            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white border-0 px-8 h-11">
                                حذف نهائي
                            </AlertDialogAction>
                            <AlertDialogCancel className="h-11 px-8 rounded-xl border-slate-200 dark:border-slate-800">إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}

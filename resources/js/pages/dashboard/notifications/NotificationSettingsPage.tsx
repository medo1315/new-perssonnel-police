import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { route } from 'ziggy-js';
import {
    Bell,
    BookOpen,
    ArrowLeft,
    Loader2,
    CheckCircle2,
    XCircle,
    Sparkles
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { cn } from '@/lib/utils';

interface NotificationSetting {
    id: number;
    key: string;
    name: string;
    is_enabled: boolean;
    category: string;
}

interface PageProps {
    settings: Record<string, NotificationSetting[]>;
}

export default function NotificationSettingsPage() {
    const { settings } = usePage<any>().props as PageProps;
    const [loadingId, setLoadingId] = useState<number | null>(null);

    const handleToggle = (setting: NotificationSetting) => {
        setLoadingId(setting.id);
        router.put(route('notifications.settings.update', setting.id), {
            is_enabled: !setting.is_enabled
        }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('تم تحديث الإعداد بنجاح', {
                    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
                });
                setLoadingId(null);
            },
            onError: () => {
                toast.error('حدث خطأ أثناء التحديث', {
                    icon: <XCircle className="w-5 h-5 text-red-500" />,
                });
                setLoadingId(null);
            }
        });
    };

    const getCategoryIcon = (category: string) => {
        return <BookOpen className="w-5 h-5" />;
    };

    const getCategoryGradient = (index: number) => {
        const gradients = [
            'from-blue-500 to-indigo-600',
            'from-emerald-500 to-teal-600',
            'from-amber-500 to-orange-600',
            'from-purple-500 to-pink-600',
            'from-rose-500 to-red-600',
        ];
        return gradients[index % gradients.length];
    };

    const getCategoryBg = (index: number) => {
        const bgs = [
            'bg-blue-50 dark:bg-blue-950/30',
            'bg-emerald-50 dark:bg-emerald-950/30',
            'bg-amber-50 dark:bg-amber-950/30',
            'bg-purple-50 dark:bg-purple-950/30',
            'bg-rose-50 dark:bg-rose-950/30',
        ];
        return bgs[index % bgs.length];
    };

    const getCategoryIconColor = (index: number) => {
        const colors = [
            'text-blue-600 dark:text-blue-400',
            'text-emerald-600 dark:text-emerald-400',
            'text-amber-600 dark:text-amber-400',
            'text-purple-600 dark:text-purple-400',
            'text-rose-600 dark:text-rose-400',
        ];
        return colors[index % colors.length];
    };

    return (
        <DashboardLayout>
            <div className="space-y-8" dir="rtl">
                <PageGradientHeader
                    title="إدارة الإشعارات"
                    description="تحكم في أنواع الإشعارات التي تظهر في النظام"
                    pageInfo={{
                        title: 'إعدادات الإشعارات',
                        description: 'هذه الصفحة تتيح لك التحكم الكامل في أنواع الإشعارات التي يتم إرسالها إليك داخل النظام.',
                        sections: [
                            {
                                title: 'طريقة الاستخدام',
                                items: [
                                    'تنقسم الإشعارات إلى فئات مختلفة (مثل إشعارات الإجازات، النقل، وغيرها).',
                                    'استخدم زر التبديل (Switch) المجاور لكل نوع لتفعيل أو إيقاف استقبال هذا النوع من الإشعارات.',
                                    'عند إيقاف نوع معين، لن تتلقى أي تنبيهات بخصوصه مستقبلاً حتى تقوم بتفعيله مجدداً.'
                                ]
                            },
                            {
                                title: 'الإحصائيات المباشرة',
                                items: [
                                    'توضح البطاقات العلوية إجمالي عدد أنواع الإشعارات المتاحة في النظام.',
                                    'يتم عرض عدد الإشعارات المُفعلة وتلك المعطلة لمعرفة حالتك بشكل سريع.'
                                ]
                            }
                        ],
                        tips: [
                            'يُنصح بترك الإشعارات الهامة (مثل تنبيهات الانقطاع عن العمل أو التقييمات) مفعلة لضمان متابعة القوة بكفاءة.',
                            'التعديل يتم حفظه تلقائياً وتطبيق تأثيره فوراً بمجرد النقر على زر التبديل.'
                        ]
                    }}
                />

                {/* Back Button */}
                <div className="flex justify-end">
                    <Button
                        variant="outline"
                        onClick={() => router.visit(route('dashboard'))}
                        className="gap-2 px-6 py-5 rounded-xl border-2 hover:border-slate-300 dark:hover:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 transition-all duration-300 hover:shadow-lg"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        العودة للوحة التحكم
                    </Button>
                </div>

                {/* Stats Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-6 text-white shadow-lg shadow-blue-500/25">
                        <div className="absolute top-0 left-0 w-full h-full bg-white/10 backdrop-blur-3xl" />
                        <div className="relative">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <Bell className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-blue-100">إجمالي الإشعارات</p>
                                    <p className="text-2xl font-bold">
                                        {Object.values(settings).flat().length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-lg shadow-emerald-500/25">
                        <div className="absolute top-0 left-0 w-full h-full bg-white/10 backdrop-blur-3xl" />
                        <div className="relative">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-emerald-100">مفعّلة</p>
                                    <p className="text-2xl font-bold">
                                        {Object.values(settings).flat().filter(s => s.is_enabled).length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-500 to-slate-700 p-6 text-white shadow-lg shadow-slate-500/25">
                        <div className="absolute top-0 left-0 w-full h-full bg-white/10 backdrop-blur-3xl" />
                        <div className="relative">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <XCircle className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-300">معطّلة</p>
                                    <p className="text-2xl font-bold">
                                        {Object.values(settings).flat().filter(s => !s.is_enabled).length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Settings Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {Object.entries(settings).map(([category, categorySettings], index) => (
                        <Card
                            key={category}
                            className="group border-0 shadow-xl bg-white dark:bg-slate-900 overflow-hidden hover:shadow-2xl transition-all duration-500"
                        >
                            {/* Gradient Top Border */}
                            <div className={cn(
                                "h-1 bg-gradient-to-r",
                                getCategoryGradient(index)
                            )} />

                            <CardHeader className={cn(
                                "border-b border-slate-100 dark:border-slate-800 transition-colors duration-300",
                                getCategoryBg(index)
                            )}>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                                        <div className={cn(
                                            "p-2.5 rounded-xl bg-white dark:bg-slate-800 shadow-sm",
                                            getCategoryIconColor(index)
                                        )}>
                                            {getCategoryIcon(category)}
                                        </div>
                                        <div>
                                            <span className="text-lg font-bold">{category}</span>
                                            <CardDescription className="dark:text-slate-400 mt-0.5">
                                                {categorySettings.length} إعداد متاح
                                            </CardDescription>
                                        </div>
                                    </CardTitle>
                                    <div className={cn(
                                        "px-3 py-1.5 rounded-full text-xs font-medium",
                                        "bg-white dark:bg-slate-800 shadow-sm",
                                        getCategoryIconColor(index)
                                    )}>
                                        <div className="flex items-center gap-1.5">
                                            <Sparkles className="w-3.5 h-3.5" />
                                            {categorySettings.filter(s => s.is_enabled).length} / {categorySettings.length}
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="p-0">
                                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[400px] overflow-y-auto">
                                    {categorySettings.map((setting, settingIndex) => (
                                        <div
                                            key={setting.id}
                                            className={cn(
                                                "flex items-center justify-between p-5 transition-all duration-300",
                                                "hover:bg-slate-50 dark:hover:bg-slate-800/50",
                                                loadingId === setting.id && "bg-slate-50 dark:bg-slate-800/30"
                                            )}
                                            style={{
                                                animationDelay: `${settingIndex * 50}ms`
                                            }}
                                        >
                                            <div className="flex items-center gap-4 flex-1">
                                                {/* Status Indicator */}
                                                <div className={cn(
                                                    "w-2.5 h-2.5 rounded-full transition-all duration-300",
                                                    setting.is_enabled
                                                        ? "bg-emerald-500 shadow-lg shadow-emerald-500/50"
                                                        : "bg-slate-300 dark:bg-slate-600"
                                                )} />

                                                <div className="space-y-1 text-right flex-1">
                                                    <p className={cn(
                                                        "text-base font-semibold transition-colors duration-300",
                                                        setting.is_enabled
                                                            ? "text-slate-800 dark:text-slate-100"
                                                            : "text-slate-500 dark:text-slate-400"
                                                    )}>
                                                        {setting.name}
                                                    </p>
                                                    <p className="text-sm text-slate-400 dark:text-slate-500">
                                                        {setting.is_enabled ? 'مفعّل' : 'معطّل'} • انقر للتبديل
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {loadingId === setting.id ? (
                                                    <div className="w-11 h-6 flex items-center justify-center">
                                                        <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                                                    </div>
                                                ) : (
                                                    <Switch
                                                        checked={setting.is_enabled}
                                                        onCheckedChange={() => handleToggle(setting)}
                                                        className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-blue-500 data-[state=checked]:to-indigo-600"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}

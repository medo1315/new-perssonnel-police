import { Head, useRemember } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { ShieldAlert, Stethoscope, Scale, ShieldX } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toArabicNumerals } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { WeaponsBanManagement } from './components/WeaponsBanManagement';
import { Department } from '@/types';

export default function WeaponsBan({ print_settings }: { print_settings?: Department }) {
    const { can } = usePermissions();
    const [counts, setCounts] = useState({ medical: 0, criminal: 0, political: 0 });
    const [activeTab, setActiveTab] = useRemember('medical', 'weapons-ban-active-tab');

    const fetchCounts = useCallback(() => {
        Promise.all([
            axios.get('/api/ledgers/weapons-ban-medical-ledger/status-counts'),
            axios.get('/api/ledgers/weapons-ban-criminal-ledger/status-counts'),
            axios.get('/api/ledgers/weapons-ban-political-ledger/status-counts')
        ]).then(([medicalRes, criminalRes, politicalRes]) => {
            setCounts({
                medical: medicalRes.data.active || 0,
                criminal: criminalRes.data.active || 0,
                political: politicalRes.data.active || 0
            });
        }).catch(err => console.error('Failed to fetch weapons ban counts', err));
    }, []);

    useEffect(() => {
        fetchCounts();
    }, [fetchCounts]);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const tab = urlParams.get('tab');
        if (tab && tab !== activeTab) {
            setActiveTab(tab);
        }
    }, [window.location.search]);

    const handleTabChange = (value: string) => {
        if (value === activeTab) return;
        setActiveTab(value);
        
        const url = new URL(window.location.href);
        url.searchParams.set('tab', value);
        window.history.pushState(window.history.state, '', url.toString());
    };

    useEffect(() => {
        const handlePopState = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const tab = urlParams.get('tab') || 'medical';
            setActiveTab(tab);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    if (!can('view-dashboard')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-orange-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض ممنوعين من حمل السلاح</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Head title="ممنوعين من حمل السلاح" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="ممنوعين من حمل السلاح"
                    description="متابعة الأفراد الممنوعين من حمل السلاح لأسباب طبية أو جنائية أو سياسية"
                    pageInfo={{
                        title: 'ممنوعين من حمل السلاح',
                        description: 'هذه الصفحة تُستخدم لتتبع الأفراد الذين صدرت بحقهم قرارات بمنعهم من حمل السلاح، مصنفة حسب سبب المنع.',
                        sections: [
                            {
                                title: 'أنواع المنع',
                                icon: '🛡️',
                                items: [
                                    'طبي: منع لأسباب صحية أو نفسية.',
                                    'جنائي: منع بسبب قضايا جنائية أو أحكام قضائية.',
                                    'سياسي: منع لأسباب أمنية أو سياسية.',
                                ]
                            },
                            {
                                title: 'الإجراءات',
                                icon: '⚙️',
                                items: [
                                    'يمكن إضافة فرد جديد لأي قائمة من خلال زر الإضافة.',
                                    'يمكن تعديل أو حذف أي سجل.',
                                    'العداد في الهيدر يعرض إجمالي الممنوعين في كل الأنواع.',
                                ]
                            },
                        ],
                        tips: [
                            'انقر على اسم الفرد للانتقال لملفه الشخصي.',
                            'العدد في كل تبويب يعرض الحالات النشطة فقط.',
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl font-bold text-white tracking-tight">ممنوعين من حمل السلاح</h1>
                                <p className="text-lg text-blue-100/90 mt-2">متابعة الأفراد الممنوعين من حمل السلاح لأسباب طبية أو جنائية أو سياسية</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 hover:bg-white/15 transition-all shadow-xl shadow-black/5">
                            <div className="text-right">
                                <p className="text-blue-100/80 text-sm font-medium mb-0.5">إجمالي الممنوعين</p>
                                <p className="text-3xl font-black text-white tracking-tight">
                                    {toArabicNumerals(counts.medical + counts.criminal + counts.political)}
                                </p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center shadow-inner border border-white/10">
                                <ShieldAlert className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </div>
                </PageGradientHeader>

                {/* التبويبات */}
                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir="rtl">
                    <TabsList className="w-full grid grid-cols-3 h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-slate-800 rounded-2xl p-2 mb-8 shadow-sm">
                        <TabsTrigger
                            value="medical"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300">
                                {toArabicNumerals(counts.medical)}
                            </Badge>
                            <Stethoscope className="w-4 h-4" />
                            طبي
                        </TabsTrigger>
                        <TabsTrigger
                            value="criminal"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                                {toArabicNumerals(counts.criminal)}
                            </Badge>
                            <Scale className="w-4 h-4" />
                            جنائي
                        </TabsTrigger>
                        <TabsTrigger
                            value="political"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                                {toArabicNumerals(counts.political)}
                            </Badge>
                            <ShieldX className="w-4 h-4" />
                            سياسي
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="medical" className="mt-0 space-y-4">
                        <WeaponsBanManagement type="medical" onRefreshCounts={fetchCounts} print_settings={print_settings} />
                    </TabsContent>
                    <TabsContent value="criminal" className="mt-0 space-y-4">
                        <WeaponsBanManagement type="criminal" onRefreshCounts={fetchCounts} print_settings={print_settings} />
                    </TabsContent>
                    <TabsContent value="political" className="mt-0 space-y-4">
                        <WeaponsBanManagement type="political" onRefreshCounts={fetchCounts} print_settings={print_settings} />
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}

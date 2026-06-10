import { Head, useRemember } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Plane, Shield, Globe, Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MissionsInternal from './components/MissionsInternal';
import MissionsExternal from './components/MissionsExternal';
import MissionsPeacekeeping from './components/MissionsPeacekeeping';
import MissionsDaily from './components/MissionsDaily';
import { toArabicNumerals, formatDateForInput } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import type { PersonnelStatistics } from '@/types';
import { PageGradientHeader } from '@/components/PageGradientHeader';

export default function Missions() {
    const { can } = usePermissions();
    const [statistics, setStatistics] = useState<PersonnelStatistics | null>(null);
    const [countMode, setCountMode] = useState<'active' | 'all'>('active');
    const [counts, setCounts] = useState<{ [key: string]: number }>({
        daily: 0,
        internal: 0,
        external: 0,
        peacekeeping: 0
    });
    const totalMissionsCount = statistics 
        ? statistics.internal_mission + statistics.external_mission + statistics.peacekeeping_mission + statistics.daily_mission
        : Object.values(counts).reduce((acc, curr) => acc + curr, 0);

    const [activeTab, setActiveTab] = useRemember((() => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('tab') || 'daily';
    })(), 'missions-active-tab');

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
            const tab = urlParams.get('tab') || 'daily';
            setActiveTab(tab);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const fetchMissionCounts = useCallback(() => {
        const missionLedgers = {
            daily: 'daily-mission-ledger',
            internal: 'internal-mission-ledger',
            external: 'external-mission-ledger',
            peacekeeping: 'peacekeeping-mission-ledger'
        };

        const urlParams = new URLSearchParams(window.location.search);
        const paramsObj: any = {
            ledger_ids: Object.values(missionLedgers),
            department_id: urlParams.get('department_id'),
            sub_department_id: urlParams.get('sub_department_id'),
            rank_id: urlParams.get('rank_id'),
            governorate_id: urlParams.get('governorate_id'),
        };

        if (countMode === 'active') {
            paramsObj.active_today = 'true';
        } else {
            paramsObj.status = 'all';
        }

        // Fetch multiple ledger counts in one request
        axios.get('/api/ledgers/multiple-counts', { params: paramsObj })
            .then(res => {
                if (res.data.success) {
                    const newCounts: any = {};
                    Object.entries(missionLedgers).forEach(([key, id]) => {
                        newCounts[key] = res.data.counts[id] || 0;
                    });
                    setCounts(newCounts);
                }
            })
            .catch(err => console.error('Failed to fetch multiple counts', err));

        // Also fetch general statistics
        const searchString = urlParams.toString();
        const statsUrl = searchString ? `/api/dashboard/statistics?${searchString}` : '/api/dashboard/statistics';
        axios.get(statsUrl)
            .then(res => setStatistics(res.data))
            .catch(err => console.error('Failed to fetch mission statistics', err));
    }, [countMode]);

    useEffect(() => {
        fetchMissionCounts();
    }, [fetchMissionCounts]);

    if (!can('view-missions')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <Shield className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض المأموريات</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Head title="المأموريات" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="المأموريات"
                    description="متابعة المأموريات الجارية والسابقة وتنظيم الفرق المشاركة"
                    pageInfo={{
                        title: 'المأموريات',
                        description: 'صفحة متابعة وإدارة جميع أنواع المأموريات الخاصة بأفراد الوحدة. تشمل المأموريات اليومية والداخلية والخارجية ومأموريات حفظ السلام.',
                        sections: [
                            {
                                title: 'أنواع المأموريات',
                                icon: '✈️',
                                items: [
                                    'مأموريات يومية: مأموريات قصيرة المدى داخل نطاق المحافظة.',
                                    'مأموريات داخلية: مأموريات خارج المحافظة داخل البلاد.',
                                    'مأموريات خارجية: مأموريات خارج البلاد.',
                                    'حفظ السلام: مأموريات دولية لحفظ السلام.',
                                ]
                            },
                            {
                                title: 'الإجراءات المتاحة',
                                icon: '⚙️',
                                items: [
                                    'إضافة مأمورية جديدة من خلال زر الإضافة في كل تبويب.',
                                    'تعديل أو إنهاء أي مأمورية قائمة.',
                                    'تصفية المأموريات حسب الفترة الزمنية أو الحالة.',
                                    'استخراج تقرير مأموريات مطبوع.',
                                ]
                            },
                        ],
                        tips: [
                            'العداد في أعلى الصفحة يعرض عدد المأموريات النشطة الآن.',
                            'انتقل بين التبويبات لعرض كل نوع مأمورية بشكل منفصل.',
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl text-white">المأموريات</h1>
                                <p className="text-lg text-blue-100 dark:text-blue-200 mt-2">متابعة المأموريات الجارية والسابقة وتنظيم الفرق المشاركة</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-5 bg-white/10 backdrop-blur-lg px-8 py-5 rounded-[2rem] border border-white/20 shadow-2xl transition-all hover:bg-white/15">
                            <div className="text-right">
                                <p className="text-blue-100 text-[10px] sm:text-xs font-black mb-1 opacity-80 uppercase tracking-widest">
                                    إجمالي المأموريات (النشطة)
                                </p>
                                <div className="flex items-baseline gap-2 justify-end">
                                    <span className="text-4xl sm:text-5xl font-black text-white tracking-tighter drop-shadow-sm font-['Cairo']">
                                        {toArabicNumerals(totalMissionsCount)}
                                    </span>
                                    <span className="text-white/70 text-xs font-bold">فرد</span>
                                </div>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/30 to-white/10 flex items-center justify-center shadow-inner border border-white/10 group">
                                <Plane className="w-7 h-7 text-white group-hover:rotate-12 transition-transform" />
                            </div>
                        </div>
                    </div>
                </PageGradientHeader>
                


                {/* التبويبات */}
                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir="rtl">
                    <TabsList className="w-full grid grid-cols-4 h-16 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-1 mb-10 shadow-lg gap-2">
                        <TabsTrigger
                            value="daily"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-3 h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                        >
                            <span className="text-base md:text-lg font-bold">مأموريات يومية</span>
                            <Badge variant="secondary" className="px-3 h-8 min-w-[42px] justify-center text-base font-black font-['Cairo'] rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 group-data-[state=active]:bg-amber-500 group-data-[state=active]:text-white transition-colors">
                                {toArabicNumerals(counts.daily)}
                            </Badge>
                        </TabsTrigger>
                        <TabsTrigger
                            value="internal"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-3 h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                        >
                            <span className="text-base md:text-lg font-bold">مأموريات داخلية</span>
                            <Badge variant="secondary" className="px-3 h-8 min-w-[42px] justify-center text-base font-black font-['Cairo'] rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 group-data-[state=active]:bg-emerald-500 group-data-[state=active]:text-white transition-colors">
                                {toArabicNumerals(counts.internal)}
                            </Badge>
                        </TabsTrigger>
                        <TabsTrigger
                            value="external"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-3 h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                        >
                            <span className="text-base md:text-lg font-bold">مأموريات خارجية</span>
                            <Badge variant="secondary" className="px-3 h-8 min-w-[42px] justify-center text-base font-black font-['Cairo'] rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 group-data-[state=active]:bg-cyan-500 group-data-[state=active]:text-white transition-colors">
                                {toArabicNumerals(counts.external)}
                            </Badge>
                        </TabsTrigger>
                        <TabsTrigger
                            value="peacekeeping"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-3 h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                        >
                            <span className="text-base md:text-lg font-bold">حفظ السلام</span>
                            <Badge variant="secondary" className="px-3 h-8 min-w-[42px] justify-center text-base font-black font-['Cairo'] rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 group-data-[state=active]:bg-blue-600 group-data-[state=active]:text-white transition-colors">
                                {toArabicNumerals(counts.peacekeeping)}
                            </Badge>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="daily" className="mt-0 space-y-4">
                        {activeTab === 'daily' && <MissionsDaily onRefreshCounts={fetchMissionCounts} countMode={countMode} />}
                    </TabsContent>
                    <TabsContent value="internal" className="mt-0 space-y-4">
                        {activeTab === 'internal' && <MissionsInternal onRefreshCounts={fetchMissionCounts} countMode={countMode} />}
                    </TabsContent>
                    <TabsContent value="external" className="mt-0 space-y-4">
                        {activeTab === 'external' && <MissionsExternal onRefreshCounts={fetchMissionCounts} countMode={countMode} />}
                    </TabsContent>
                    <TabsContent value="peacekeeping" className="mt-0 space-y-4">
                        {activeTab === 'peacekeeping' && <MissionsPeacekeeping onRefreshCounts={fetchMissionCounts} countMode={countMode} />}
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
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

        Object.entries(missionLedgers).forEach(([key, ledgerId]) => {
            let url = `/api/ledgers/${ledgerId}/entries/count`;
            if (key === 'daily') {
                const today = new Date().toISOString().split('T')[0];
                url += `?field_filters[travelDate]=${today}`;
            } else if (countMode === 'active') {
                url += '?active_today=true';
            }
            axios.get(url)
                .then(res => {
                    setCounts(prev => ({ ...prev, [key]: res.data.count || 0 }));
                })
                .catch(err => console.error(`Failed to fetch ${key} count`, err));
        });
    }, [countMode]);

    useEffect(() => {
        axios.get('/api/dashboard/statistics')
            .then(res => setStatistics(res.data))
            .catch(err => console.error('Failed to fetch mission statistics', err));

        fetchMissionCounts();
    }, [fetchMissionCounts, countMode]);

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
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl text-white">المأموريات</h1>
                                <p className="text-lg text-blue-100 dark:text-blue-200 mt-2">متابعة المأموريات الجارية والسابقة وتنظيم الفرق المشاركة</p>
                            </div>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Plane className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>
                
                {/* Switch: الكل / النشط حالياً */}
                <div className="flex items-center justify-end gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">العداد:</span>
                    <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1 shadow-sm">
                        <button
                            onClick={() => setCountMode('all')}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                                countMode === 'all'
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                        >
                            الكل
                        </button>
                        <button
                            onClick={() => setCountMode('active')}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                                countMode === 'active'
                                    ? 'bg-green-600 text-white shadow-md'
                                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                        >
                            النشط حالياً
                        </button>
                    </div>
                </div>

                {/* التبويبات */}
                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir="rtl">
                    <TabsList className="w-full grid grid-cols-4 h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-slate-800 rounded-2xl p-2 mb-8 shadow-sm">
                        <TabsTrigger
                            value="daily"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                                {toArabicNumerals(counts.daily)}
                            </Badge>
                            <Search className="w-4 h-4" />
                            مأموريات يومية
                        </TabsTrigger>
                        <TabsTrigger
                            value="internal"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                {toArabicNumerals(counts.internal)}
                            </Badge>
                            <Shield className="w-4 h-4" />
                            مأموريات داخلية
                        </TabsTrigger>
                        <TabsTrigger
                            value="external"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300">
                                {toArabicNumerals(counts.external)}
                            </Badge>
                            <Plane className="w-4 h-4" />
                            مأموريات خارجية
                        </TabsTrigger>
                        <TabsTrigger
                            value="peacekeeping"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                {toArabicNumerals(counts.peacekeeping)}
                            </Badge>
                            <Globe className="w-4 h-4" />
                            مأموريات حفظ السلام
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="daily" className="mt-0 space-y-4">
                        <MissionsDaily onRefreshCounts={fetchMissionCounts} countMode={countMode} />
                    </TabsContent>
                    <TabsContent value="internal" className="mt-0 space-y-4">
                        <MissionsInternal onRefreshCounts={fetchMissionCounts} countMode={countMode} />
                    </TabsContent>
                    <TabsContent value="external" className="mt-0 space-y-4">
                        <MissionsExternal onRefreshCounts={fetchMissionCounts} countMode={countMode} />
                    </TabsContent>
                    <TabsContent value="peacekeeping" className="mt-0 space-y-4">
                        <MissionsPeacekeeping onRefreshCounts={fetchMissionCounts} countMode={countMode} />
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
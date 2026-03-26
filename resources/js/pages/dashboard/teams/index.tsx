import { useState, useEffect } from 'react';
import { Head, useRemember, usePage } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeamsGeneral } from './TeamsGeneral';
import { TeamsManagement } from './TeamsManagement';
import { TeamsSummary } from './TeamsSummary';
import { TeamsArchive } from './TeamsArchive';
import { Users, Archive, CheckCircle2, Layers } from 'lucide-react';

import { toArabicNumerals } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';

export default function TeamsPage() {
    const { can } = usePermissions();
    const { activePersonnelCount, activePersonnel } = usePage().props as any;
    const [activeTab, setActiveTab] = useRemember((() => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('tab') || 'all_teams';
    })(), 'teams-active-tab');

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

    // الاستماع لزر Backspace لكي لا يخرج المستخدم من الصفحة بل يرجع للتابة السابقة إذا كان هناك تغيير في الـ URL
    useEffect(() => {
        const handlePopState = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const tab = urlParams.get('tab') || 'all_teams';
            setActiveTab(tab);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);
    return (
        <DashboardLayout>
            <Head title="الفرق" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="الفرق"
                    description="متابعة الفرق النشطة والأرشيفية وتنظيم الأعضاء"
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">الفرق</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                متابعة الفرق النشطة والأرشيفية وتنظيم الأعضاء
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Users className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {!can('view-teams') ? (
                    <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
                        <div className="text-center space-y-4">
                            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                                <ShieldAlert className="w-12 h-12 text-red-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الفرق</h2>
                            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                        </div>
                    </div>
                ) : (
                    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir="rtl">
                        <TabsList className="w-full grid grid-cols-3 h-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 mb-6 shadow-sm">
                            <TabsTrigger
                                value="all_teams"
                                className="flex items-center gap-3 text-lg h-full rounded-xl transition-all data-[state=active]:bg-blue-600 data-[state=active]:text-white shadow-none data-[state=active]:shadow-lg active:scale-95"
                            >
                                <Layers className="w-5 h-5" />
                                <span>الفرق</span>
                            </TabsTrigger>

                            <TabsTrigger
                                value="teams"
                                className="flex items-center gap-3 text-lg h-full rounded-xl transition-all data-[state=active]:bg-blue-600 data-[state=active]:text-white shadow-none data-[state=active]:shadow-lg active:scale-95"
                            >
                                <Users className="w-5 h-5" />
                                <span>الفرق النشطة</span>
                            </TabsTrigger>

                            <TabsTrigger
                                value="archive"
                                className="flex items-center gap-3 text-lg h-full rounded-xl transition-all data-[state=active]:bg-slate-700 data-[state=active]:text-white shadow-none data-[state=active]:shadow-lg active:scale-95"
                            >
                                <Archive className="w-5 h-5" />
                                <span>الأرشيف</span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="all_teams" className="mt-0 outline-none">
                            <TeamsSummary />
                        </TabsContent>

                        <TabsContent value="teams" className="mt-0 outline-none space-y-4">
                            <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                        <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">إجمالي الأفراد في الفرق النشطة</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">جميع الأفراد المشاركين حالياً</p>
                                    </div>
                                </div>
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <button className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg transition-colors border border-blue-100 dark:border-blue-800/50 cursor-pointer">
                                            <span className="text-lg font-bold font-mono">{toArabicNumerals(activePersonnelCount || 0)}</span>
                                            <span className="text-sm font-medium">فرد</span>
                                        </button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col" dir="rtl">
                                        <DialogHeader>
                                            <DialogTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                                الأفراد في الفرق النشطة
                                                <span className="text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full mr-2">
                                                    {toArabicNumerals(activePersonnelCount || 0)} فرد
                                                </span>
                                            </DialogTitle>
                                        </DialogHeader>
                                        <div className="flex-1 overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '8px', paddingRight: '4px' }}>
                                                {activePersonnel?.map((person: any, idx: number) => (
                                                    // @ts-ignore
                                                    <a key={person.id} href={route('personnel.view', person.id)} className="flex items-center gap-2.5 py-2.5 px-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/10 hover:border-blue-200 transition-all shadow-sm hover:shadow">
                                                        <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center justify-center flex-shrink-0 leading-none pt-[6px] pr-[-1px]">
                                                            {toArabicNumerals(idx + 1)}
                                                        </span>
                                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate flex-1 min-w-0">
                                                            {person.rank} / {person.name}
                                                        </span>
                                                        {person.sub_department && (
                                                            <span className="text-[10px] text-slate-500 truncate max-w-[80px] flex-shrink-0 bg-slate-50 dark:bg-slate-800/50 px-1.5 py-0.5 rounded">
                                                                {person.sub_department}
                                                            </span>
                                                        )}
                                                        <span className="text-[11px] font-medium text-slate-500 flex-shrink-0 font-mono">
                                                            {toArabicNumerals(person.police_number)}
                                                        </span>
                                                    </a>
                                                ))}
                                                {!activePersonnel?.length && (
                                                    <div className="col-span-full text-center py-8 text-slate-500 dark:text-slate-400 font-bold">
                                                        لا يوجد أفراد في الفرق النشطة حالياً
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
                            <TeamsManagement />
                        </TabsContent>

                        <TabsContent value="archive" className="mt-0 outline-none">
                            <TeamsArchive />
                        </TabsContent>
                    </Tabs>
                )}
            </div>
        </DashboardLayout >
    );
}

import { useState } from 'react';
import { Head, useRemember } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeamsGeneral } from './TeamsGeneral';
import { TeamsManagement } from './TeamsManagement';
import { TeamsSummary } from './TeamsSummary';
import { TeamsArchive } from './TeamsArchive';
import { Users, Archive, CheckCircle2, Layers } from 'lucide-react';

import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';

export default function TeamsPage() {
    const { can } = usePermissions();
    const [activeTab, setActiveTab] = useRemember('all_teams', 'teams-active-tab');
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
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" dir="rtl">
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

                        <TabsContent value="teams" className="mt-0 outline-none">
                            <TeamsManagement />
                        </TabsContent>

                        <TabsContent value="archive" className="mt-0 outline-none">
                            <TeamsArchive />
                        </TabsContent>
                    </Tabs>
                )}
            </div>
        </DashboardLayout>
    );
}

import { useState, useEffect } from 'react';
import { Head, useRemember, usePage } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeamsGeneral } from './TeamsGeneral';
import { TeamsManagement } from './TeamsManagement';
import { TeamsSummary } from './TeamsSummary';
import { TeamsArchive } from './TeamsArchive';
import { Users, Archive, CheckCircle2, Layers, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';
import { route } from 'ziggy-js';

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

    const statsByDepartment = activePersonnel ? Object.entries(
        activePersonnel.reduce((acc: Record<string, number>, person: any) => {
            const dept = person.sub_department || 'غير محدد';
            acc[dept] = (acc[dept] || 0) + 1;
            return acc;
        }, {})
    ).sort((a: any, b: any) => b[1] - a[1]) : [];

    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);

    const requestSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: string) => {
        if (sortConfig?.key !== key) return <ArrowUpDown className="w-3 h-3 opacity-30" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp className="w-3 h-3 text-blue-600 dark:text-blue-400" />
            : <ArrowDown className="w-3 h-3 text-blue-600 dark:text-blue-400" />;
    };

    const [selectedDept, setSelectedDept] = useState<string | null>(null);

    const sortedPersonnel = activePersonnel ? [...activePersonnel]
        .filter(p => !selectedDept || p.sub_department === selectedDept)
        .sort((a, b) => {
            if (!sortConfig) return 0;
            const { key, direction } = sortConfig;
            const aValue = a[key] || '';
            const bValue = b[key] || '';
            if (aValue < bValue) return direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return direction === 'asc' ? 1 : -1;
            return 0;
        }) : [];

    return (
        <DashboardLayout>
            <Head title="الفرق" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="الفرق"
                    description="متابعة الفرق النشطة والأرشيفية وتنظيم الأعضاء"
                    pageInfo={{
                        title: 'إدارة الفرق',
                        description: 'هذه الصفحة تُستخدم لتنظيم وإدارة الفرق داخل الوحدة. يمكنك إنشاء فرق جديدة وإضافة أعضاء إليها وتتبع نشاطها.',
                        sections: [
                            {
                                title: 'التبويبات',
                                icon: '📑',
                                items: [
                                    'الفرق: ملخص للفرق النشطة وتوزيع الأفراد عليها.',
                                    'الفرق النشطة: إدارة وتعديل الفرق والأعضاء.',
                                    'الأرشيف: استعراض الفرق المنتهية.',
                                ]
                            },
                            {
                                title: 'إدارة الفرق',
                                icon: '⚙️',
                                items: [
                                    'انقر على عداد الأفراد في الهيدر لعرض قائمة تفصيلية بكل الأفراد.',
                                    'يمكن فلترة القائمة حسب جهة العمل.',
                                    'انقر على اسم الفرد للانتقال لملفه الشخصي.',
                                ]
                            },
                        ],
                        tips: [
                            'الفرق النشطة تظهر الأعضاء الحاليين فقط.',
                            'الأرشيف يحتفظ بسجل الفرق المنتهية للمرجعية.',
                        ]
                    }}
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
                            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shadow-inner">
                                        <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-black text-slate-800 dark:text-slate-100">إحصائيات الفرق النشطة</h3>
                                        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">توزيع الأفراد المشاركين حسب جهات العمل</p>
                                    </div>
                                </div>

                                <Dialog>
                                    <DialogTrigger asChild>
                                        <button className="flex items-center gap-4 px-6 py-3 bg-gradient-to-l from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-2xl transition-all shadow-lg shadow-blue-200 dark:shadow-none active:scale-95 cursor-pointer group">
                                            <div className="flex flex-col items-start leading-tight">
                                                <span className="text-[10px] font-black uppercase tracking-wider opacity-70">إجمالي الأفراد</span>
                                                <div className="flex items-baseline gap-1.5">
                                                    <span className="text-2xl font-black">{toArabicNumerals(activePersonnelCount || 0)}</span>
                                                    <span className="text-xs font-bold opacity-80">فرد</span>
                                                </div>
                                            </div>
                                        </button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[92vw] lg:max-w-[1100px] xl:max-w-[1250px] w-[95vw] max-h-[95vh] flex flex-col font-['Cairo'] p-0 overflow-hidden border-none shadow-2xl rounded-[2.5rem]" dir="rtl">
                                        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-8 text-white relative">
                                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                                            <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/10 rounded-full -ml-24 -mb-24 blur-2xl"></div>

                                            <DialogHeader className="relative z-10 text-right">
                                                <div className="flex items-center justify-between gap-8">
                                                    <div className="flex items-center gap-5">
                                                        <div className="w-16 h-16 rounded-[1.25rem] bg-white/15 backdrop-blur-xl flex items-center justify-center shadow-2xl border border-white/20 ring-4 ring-white/5">
                                                            <Users className="w-9 h-9 text-white" />
                                                        </div>
                                                        <div className="flex flex-col gap-1">
                                                            <DialogTitle className="text-2xl font-black text-white tracking-tight">
                                                                إحصائيات وتفاصيل الفرق النشطة
                                                            </DialogTitle>
                                                            <p className="text-sm font-bold text-blue-100/80">
                                                                عرض تحليلي للأفراد المشاركين حالياً حسب جهات العمل
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col items-end bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 shadow-lg">
                                                        <div className="flex items-baseline gap-2">
                                                            <span className="text-4xl font-black font-mono tracking-tighter">{toArabicNumerals(activePersonnelCount || 0)}</span>
                                                            <span className="text-sm font-bold opacity-80">فرد</span>
                                                        </div>
                                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mt-1">إجمالي القوة الحالية</span>
                                                    </div>
                                                </div>
                                            </DialogHeader>
                                        </div>

                                        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: 'thin' }}>
                                            {/* احصائية جهات العمل */}
                                            <section className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                                    {statsByDepartment.map(([dept, count]: any) => {
                                                        const isActive = selectedDept === dept;
                                                        return (
                                                            <button
                                                                key={dept}
                                                                onClick={() => setSelectedDept(isActive ? null : dept)}
                                                                className={`flex flex-row items-center justify-between p-3.5 rounded-xl border transition-all group gap-3 text-right shadow-sm relative overflow-hidden ${isActive
                                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-md scale-[1.02] z-10'
                                                                    : 'bg-white dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-200 text-slate-700 dark:text-slate-300'
                                                                    }`}
                                                            >
                                                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                                                    <div className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center transition-all shadow-inner ${isActive ? 'bg-white/20' : 'bg-blue-50 dark:bg-blue-900/30 group-hover:bg-blue-600'
                                                                        }`}>
                                                                        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : 'bg-blue-600 group-hover:bg-white'
                                                                            }`}></div>
                                                                    </div>
                                                                    <span className={`text-[13px] font-black truncate ${isActive ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                                                                        }`}>{toArabicNumerals(dept)}</span>
                                                                </div>

                                                                <div className="flex items-baseline gap-1.5 shrink-0">
                                                                    <span className={`text-xl font-black tracking-tight ${isActive ? 'text-white' : 'text-blue-600 dark:text-blue-400'
                                                                        }`}>{toArabicNumerals(count)}</span>
                                                                    <span className={`text-[11px] font-black uppercase ${isActive ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                                                                        }`}>فرد</span>
                                                                </div>

                                                                {isActive && (
                                                                    <div className="absolute top-0 right-0 w-6 h-6 bg-white/10 rounded-bl-full flex items-center justify-center pointer-events-none">
                                                                        <CheckCircle2 className="w-2.5 h-2.5 text-white mr-1 mb-1" />
                                                                    </div>
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </section>

                                            {/* جدول الأفراد التفصيلي */}
                                            <section className="space-y-4">
                                                <div className="flex items-center justify-between mb-1 px-1">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-2 h-6 bg-indigo-600 rounded-full"></div>
                                                        <div className="flex flex-col">
                                                            <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight">بيانات الأفراد التفصيلية</h3>
                                                            {selectedDept && (
                                                                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 animate-in fade-in slide-in-from-right-1">
                                                                    عرض أفراد: {selectedDept}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {selectedDept && (
                                                            <button
                                                                onClick={() => setSelectedDept(null)}
                                                                className="text-[10px] font-black text-red-600 hover:text-red-700 underline decoration-red-200 underline-offset-4 px-2"
                                                            >
                                                                إلغاء التصفية
                                                            </button>
                                                        )}
                                                        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                                                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                                            <span className="text-xs font-black text-slate-600 dark:text-slate-400">
                                                                {selectedDept ? 'المعروض حالياً:' : 'إجمالي القوة:'} {toArabicNumerals(sortedPersonnel.length)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="border rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm border-slate-200 dark:border-slate-800">
                                                    <Table>
                                                        <TableHeader className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                                                            <TableRow className="hover:bg-transparent">
                                                                <TableHead className="text-center w-20 font-black text-slate-800 dark:text-slate-200 h-14 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/th border-l border-slate-400 dark:border-slate-600" onClick={() => requestSort('id')}>
                                                                    <div className="flex items-center justify-center gap-2">
                                                                        <span>م</span>
                                                                        {getSortIcon('id')}
                                                                    </div>
                                                                </TableHead>
                                                                <TableHead className="text-center font-black text-slate-800 dark:text-slate-200 h-14 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/th border-l border-slate-400 dark:border-slate-600" onClick={() => requestSort('rank')}>
                                                                    <div className="flex items-center justify-center gap-2">
                                                                        <span>الدرجة</span>
                                                                        {getSortIcon('rank')}
                                                                    </div>
                                                                </TableHead>
                                                                <TableHead className="text-center font-black text-slate-800 dark:text-slate-200 h-14 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/th border-l border-slate-400 dark:border-slate-600" onClick={() => requestSort('name')}>
                                                                    <div className="flex items-center justify-center gap-2">
                                                                        <span>الاسم</span>
                                                                        {getSortIcon('name')}
                                                                    </div>
                                                                </TableHead>
                                                                <TableHead className="text-center font-black text-slate-800 dark:text-slate-200 h-14 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/th border-l border-slate-400 dark:border-slate-600" onClick={() => requestSort('team_name')}>
                                                                    <div className="flex items-center justify-center gap-2">
                                                                        <span>الفرقة</span>
                                                                        {getSortIcon('team_name')}
                                                                    </div>
                                                                </TableHead>
                                                                <TableHead className="text-center font-black text-slate-800 dark:text-slate-200 h-14 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/th border-l border-slate-400 dark:border-slate-600" onClick={() => requestSort('sub_department')}>
                                                                    <div className="flex items-center justify-center gap-2">
                                                                        <span>جهة العمل</span>
                                                                        {getSortIcon('sub_department')}
                                                                    </div>
                                                                </TableHead>
                                                                <TableHead className="text-center font-black text-slate-800 dark:text-slate-200 h-14 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/th border-l border-slate-400 dark:border-slate-600" onClick={() => requestSort('team_start_date')}>
                                                                    <div className="flex items-center justify-center gap-2">
                                                                        <span>تاريخ الابتداء</span>
                                                                        {getSortIcon('team_start_date')}
                                                                    </div>
                                                                </TableHead>
                                                                <TableHead className="text-center font-black text-slate-800 dark:text-slate-200 h-14 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/th" onClick={() => requestSort('team_end_date')}>
                                                                    <div className="flex items-center justify-center gap-2">
                                                                        <span>تاريخ الانتهاء</span>
                                                                        {getSortIcon('team_end_date')}
                                                                    </div>
                                                                </TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {sortedPersonnel.map((person: any, idx: number) => (
                                                                <TableRow key={person.id} className="hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors border-b border-slate-300 dark:border-slate-700 last:border-0 group h-14">
                                                                    <TableCell className="text-center border-l border-slate-300 dark:border-slate-700 p-0">
                                                                        <div className="flex items-center justify-center w-full text-[13px] font-black text-slate-400 group-hover:text-blue-600 transition-colors">
                                                                            {toArabicNumerals(idx + 1)}
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center border-l border-slate-300 dark:border-slate-700 p-0">
                                                                        <div className="flex items-center justify-center w-full text-[16px] font-bold text-slate-700 dark:text-slate-300">
                                                                            {person.rank}
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center border-l border-slate-300 dark:border-slate-700 p-0">
                                                                        <div className="flex items-center justify-center w-full">
                                                                            <a
                                                                                href={route('personnel.view', person.id)}
                                                                                className="text-[16px] font-black text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-all underline decoration-slate-200 dark:decoration-slate-700 decoration-dotted underline-offset-4"
                                                                            >
                                                                                {person.name}
                                                                            </a>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center border-l border-slate-300 dark:border-slate-700 p-0">
                                                                        <div className="flex items-center justify-center w-full text-[15px] font-black text-indigo-700 dark:text-indigo-300">
                                                                            {toArabicNumerals(person.team_name || 'بدون')}
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center border-l border-slate-300 dark:border-slate-700 p-0">
                                                                        <div className="flex items-center justify-center w-full text-[15px] font-black text-blue-700 dark:text-blue-300">
                                                                            {toArabicNumerals(person.sub_department || 'غير محدد')}
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center border-l border-slate-300 dark:border-slate-700 p-0">
                                                                        <div className="flex items-center justify-center w-full text-[15px] font-black text-slate-600 dark:text-slate-400">
                                                                            {person.team_start_date ? formatDateArabic(person.team_start_date) : '-'}
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center p-0">
                                                                        <div className="flex items-center justify-center w-full text-[15px] font-black text-slate-600 dark:text-slate-400">
                                                                            {person.team_end_date ? formatDateArabic(person.team_end_date) : '-'}
                                                                        </div>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                            {!sortedPersonnel.length && (
                                                                <TableRow>
                                                                    <TableCell colSpan={6} className="text-center py-20 bg-slate-50/50 dark:bg-slate-800/20">
                                                                        <div className="flex flex-col items-center gap-3">
                                                                            <Users className="w-12 h-12 text-slate-300 dark:text-slate-700" />
                                                                            <p className="text-slate-500 dark:text-slate-400 font-black text-lg">
                                                                                لا يوجد أفراد في الفرق النشطة حالياً
                                                                            </p>
                                                                        </div>
                                                                    </TableCell>
                                                                </TableRow>
                                                            )}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            </section>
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

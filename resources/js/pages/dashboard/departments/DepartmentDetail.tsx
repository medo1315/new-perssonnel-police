import { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Building2, Users, ArrowRight, UserPlus, Filter, Download, ShieldAlert, ArrowLeft, Loader2, X, FilterX, Search } from 'lucide-react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Department, SubDepartment, Rank } from '@/types';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { CustomDataTable } from '@/components/ui/data-table';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import FilterBuilder, { FilterConfig } from '@/components/ui/filterBuilder';
import type { SelectOption } from '@/components/ui/react-select-wrapper';
import { usePermissions } from '@/hooks/usePermissions';
import { MissionsManagement } from '../missions/components/MissionsManagement';
import { SecondmentsManagement } from '../persons/components/SecondmentsManagement';
import { AbsencesManagement } from '../persons/components/AbsencesManagement';
import { RestsManagement } from '../persons/components/RestsManagement';
import { VacationsManagement } from '../vacations/components/VacationsManagement';
import { TeamPersonnelManagement } from '../persons/components/TeamPersonnelManagement';
import { generateTableColumns } from '@/utils/ledgerFieldRenderers';
import axios from 'axios';

interface Props {
    department: Department & { subDepartments?: SubDepartment[] };
    ranks: Rank[];
    departments: any[];
    subdepartments: any[];
    governates: any[];
    personnel_count: number;
}

export default function DepartmentDetail({
    department,
    ranks,
    departments,
    subdepartments,
    governates,
    personnel_count: initialCount,
}: Props) {
    const { can } = usePermissions();
    const tableRef = useRef<any>(null);
    const [search, setSearch] = useState('');
    const [showFilter, setShowFilter] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedPersonnelId, setSelectedPersonnelId] = useState<string | null>(null);
    const [stats, setStats] = useState<{ total: number; stats: any[] } | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);
    const exportByRankRef = useRef(false);

    // Initial countser states
    const [rankFilter, setRankFilter] = useState<string>('');
    const [subDepartmentFilter, setSubDepartmentFilter] = useState<string>('');
    const [DepartmentFilter, setDepartmentFilter] = useState<string>(String(department.id));
    const [governorateFilter, setGovernorateFilter] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const [activeLedgerId, setActiveLedgerId] = useState<string | null>(null);
    const [activeLedgerLabel, setActiveLedgerLabel] = useState<string | null>(null);
    const [ledgerDefinition, setLedgerDefinition] = useState<any>(null);
    const [loadingLedger, setLoadingLedger] = useState(false);

    const filtersRef = useRef({
        rank: '',
        sub_department: '',
        department: String(department.id),
        governorate: '',
        search: '',
        status: '',
    });

    useEffect(() => {
        filtersRef.current = {
            rank: rankFilter,
            sub_department: subDepartmentFilter,
            department: DepartmentFilter,
            governorate: governorateFilter,
            search: search,
            status: statusFilter,
        };
    }, [rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter, search, statusFilter]);

    const rankOptions: SelectOption[] = useMemo(() => ranks.map(r => ({ value: String(r.id), label: r.title })), [ranks]);
    const subDepartmentOptions: SelectOption[] = useMemo(() => subdepartments.map(sd => ({ value: String(sd.id), label: sd.full_name })), [subdepartments]);
    const DepartmentOptions: SelectOption[] = useMemo(() => departments.map(d => ({ value: String(d.id), label: d.name })), [departments]);
    const governorateOptions: SelectOption[] = useMemo(() => governates.map(g => ({ value: String(g.id), label: g.governate_name })), [governates]);

    const filters: FilterConfig[] = useMemo(() => [
        {
            label: 'الدرجات',
            name: 'rank',
            type: 'select',
            placeholder: 'اختر الدرجات',
            options: rankOptions,
            value: rankFilter,
            onChange: setRankFilter,
        },
        {
            label: 'الجهة الفرعية',
            name: 'sub_department',
            type: 'select',
            placeholder: 'اختر الجهة الفرعية',
            options: subDepartmentOptions,
            value: subDepartmentFilter,
            onChange: setSubDepartmentFilter,
        },
        {
            label: 'الجهة',
            name: 'department',
            type: 'select',
            placeholder: 'اختر الجهة ',
            options: DepartmentOptions,
            value: DepartmentFilter,
            onChange: setDepartmentFilter,
        },
        {
            label: 'المحافظة',
            name: 'governorate',
            type: 'select',
            placeholder: 'اختر المحافظة',
            options: governorateOptions,
            value: governorateFilter,
            onChange: setGovernorateFilter,
        },
    ], [rankOptions, subDepartmentOptions, DepartmentOptions, governorateOptions, rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter]);

    const fetchStats = async () => {
        setLoadingStats(true);
        try {
            const params = new URLSearchParams();
            if (filtersRef.current.department) params.append('department_id', filtersRef.current.department);
            if (filtersRef.current.rank) params.append('rank_id', filtersRef.current.rank);
            if (filtersRef.current.sub_department) params.append('sub_department_id', filtersRef.current.sub_department);
            if (filtersRef.current.governorate) params.append('governorate_id', filtersRef.current.governorate);
            if (filtersRef.current.search) params.append('search[value]', filtersRef.current.search);
            if (filtersRef.current.status) params.append('status', filtersRef.current.status);

            const response = await fetch(`/personnel/stats?${params.toString()}`);
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (api) api.ajax.reload(null, false);
        }, 500);
        return () => clearTimeout(timeOutId);
    }, [search, rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter, statusFilter]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            fetchStats();
        }, 500);
        return () => clearTimeout(timeOutId);
    }, [search, rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter]);

    const handleLedgerSwitch = async (ledgerId: string, label: string) => {
        if (!ledgerId) return;

        if (activeLedgerId === ledgerId) {
            handleBackToPersonnel();
            return;
        }
        
        setActiveLedgerId(ledgerId);
        setActiveLedgerLabel(label);
        
        if (['missions', 'secondments', 'absences', 'rests', 'vacations', 'teams'].includes(ledgerId)) {
            // These are handled by specific components or special logic
            setLedgerDefinition(null);
            return;
        }

        setLoadingLedger(true);
        try {
            const response = await axios.get(`/api/ledgers/${ledgerId}/definition`);
            if (response.data.success) {
                setLedgerDefinition(response.data.data || response.data.ledger);
            }
        } catch (error) {
            console.error('Failed to fetch ledger definition:', error);
            toast.error('فشل في تحميل تعريف الدفتر');
        } finally {
            setLoadingLedger(false);
        }
    };

    const handleBackToPersonnel = () => {
        setActiveLedgerId(null);
        setActiveLedgerLabel(null);
        setLedgerDefinition(null);
    };

    useEffect(() => {
        const handleClick = (e: Event) => {
            const target = e.target as HTMLElement;
            const button = target.closest('.action-btn');
            const nameSpan = target.closest('[data-action="view-name"]');
            const statusBadge = target.closest('[data-action="view-status-ledger"]');

            if (nameSpan) {
                const id = nameSpan.getAttribute('data-person-id');
                if (id) router.visit(`/personnel/view/${id}`);
                return;
            }

            if (statusBadge) {
                const ledgerId = statusBadge.getAttribute('data-ledger-id');
                const targetUrl = statusBadge.getAttribute('data-target-url');
                const personId = statusBadge.getAttribute('data-person-id');

                if (!ledgerId && !targetUrl) return;

                // إذا كان هناك رابط مباشر من السيرفر استخدمه
                if (targetUrl) {
                    router.visit(targetUrl);
                    return;
                }

                // وإلا نبني الرابط بناءً على ledger_id
                if (ledgerId) {
                    const personName = statusBadge.getAttribute('data-person-name');
                    const searchParam = personName ? `&search=${encodeURIComponent(personName)}` : '';
                    const searchParamQuestion = personName ? `?search=${encodeURIComponent(personName)}` : '';

                    // صفحة الانتداب
                    if (ledgerId === 'internal-delegation-ledger') {
                        router.visit(route('secondments.index') + '?tab=internal-delegation-ledger' + searchParam);
                    } else if (ledgerId === 'external-delegation-ledger') {
                        router.visit(route('secondments.index') + '?tab=external-delegation-ledger' + searchParam);
                    } else if (ledgerId === 'foreign-ministry-secondment-ledger') {
                        router.visit(route('secondments.index') + '?tab=foreign-ministry-secondment-ledger' + searchParam);
                    }
                    // صفحة المأموريات
                    else if (ledgerId === 'internal-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=internal' + searchParam);
                    } else if (ledgerId === 'external-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=external' + searchParam);
                    } else if (ledgerId === 'peacekeeping-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=peacekeeping' + searchParam);
                    } else if (ledgerId === 'daily-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=daily' + searchParam);
                    }
                    // صفحة الأجازات
                    else if (
                        ledgerId === 'annual-leave-ledger' ||
                        ledgerId === 'sick-leave-ledger' ||
                        ledgerId === 'emergency-leave-ledger' ||
                        ledgerId === 'special-leave-ledger'
                    ) {
                        router.visit(route('vacations.index') + (personName ? `?search=${encodeURIComponent(personName)}` : ''));
                    }
                    // صفحة الفرق والتدريب
                    else if (ledgerId === 'team' || ledgerId.includes('team') || ledgerId.includes('training')) {
                        router.visit(route('teams.index') + (personName ? `?search=${encodeURIComponent(personName)}` : ''));
                    }
                    // الدفاتر الأخرى
                    else {
                        router.visit(`/ledgers/${ledgerId}?person_id=${personId}` + searchParam);
                    }
                }
                return;
            }

            if (!button) return;
            const row = button.closest('[data-person-id]');
            if (!row) return;
            const id = row.getAttribute('data-person-id');
            if (!id) return;

            if (button.classList.contains('view-person-btn')) {
                router.visit(`/personnel/view/${id}`);
            } else if (button.classList.contains('quick-edit-btn') || button.classList.contains('full-edit-btn')) {
                router.visit(`/personnel/edit/${id}`);
            } else if (button.classList.contains('delete-person-btn')) {
                setSelectedPersonnelId(id);
                setDeleteDialogOpen(true);
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    const handleBack = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const fromExpanded = urlParams.get('from_expanded');
        const expanded = fromExpanded || String(department.id);
        router.visit(route('departments.index', { expanded }));
    };

    // معالجة زر Backspace للرجوع أو مسح الفلتر
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Backspace') {
                const target = e.target as HTMLElement;
                const isInput = target.tagName === 'INPUT' || 
                    target.tagName === 'TEXTAREA' || 
                    target.isContentEditable || 
                    target.closest('.select-container') || 
                    target.closest('[role="combobox"]') || 
                    target.closest('.rdp');
                
                if (!isInput) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (statusFilter) {
                        setStatusFilter('');
                    } else {
                        handleBack();
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown, { capture: true });
        return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
    }, [statusFilter, handleBack]);

    const handleExportPdf = () => {
        const params = new URLSearchParams();
        if (rankFilter) params.append('rank_id', rankFilter);
        if (subDepartmentFilter) params.append('sub_department_id', subDepartmentFilter);
        if (DepartmentFilter) params.append('department_id', DepartmentFilter);
        if (governorateFilter) params.append('governorate_id', governorateFilter);
        if (search) params.append('search', search);
        if (statusFilter) params.append('status', statusFilter);
        router.visit(`/personnel/export-pdf?${params.toString()}`);
    };

    const handleDelete = () => {
        if (selectedPersonnelId) {
            router.delete(route('personnel.destroy', selectedPersonnelId), {
                onSuccess: () => {
                    toast.success('تم حذف الفرد بنجاح');
                    setDeleteDialogOpen(false);
                    tableRef.current?.getApi?.()?.ajax.reload(null, false);
                }
            });
        }
    };

    if (!can('view-personnel')) {
        return (
            <DashboardLayout>
                <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الأفراد</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-4 sm:space-y-5 md:space-y-6" dir="rtl">
                <PageGradientHeader
                    title={`قوة ${department.name}`}
                    description={`عرض الأفراد والبيانات التفصيلية لـ ${department.name}`}
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="text-right flex-1 space-y-2">
                            <h1 className="text-3xl font-bold text-white drop-shadow-sm">قوة {department.name}</h1>
                            <p className="text-base text-blue-100/90 dark:text-blue-200/90">
                                {department.subDepartments && department.subDepartments.length > 0
                                    ? `${toArabicNumerals(department.subDepartments.length)} جهة فرعية`
                                    : 'الجهة الرئيسية'}
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg shadow-black/5">
                            <Building2 className="w-10 h-10 text-white drop-shadow-sm" />
                        </div>
                    </div>
                </PageGradientHeader>

                {department.subDepartments && department.subDepartments.length > 0 && (
                    <div className="space-y-4 mb-4">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">الجهات الفرعية</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {department.subDepartments.map((sub) => (
                                <Card
                                    key={sub.id}
                                    className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden group"
                                    onClick={() => {
                                        const urlParams = new URLSearchParams(window.location.search);
                                        const fromExpanded = urlParams.get('from_expanded') || String(department.id);
                                        router.visit(route('sub-department.show', { id: sub.id, from_expanded: fromExpanded }));
                                    }}
                                >
                                    <div className="p-4 flex items-center justify-between gap-3">
                                        <div className="text-right flex-1 truncate">
                                            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 transition-colors truncate">
                                                {sub.name}
                                            </h3>
                                        </div>
                                        <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-sm font-mono font-bold">
                                            {toArabicNumerals(sub.personnel_count || 0)}
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl overflow-hidden">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50/80 via-white to-blue-50/30 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 py-4">
                        <CardTitle className="flex items-center justify-between flex-row-reverse gap-3">
                            <div className="flex items-center gap-2">
                                {can('add-personnel') && (
                                    <Button
                                        onClick={() => router.visit(`${route('persons.add')}?department=${department.id}`)}
                                        size="sm"
                                        className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 flex-row-reverse gap-2 px-5 h-10 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <UserPlus className="w-4 h-4" />
                                        إضافة فرد
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 text-slate-600"
                                    onClick={() => router.visit(route('dashboard'))}
                                >
                                    العودة للرئيسية
                                    <ArrowRight className="w-4 h-4 rotate-180" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 text-slate-600"
                                    onClick={handleBack}
                                >
                                    العودة للجهات
                                    <ArrowRight className="w-4 h-4 rotate-180" />
                                </Button>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-xl shadow-md shadow-blue-500/20">
                                    <Building2 className="w-4 h-4" />
                                    <span className="font-bold text-sm">القوة</span>
                                    <div className="w-px h-4 bg-white/30" />
                                    <span className="font-black text-lg tabular-nums">{toArabicNumerals(initialCount)}</span>
                                    <span className="text-xs text-blue-100 font-medium">فرد</span>
                                </div>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5 pt-5 px-5 pb-5">
                        {/* الإحصائيات الخاصة بالفلاتر */}
                        {stats && stats.stats.length > 0 && (
                            <div className="rounded-xl overflow-hidden">
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1 h-5 rounded-full bg-gradient-to-b from-blue-500 to-blue-600" />
                                        <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300">إحصائية الأفراد المعروضين</h3>
                                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold tabular-nums">{toArabicNumerals(stats.total)}</span>
                                    </div>
                                    {loadingStats && (
                                        <div className="flex items-center gap-1.5 text-blue-500">
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            <span className="text-[10px] font-medium">جاري التحديث</span>
                                        </div>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
                                    {stats.stats.map((stat, idx) => {
                                        const colorMap: Record<string, { bg: string; shadow: string }> = {
                                            red: { bg: 'bg-gradient-to-br from-red-500 to-red-600 text-white border-red-600/50 dark:from-red-700 dark:to-red-800 dark:border-red-700/50', shadow: 'shadow-red-500/20' },
                                            amber: { bg: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-600/50 dark:from-amber-700 dark:to-amber-800 dark:border-amber-700/50', shadow: 'shadow-amber-500/20' },
                                            orange: { bg: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-600/50 dark:from-orange-700 dark:to-orange-800 dark:border-orange-700/50', shadow: 'shadow-orange-500/20' },
                                            blue: { bg: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-600/50 dark:from-blue-700 dark:to-blue-800 dark:border-blue-700/50', shadow: 'shadow-blue-500/20' },
                                            emerald: { bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-600/50 dark:from-emerald-700 dark:to-emerald-800 dark:border-emerald-700/50', shadow: 'shadow-emerald-500/20' },
                                            teal: { bg: 'bg-gradient-to-br from-teal-500 to-teal-600 text-white border-teal-600/50 dark:from-teal-700 dark:to-teal-800 dark:border-teal-700/50', shadow: 'shadow-teal-500/20' },
                                            cyan: { bg: 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white border-cyan-600/50 dark:from-cyan-700 dark:to-cyan-800 dark:border-cyan-700/50', shadow: 'shadow-cyan-500/20' },
                                            indigo: { bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-indigo-600/50 dark:from-indigo-700 dark:to-indigo-800 dark:border-indigo-700/50', shadow: 'shadow-indigo-500/20' },
                                            violet: { bg: 'bg-gradient-to-br from-violet-500 to-violet-600 text-white border-violet-600/50 dark:from-violet-700 dark:to-violet-800 dark:border-violet-700/50', shadow: 'shadow-violet-500/20' },
                                            fuchsia: { bg: 'bg-gradient-to-br from-fuchsia-500 to-fuchsia-600 text-white border-fuchsia-600/50 dark:from-fuchsia-700 dark:to-fuchsia-800 dark:border-fuchsia-700/50', shadow: 'shadow-fuchsia-500/20' },
                                            purple: { bg: 'bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-600/50 dark:from-purple-700 dark:to-purple-800 dark:border-purple-700/50', shadow: 'shadow-purple-500/20' },
                                            rose: { bg: 'bg-gradient-to-br from-rose-500 to-rose-600 text-white border-rose-600/50 dark:from-rose-700 dark:to-rose-800 dark:border-rose-700/50', shadow: 'shadow-rose-500/20' },
                                            slate: { bg: 'bg-gradient-to-br from-slate-500 to-slate-600 text-white border-slate-600/50 dark:from-slate-700 dark:to-slate-800 dark:border-slate-700/50', shadow: 'shadow-slate-500/20' },
                                        };
                                        const colors = colorMap[stat.color] || colorMap.slate;
                                        const isSelected = (stat.ledger_id && activeLedgerId === stat.ledger_id) || (statusFilter === stat.label);
                                        return (
                                            <div
                                                key={idx}
                                                onClick={() => {
                                                    if (stat.ledger_id) {
                                                        handleLedgerSwitch(stat.ledger_id, stat.label);
                                                        setStatusFilter('');
                                                    } else {
                                                        if (statusFilter === stat.label) {
                                                            setStatusFilter('');
                                                        } else {
                                                            setStatusFilter(stat.label);
                                                            handleBackToPersonnel();
                                                        }
                                                    }
                                                }}
                                                className={`relative flex justify-between items-center p-3 rounded-xl border cursor-pointer ${colors.bg} shadow-md ${colors.shadow} transition-all duration-200 ${isSelected ? 'ring-2 ring-offset-2 ring-blue-400 scale-[1.04] shadow-lg' : 'hover:scale-[1.03] hover:shadow-lg'} active:scale-[0.98]`}
                                            >
                                                {isSelected && (
                                                    <div className="absolute top-1 left-1">
                                                        <span className="flex h-2.5 w-2.5">
                                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white shadow-sm" />
                                                        </span>
                                                    </div>
                                                )}
                                                <span className="font-bold text-sm whitespace-nowrap">{stat.label}</span>
                                                <span className="text-lg font-black bg-white/25 backdrop-blur-sm px-2.5 py-0.5 rounded-lg border border-white/20 shadow-inner min-w-[2rem] text-center tabular-nums">
                                                    {toArabicNumerals(stat.count)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* شريط البحث */}
                        <div className="space-y-3">
                            {/* Row 1: Search + Filter toggle */}
                            <div className="flex gap-3 items-center">
                                <div className="relative flex-1">
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                                        <Search className="w-5 h-5" />
                                    </div>
                                    <Input
                                        type="text"
                                        placeholder="ابحث بالاسم، الدرجة، رقم الشرطة، المحافظة..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="h-12 text-base pr-10 pl-10 rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-700 transition-colors shadow-sm"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch('')}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 hover:bg-red-100 dark:bg-slate-600 dark:hover:bg-red-900/50 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 flex items-center justify-center transition-all"
                                            title="مسح البحث"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                                <Button
                                    onClick={() => setShowFilter(!showFilter)}
                                    className={`gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm ${showFilter
                                        ? 'bg-blue-700 hover:bg-blue-800 ring-2 ring-blue-300 dark:ring-blue-600 shadow-blue-500/20'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                        }`}
                                >
                                    <Filter className="w-4 h-4" />
                                    فلترة
                                </Button>
                            </div>

                            {/* Row 2: Export buttons */}
                            {can('export-data') && (
                                <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50/80 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">التصدير:</span>

                                    {/* Excel group */}
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            size="sm"
                                            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-green-500/20 hover:shadow-md hover:shadow-green-500/30 transition-all duration-200"
                                            onClick={() => {
                                                const api = tableRef.current?.getApi?.();
                                                if (api) {
                                                    api.button('.buttons-excel').trigger();
                                                }
                                            }}
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            إستخراج Excel
                                        </Button>
                                        <Button
                                            size="sm"
                                            className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-emerald-500/20 hover:shadow-md hover:shadow-emerald-500/30 transition-all duration-200"
                                            onClick={() => {
                                                const api = tableRef.current?.getApi?.();
                                                if (api) {
                                                    exportByRankRef.current = true;

                                                    api.one('draw.dt', function () {
                                                        api.button('.buttons-excel').trigger();
                                                        setTimeout(() => {
                                                            exportByRankRef.current = false;
                                                            api.ajax.reload(null, false);
                                                        }, 1000);
                                                    });

                                                    api.ajax.reload(null, false);
                                                }
                                            }}
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            Excel بترتيب الدرجة
                                        </Button>
                                    </div>

                                    <div className="w-px h-6 bg-slate-200 dark:bg-slate-600 hidden sm:block mx-1" />

                                    <Button
                                        size="sm"
                                        className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-red-500/20 hover:shadow-md hover:shadow-red-500/30 transition-all duration-200"
                                        onClick={handleExportPdf}
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        تصدير PDF
                                    </Button>
                                </div>
                            )}
                        </div>

                        {showFilter && (
                            <div className="p-5 bg-gradient-to-b from-slate-50 to-white dark:from-slate-700 dark:to-slate-800 rounded-xl border border-slate-200 dark:border-slate-600 shadow-sm">
                                <FilterBuilder filters={filters} />
                            </div>
                        )}

                        <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-700">
                             {activeLedgerId ? (
                                <div className="bg-white dark:bg-slate-800 p-6 animate-in slide-in-from-bottom-2 duration-300">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-4">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleBackToPersonnel}
                                                className="rounded-xl border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 gap-2 px-4 shadow-sm"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                رجوع للأفراد
                                            </Button>
                                            <div className="h-10 w-px bg-slate-200 dark:bg-slate-700 mx-1" />
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-slate-500 mb-0.5">الدفتر الحالي</span>
                                                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                                                    {activeLedgerLabel}
                                                </h2>
                                            </div>
                                        </div>
                                    </div>

                                    {activeLedgerId === 'missions' && (
                                        <MissionsManagement 
                                            type={
                                                activeLedgerLabel?.includes('خارجية') ? 'external_mission' : 
                                                activeLedgerLabel?.includes('حفظ سلام') ? 'un_mission' : 
                                                activeLedgerLabel?.includes('يومية') ? 'daily_mission' : 
                                                'internal_mission'
                                            } 
                                            countMode="active" 
                                            departmentId={department.id} 
                                            subDepartmentId={subDepartmentFilter}
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            globalSearch={search}
                                            showTabs={true}
                                        />
                                    )}

                                    {activeLedgerId === 'secondments' && (
                                        <SecondmentsManagement 
                                            departmentId={department.id} 
                                            subDepartmentId={subDepartmentFilter}
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            search={search}
                                        />
                                    )}

                                    {activeLedgerId === 'absences' && (
                                        <AbsencesManagement 
                                            departmentId={department.id} 
                                            subDepartmentId={subDepartmentFilter}
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            search={search}
                                        />
                                    )}

                                    {activeLedgerId === 'rests' && (
                                        <RestsManagement 
                                            departmentId={department.id} 
                                            subDepartmentId={subDepartmentFilter}
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            search={search}
                                        />
                                    )}

                                    {!['missions', 'secondments', 'absences', 'rests', 'vacations', 'teams'].includes(activeLedgerId) && (
                                        <>
                                            {loadingLedger ? (
                                                <div className="flex flex-col items-center justify-center py-24 gap-4">
                                                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                                                    <p className="text-slate-500 font-black text-lg">جاري تحميل بيانات الدفتر...</p>
                                                </div>
                                            ) : (
                                                <CustomDataTable
                                                    key={`${activeLedgerId}-${subDepartmentFilter}-${rankFilter}-${governorateFilter}-${search}`}
                                                    columns={generateTableColumns(ledgerDefinition)}
                                                    ajax={{
                                                        url: `/api/ledgers/${activeLedgerId}/entries`,
                                                        data: (d: any) => {
                                                            d.department_id = department.id;
                                                            if (subDepartmentFilter) d.sub_department_id = subDepartmentFilter;
                                                            if (rankFilter) d.rank_id = rankFilter;
                                                            if (governorateFilter) d.governorate_id = governorateFilter;
                                                            if (search) d.search = { value: search, regex: false };
                                                            return d;
                                                        }
                                                    } as any}
                                                    options={{
                                                        processing: true,
                                                        serverSide: true,
                                                        scrollX: true,
                                                        searching: true,
                                                        ordering: true,
                                                        pageLength: 25,
                                                        layout: {
                                                            topStart: 'buttons',
                                                        },
                                                        buttons: ['copy', 'excel', 'pdf', 'print', 'colvis']
                                                    }}
                                                />
                                            )}
                                        </>
                                    )}
                                    
                                    {activeLedgerId === 'vacations' && (
                                        <VacationsManagement 
                                            departmentId={department.id}
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            globalSearch={search}
                                        />
                                    )}
                                    
                                    {activeLedgerId === 'teams' && (
                                        <TeamPersonnelManagement 
                                            departmentId={department.id}
                                            subDepartmentId={subDepartmentFilter}
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            search={search}
                                        />
                                    )}
                                </div>
                             ) : (
                                <CustomDataTable
                                    ref={tableRef}
                                    columns={[
                                        {
                                            title: 'م',
                                            data: 'id',
                                            className: 'text-center font-bold w-12',
                                            render: (_d: any, _t: any, _r: any, meta: any) => toArabicNumerals(meta.row + meta.settings._iDisplayStart + 1),
                                            searchable: false,
                                        },
                                        {
                                            title: 'الاسم',
                                            data: 'name',
                                            className: 'min-w-[140px]',
                                            render: (_d: any, _t: any, row: any) => `
                                                <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">
                                                    ${row.name}
                                                </span>
                                            `,
                                            orderable: true,
                                            searchable: false,
                                        },
                                        {
                                            title: 'الدرجات',
                                            data: 'rank',
                                            className: 'min-w-[90px]',
                                            render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d}</span>`,
                                            orderable: true,
                                            searchable: false,
                                        },
                                        {
                                            title: 'رقم الشرطة',
                                            data: 'police_number',
                                            className: 'min-w-[80px] font-semibold',
                                            render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(d)}</span>`,
                                            orderable: true,
                                            searchable: false,
                                        },
                                        {
                                            title: 'الجهة',
                                            data: 'sub_department',
                                            className: 'min-w-[120px]',
                                            render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${d || '-'}</span>`,
                                            orderable: true,
                                            searchable: false,
                                        },
                                        {
                                            title: 'المحافظة',
                                            data: 'governorate',
                                            className: 'min-w-[90px]',
                                            render: (d: any) => `<span class="text-slate-600 dark:text-white font-bold">${d || '-'}</span>`,
                                            orderable: true,
                                            searchable: false,
                                        },
                                        {
                                            title: 'الحالة',
                                            data: 'status',
                                            className: 'text-center min-w-[90px]',
                                            render: (data: any, _type: any, row: any) => {
                                                if (!data || !data.label) return '-';
                                                const colorMap: Record<string, string> = {
                                                    red: 'bg-red-600 text-white border-red-700 dark:bg-red-800 dark:text-red-100 dark:border-red-900',
                                                    amber: 'bg-amber-600 text-white border-amber-700 dark:bg-amber-800 dark:text-amber-100 dark:border-amber-900',
                                                    orange: 'bg-orange-600 text-white border-orange-700 dark:bg-orange-800 dark:text-orange-100 dark:border-orange-900',
                                                    blue: 'bg-blue-600 text-white border-blue-700 dark:bg-blue-800 dark:text-blue-100 dark:border-blue-900',
                                                    emerald: 'bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-800 dark:text-emerald-100 dark:border-emerald-900',
                                                    teal: 'bg-teal-600 text-white border-teal-700 dark:bg-teal-800 dark:text-teal-100 dark:border-teal-900',
                                                    cyan: 'bg-cyan-600 text-white border-cyan-700 dark:bg-cyan-800 dark:text-cyan-100 dark:border-cyan-900',
                                                    indigo: 'bg-indigo-600 text-white border-indigo-700 dark:bg-indigo-800 dark:text-indigo-100 dark:border-indigo-900',
                                                    violet: 'bg-violet-600 text-white border-violet-700 dark:bg-violet-800 dark:text-violet-100 dark:border-violet-900',
                                                    fuchsia: 'bg-fuchsia-600 text-white border-fuchsia-700 dark:bg-fuchsia-800 dark:text-fuchsia-100 dark:border-fuchsia-900',
                                                    purple: 'bg-purple-600 text-white border-purple-700 dark:bg-purple-800 dark:text-purple-100 dark:border-purple-900',
                                                    rose: 'bg-rose-600 text-white border-rose-700 dark:bg-rose-800 dark:text-rose-100 dark:border-rose-900',
                                                    slate: 'bg-slate-600 text-white border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-900',
                                                };
                                                const classes = colorMap[data.color] || colorMap.slate;
                                                const untilText = data.until ? ` <span class="mr-1 text-[0.85em]" dir="rtl">(حتى ${formatDateArabic(data.until)})</span>` : '';
                                                const cursorClass = (data.ledger_id || row.status_target_url) ? 'cursor-pointer hover:opacity-80 transition-opacity' : '';
    
                                                return `
                                                    <span 
                                                        class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${classes} shadow-sm whitespace-nowrap ${cursorClass}"
                                                        ${(data.ledger_id || row.status_target_url) ? `data-action="view-status-ledger" data-ledger-id="${data.ledger_id || ''}" data-person-id="${row.id}" data-person-name="${row.name}" data-target-url="${row.status_target_url || ''}"` : ''}
                                                    >
                                                        <span class="w-1.5 h-1.5 rounded-full bg-white ml-2 animate-pulse"></span>
                                                        ${data.label}${untilText}
                                                    </span>
                                                `;
                                            },
                                            orderable: true,
                                            searchable: false,
                                        },
                                        {
                                            title: 'الإجراءات',
                                            data: 'id' as any,
                                            className: 'min-w-[130px] text-center',
                                            render: (_d: any, _t: any, row: any) => {
                                                const canView = can('view-personnel-details');
                                                const canEdit = can('edit-personnel');
                                                const canDelete = can('delete-personnel');
                                                if (!canView && !canEdit && !canDelete) return '';
                                                return `
                                                    <div class="flex items-center justify-center gap-1" data-person-id="${row.id}">
                                                        ${canView ? `
                                                        <button class="action-btn view-person-btn px-2 py-1.5 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 transition-all shadow-sm hover:shadow-md" title="عرض">
                                                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                                                            </svg>
                                                        </button>` : ''}
                                                        ${canEdit ? `
                                                        <button class="action-btn quick-edit-btn px-2 py-1.5 rounded-lg hover:bg-amber-50 text-amber-600 hover:amber-700 border border-amber-300 hover:border-amber-300 transition-all shadow-sm hover:shadow-md" title="تعديل">
                                                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                                            </svg>
                                                        </button>` : ''}
                                                        ${canDelete ? `
                                                        <button class="action-btn delete-person-btn px-2 py-1.5 rounded-lg hover:bg-red-50 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 transition-all shadow-sm hover:shadow-md" title="حذف">
                                                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                                            </svg>
                                                        </button>` : ''}
                                                    </div>
                                                `;
                                            },
                                            orderable: false,
                                            searchable: false,
                                            visible: can('view-personnel-details') || can('edit-personnel') || can('delete-personnel'),
                                        }
                                    ]}
                                    ajax={{
                                        url: route('persons.all'),
                                        type: 'GET',
                                        data: (d: any) => {
                                            d.rank_id = filtersRef.current.rank;
                                            d.sub_department_id = filtersRef.current.sub_department;
                                            d.department_id = filtersRef.current.department;
                                            d.governorate_id = filtersRef.current.governorate;
                                            d.search = { value: filtersRef.current.search, regex: false };
                                            if (filtersRef.current.status) d.status = filtersRef.current.status;
                                            return d;
                                        },
                                    } as any}
                                    options={{
                                        processing: true,
                                        serverSide: true,
                                        scrollX: true,
                                        searching: false,
                                        ordering: true,
                                        layout: {
                                            topStart: 'buttons',
                                        },
                                        buttons: [
                                            'copy',
                                            'csv',
                                            'excel',
                                            'pdf',
                                            'print',
                                            'colvis',
                                        ],
                                    } as any}
                                    search={search}
                                />
                             )}
                        </div>
                    </CardContent>
                </Card>

                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <AlertDialogContent dir="rtl" className="bg-white dark:bg-slate-800 border-0 shadow-xl">
                        <AlertDialogHeader className="text-right">
                            <AlertDialogTitle className="text-xl text-slate-800 dark:text-slate-100">هل أنت متأكد؟</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                                سيتم حذف الفرد نهائياً من قاعدة البيانات. هذا الإجراء لا يمكن التراجع عنه.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-3">
                            <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-lg shadow-red-500/30"
                            >
                                حذف
                            </AlertDialogAction>
                            <AlertDialogCancel className="hover:bg-slate-100">إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}

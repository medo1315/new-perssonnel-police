import { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Users, UserPlus, Filter, Download, ShieldAlert, Car, ArrowRight, Printer } from 'lucide-react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import axios from 'axios';
import { Rank, Department } from '@/types';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { CustomDataTable } from '@/components/ui/data-table';
import { AddDriverDialog } from './AddDriverDialog';
import { EditDriverDialog } from './EditDriverDialog';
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

interface Props {
    ranks: Rank[];
    departments: any[];
    subdepartments: any[];
    governates: any[];
    personnel_count: number;
    print_settings?: Department;
}

export default function DriversOverview({
    ranks,
    departments,
    subdepartments,
    governates,
    personnel_count: initialCount,
    print_settings,
}: Props) {
    const { can } = usePermissions();
    const tableRef = useRef<any>(null);
    const [search, setSearch] = useState('');
    const [showFilter, setShowFilter] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedPersonnelId, setSelectedPersonnelId] = useState<string | null>(null);
    const [addDriverOpen, setAddDriverOpen] = useState(false);
    const [editDriverOpen, setEditDriverOpen] = useState(false);
    const [stats, setStats] = useState<{ total: number; stats: any[] } | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);
    const [personnelCount, setPersonnelCount] = useState(initialCount);

    const fetchStats = async () => {
        setLoadingStats(true);
        try {
            const params: any = { has_license: '1' };
            if (filtersRef.current.department) params.department_id = filtersRef.current.department;
            if (filtersRef.current.rank) params.rank_id = filtersRef.current.rank;
            if (filtersRef.current.sub_department) params.sub_department_id = filtersRef.current.sub_department;
            if (filtersRef.current.governorate) params.governorate_id = filtersRef.current.governorate;
            if (filtersRef.current.search) params['search[value]'] = filtersRef.current.search;
            if (filtersRef.current.status) params.status = filtersRef.current.status;

            const response = await axios.get(route('persons.stats'), { params });
            setStats(response.data);
            // سنقوم بالتحديث من جدول البيانات فقط لضمان الدقة الكاملة
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoadingStats(false);
        }
    };

    // Filter states
    const [rankFilter, setRankFilter] = useState<string>('');
    const [subDepartmentFilter, setSubDepartmentFilter] = useState<string>('');
    const [DepartmentFilter, setDepartmentFilter] = useState<string>('');
    const [governorateFilter, setGovernorateFilter] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const filtersRef = useRef({
        rank: '',
        sub_department: '',
        department: '',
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
    const subDepartmentOptions: SelectOption[] = useMemo(() => subdepartments.map(sd => ({ value: String(sd.id), label: sd.name })), [subdepartments]);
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

    // Simplified fetchStats removed because we are using the one above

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

    useEffect(() => {
        fetchStats();
    }, []);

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
                    // صفحة الانتداب
                    if (ledgerId === 'internal-delegation-ledger') {
                        router.visit(route('secondments.index') + '?tab=internal-delegation-ledger');
                    } else if (ledgerId === 'external-delegation-ledger') {
                        router.visit(route('secondments.index') + '?tab=external-delegation-ledger');
                    } else if (ledgerId === 'foreign-ministry-secondment-ledger') {
                        router.visit(route('secondments.index') + '?tab=foreign-ministry-secondment-ledger');
                    }
                    // صفحة المأموريات
                    else if (ledgerId === 'internal-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=internal');
                    } else if (ledgerId === 'external-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=external');
                    } else if (ledgerId === 'peacekeeping-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=peacekeeping');
                    } else if (ledgerId === 'daily-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=daily');
                    }
                    // صفحة الأجازات
                    else if (
                        ledgerId === 'annual-leave-ledger' ||
                        ledgerId === 'sick-leave-ledger' ||
                        ledgerId === 'emergency-leave-ledger' ||
                        ledgerId === 'special-leave-ledger'
                    ) {
                        router.visit(route('vacations.index'));
                    }
                    // صفحة الفرق والتدريب
                    else if (ledgerId === 'team' || ledgerId.includes('team') || ledgerId.includes('training')) {
                        router.visit(route('teams.index'));
                    }
                    // الدفاتر الأخرى
                    else {
                        router.visit(`/ledgers/${ledgerId}?person_id=${personId}`);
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
            } else if (button.classList.contains('quick-edit-btn')) {
                setSelectedPersonnelId(id);
                setEditDriverOpen(true);
            } else if (button.classList.contains('full-edit-btn')) {
                router.visit(`/personnel/edit/${id}`);
            } else if (button.classList.contains('delete-person-btn')) {
                setSelectedPersonnelId(id);
                setDeleteDialogOpen(true);
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);


    const handlePrint = async () => {
        const params = new URLSearchParams();
        if (search) params.append('search[value]', search);
        if (rankFilter) params.append('rank_id', rankFilter);
        if (subDepartmentFilter) params.append('sub_department_id', subDepartmentFilter);
        if (DepartmentFilter) params.append('department_id', DepartmentFilter);
        if (governorateFilter) params.append('governorate_id', governorateFilter);
        if (statusFilter) params.append('status', statusFilter);
        params.append('has_license', '1');
        params.append('length', '-1'); // Get all filtered drivers

        const toastId = toast.loading('جاري تجهيز التقرير للطباعة...');

        try {
            const response = await fetch(`${route('persons.all')}?${params.toString()}`, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) throw new Error('Failed to fetch data');

            const result = await response.json();
            // DataTables returns data in 'data' property
            const data = result.data || [];

            if (data.length === 0) {
                toast.error('لا يوجد بيانات لطباعتها', { id: toastId });
                return;
            }

            const headers = ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الجهة', 'تاريخ البداية', 'تاريخ الانتهاء'];
            const headerRow = headers.map(h => `<th style="border:1px solid #000;padding:8px;background:#f0f0f0;font-weight:bold">${h}</th>`).join('');
            const bodyRows = data.map((p: any, idx: number) =>
                `<tr>
                    <td style="border:1px solid #000;padding:6px;text-align:center">${toArabicNumerals(idx + 1)}</td>
                    <td style="border:1px solid #000;padding:6px;text-align:center">${p.rank || '-'}</td>
                    <td style="border:1px solid #000;padding:6px;text-align:center">${p.name || '-'}</td>
                    <td style="border:1px solid #000;padding:6px;text-align:center">${toArabicNumerals(p.police_number || '-')}</td>
                    <td style="border:1px solid #000;padding:6px;text-align:center">${p.sub_department || '-'}</td>
                    <td style="border:1px solid #000;padding:6px;text-align:center">${formatDateArabic(p.license_start_date)}</td>
                    <td style="border:1px solid #000;padding:6px;text-align:center">${formatDateArabic(p.license_expiry_date)}</td>
                </tr>`
            ).join('');

            const printWindow = window.open('', '_blank');
            if (printWindow) {
                let headerContent = `
                    <div class="header-info">
                        <div>${print_settings?.name || ''}</div>
                        <div>تاريخ التقرير: ${formatDateArabic(new Date())}</div>
                    </div>
                `;

                let footerContent = `
                    <div class="footer-info">
                        <div>إجمالي العدد: ${toArabicNumerals(data.length)}</div>
                        <div>نهاية التقرير</div>
                    </div>
                `;

                if (print_settings) {
                    const leftPart = print_settings.header_left_type === 'text'
                        ? `<div style="font-weight:bold;font-size:14px">${print_settings.header_left_content}</div>`
                        : (print_settings.header_left_content ? `<img src="/storage/${print_settings.header_left_content}" style="height:80px;object-fit:contain" />` : '');
                    
                    const rightPart = print_settings.header_right_type === 'text'
                        ? `<div style="font-weight:bold;font-size:14px">${print_settings.header_right_content}</div>`
                        : (print_settings.header_right_content ? `<img src="/storage/${print_settings.header_right_content}" style="height:80px;object-fit:contain" />` : '');
                    
                    headerContent = `
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;padding-bottom:10px;border-bottom:2px solid #000">
                            <div style="width:30%;text-align:right">${rightPart}</div>
                            <div style="flex:1;text-align:center">
                                <div style="font-size:16px;font-weight:bold;margin-bottom:5px">${print_settings.header_center_text || ''}</div>
                                <h2>كشف بيانات السائقين</h2>
                            </div>
                            <div style="width:30%;text-align:left">${leftPart}</div>
                        </div>
                    `;

                    let signaturesHtml = '';
                    if (print_settings.signatures) {
                        const sigs = print_settings.signatures;
                        signaturesHtml = `
                            <div style="display:flex;justify-content:space-between;margin-top:40px;flex-direction:row-reverse;width:100%;">
                                ${sigs.right?.name ? `
                                    <div style="text-align:center">
                                        <div style="font-weight:bold;font-size:16px;margin-bottom:5px">${sigs.right.name}</div>
                                        <div style="font-size:14px">${sigs.right.label}</div>
                                    </div>
                                ` : ''}
                                ${sigs.left?.name ? `
                                    <div style="text-align:center">
                                        <div style="font-weight:bold;font-size:16px;margin-bottom:5px">${sigs.left.name}</div>
                                        <div style="font-size:14px">${sigs.left.label}</div>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }

                    footerContent = `
                        <div style="margin-top:30px;display:flex;flex-direction:column;align-items:center;gap:15px;font-weight:bold">
                            ${print_settings.footer_text ? `<div style="text-align:center;font-size:14px;color:#555">${print_settings.footer_text}</div>` : ''}
                            <div style="width:100%;display:flex;justify-content:space-between;">
                                <div>إجمالي العدد: ${toArabicNumerals(data.length)}</div>
                            </div>
                            ${signaturesHtml}
                        </div>
                    `;
                }

                printWindow.document.write(`
                    <html dir="rtl">
                    <head>
                        <title>كشف السائقين</title>
                        <style>
                            @page { size: A4 landscape; margin: 10mm; }
                            @media print {
                                .no-print { display: none !important; }
                            }
                            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20px; font-size: 13px; }
                            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                            th, td { border: 1px solid #000; padding: 6px; text-align: center; }
                            h2 { text-align: center; margin-bottom: 20px; font-size: 18px; }
                            .header-info { display: flex; justify-content: space-between; margin-bottom: 10px; font-weight: bold; }
                            .footer-info { margin-top: 30px; display: flex; justify-content: space-between; font-weight: bold; }
                            .no-print-btn {
                                position: fixed;
                                top: 20px;
                                left: 20px;
                                padding: 10px 20px;
                                background: #ef4444;
                                color: white;
                                border: none;
                                border-radius: 8px;
                                cursor: pointer;
                                font-weight: bold;
                                z-index: 9999;
                            }
                        </style>
                    </head>
                    <body>
                        <button class="no-print no-print-btn" onclick="window.close()">إغلاق النافذة</button>
                        ${headerContent}
                        ${!print_settings ? '<h2>كشف بيانات السائقين</h2>' : ''}
                        <table>
                            <thead><tr>${headerRow}</tr></thead>
                            <tbody>${bodyRows}</tbody>
                        </table>
                        ${footerContent}
                    </body>
                    </html>
                `);
                printWindow.document.close();
                toast.success('تم تجهيز التقرير', { id: toastId });
            } else {
                throw new Error('Could not open print window');
            }
        } catch (error) {
            console.error('Print error:', error);
            toast.error('حدث خطأ أثناء تحميل البيانات للطباعة', { id: toastId });
        }
    };


    const handleDelete = async () => {
        if (selectedPersonnelId) {
            try {
                const response = await fetch(route('personnel.remove-driver', selectedPersonnelId), {
                    method: 'PUT',
                    headers: {
                        'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                });
                if (response.ok) {
                    toast.success('تم إزالة الفرد من قائمة السائقين بنجاح');
                    setDeleteDialogOpen(false);
                    tableRef.current?.getApi?.()?.ajax.reload(null, false);
                    fetchStats();
                } else {
                    toast.error('حدث خطأ أثناء الإزالة');
                }
            } catch {
                toast.error('حدث خطأ أثناء الإزالة');
            }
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
                    title="قوة السائقين"
                    description="عرض جميع السائقين في النظام"
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="text-right flex-1">
                            <h1 className="text-3xl text-white">قوة السائقين</h1>
                            <p className="text-lg text-blue-100 dark:text-blue-200">
                                إجمالي {toArabicNumerals(personnelCount)} سائق
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Car className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-0 shadow-lg bg-white dark:bg-slate-800">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                        <CardTitle className="flex items-center justify-between flex-row-reverse gap-3 text-slate-800 dark:text-slate-100">
                            <div className="flex items-center gap-2">
                                {can('add-personnel') && (
                                    <Button
                                        onClick={() => setAddDriverOpen(true)}
                                        size="sm"
                                        className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-lg shadow-green-500/30 flex-row-reverse gap-2 px-4 h-9"
                                    >
                                        <UserPlus className="w-4 h-4" />
                                        إضافة سائق
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 px-4 h-9 border-slate-200 hover:bg-slate-50 text-slate-600"
                                    onClick={() => router.visit(route('dashboard'))}
                                >
                                    العودة للرئيسية
                                    <ArrowRight className="w-4 h-4 rotate-180" />
                                </Button>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-right font-mono font-semibold">القوة - {toArabicNumerals(personnelCount)} سائق</span>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 sm:space-y-5 pt-4 sm:pt-6">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                            <div className="flex gap-4 w-full">
                                <Input
                                    type="text"
                                    placeholder="ابحث بالاسم، برقم م، الدرجة، رقم الشرطة، المحافظة..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-11 sm:h-11 md:h-12 text-sm sm:text-base"
                                />
                                <Button
                                    onClick={() => setShowFilter(!showFilter)}
                                    className="bg-blue-600 hover:bg-blue-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base p-2 rounded-md"
                                >
                                    <Filter className="w-4 h-4" />
                                </Button>
                            </div>
                            {can('export-data') && (
                                <Button
                                    className="bg-green-600 hover:bg-green-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base"
                                    onClick={() => tableRef.current?.getApi?.()?.button('.buttons-excel').trigger()}
                                >
                                    <span className="hidden sm:inline">إستخراج Excel</span>
                                    <Download className="w-4 h-4" />
                                </Button>
                            )}
                            {can('export-data') && (
                                <Button
                                    className="bg-red-600 hover:bg-red-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base font-bold"
                                    onClick={handlePrint}
                                >
                                    <span className="hidden sm:inline">طباعة</span>
                                    <Printer className="w-4 h-4" />
                                </Button>
                            )}
                        </div>

                        {showFilter && (
                            <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg border border-slate-100 dark:border-slate-600 transition-all duration-300">
                                <FilterBuilder filters={filters} />
                            </div>
                        )}

                        {/* الإحصائيات الخاصة بالفلاتر */}
                        {stats && stats.stats.length > 0 && (
                            <div className="mb-6 mt-4">
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400">إحصائية السائقين المعروضين ({toArabicNumerals(stats.total)})</h3>
                                    {loadingStats && <div className="w-4 h-4 animate-spin text-blue-500 rounded-full border-2 border-slate-200 border-t-blue-500" />}
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                                    {stats.stats.map((stat, idx) => {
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
                                        const colors = colorMap[stat.color] || colorMap.slate;
                                        const isSelected = statusFilter === stat.label;
                                        return (
                                            <div
                                                key={idx}
                                                onClick={() => setStatusFilter(isSelected ? '' : stat.label)}
                                                className={`flex justify-between items-center p-3 rounded-xl border cursor-pointer ${colors} shadow-sm transition-all ${isSelected ? 'ring-2 ring-offset-2 ring-blue-500 scale-[1.05]' : 'hover:scale-[1.02]'}`}
                                            >
                                                <span className="font-bold whitespace-nowrap">{stat.label}</span>
                                                <span className="text-lg font-black bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded-lg border border-black/5 dark:border-white/5 shadow-inner">
                                                    {toArabicNumerals(stat.count)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <CustomDataTable
                                ref={tableRef}
                                columns={[
                                    {
                                        title: 'م', // تغيير العنوان للتأكد من أن الكود الجديد هو الذي يعمل
                                        data: 'DT_RowIndex', // استخدام المؤشر القادم من السيرفر مباشرة
                                        name: 'serial_index',
                                        className: 'text-center font-bold w-12 bg-blue-50/50', // إضافة لون تمييزي للتأكد من التحديث
                                        render: function (data: any, type: any, row: any, meta: any) {
                                            // حساب الترقيم التسلسلي برمجياً لضمان الدقة
                                            const index = meta.row + meta.settings._iDisplayStart + 1;
                                            return toArabicNumerals(index);
                                        },
                                        orderable: false,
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
                                        title: 'الدرجة',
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
                                        title: 'بدء الرخصة',
                                        data: 'license_start_date',
                                        className: 'text-center min-w-[100px]',
                                        render: (d: any) => d ? `<span class="text-emerald-700 dark:text-emerald-400 font-bold">${formatDateArabic(d)}</span>` : '-',
                                        orderable: true,
                                        searchable: false,
                                    },
                                    {
                                        title: 'انتهاء الرخصة',
                                        data: 'license_expiry_date',
                                        className: 'text-center min-w-[100px]',
                                        render: (d: any) => d ? `<span class="text-rose-700 dark:text-rose-400 font-bold">${formatDateArabic(d)}</span>` : '-',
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
                                                    ${(data.ledger_id || row.status_target_url) ? `data-action="view-status-ledger" data-ledger-id="${data.ledger_id || ''}" data-person-id="${row.id}" data-target-url="${row.status_target_url || ''}"` : ''}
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
                                                    <button class="action-btn quick-edit-btn px-2 py-1.5 rounded-lg hover:bg-amber-50 text-amber-600 hover:text-amber-700 border border-amber-300 hover:border-amber-300 transition-all shadow-sm hover:shadow-md" title="تعديل">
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
                                        d.has_license = 1;
                                        d.rank_id = filtersRef.current.rank;
                                        d.sub_department_id = filtersRef.current.sub_department;
                                        d.department_id = filtersRef.current.department;
                                        d.governorate_id = filtersRef.current.governorate;
                                        d.search = { value: filtersRef.current.search, regex: false };
                                        if (filtersRef.current.status) d.status = filtersRef.current.status;
                                        d.has_license = '1';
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
                                onDraw={() => {
                                    // هذا هو المصدر الوحيد والصحيح للعدد المعروض
                                    const api = tableRef.current?.getApi?.();
                                    if (api) {
                                        const count = api.page.info().recordsTotal;
                                        setPersonnelCount(count);
                                    }
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>

                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <AlertDialogContent dir="rtl" className="bg-white dark:bg-slate-800 border-0 shadow-xl">
                        <AlertDialogHeader className="text-right">
                            <AlertDialogTitle className="text-xl text-slate-800 dark:text-slate-100">هل أنت متأكد؟</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                                سيتم إزالة هذا الفرد من قائمة السائقين وتصفير تواريخ رخصته. لن يتم حذف بياناته الأساسية.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-3">
                            <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-lg shadow-red-500/30"
                            >
                                إزالة من السائقين
                            </AlertDialogAction>
                            <AlertDialogCancel className="hover:bg-slate-100">إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <AddDriverDialog
                    open={addDriverOpen}
                    onClose={() => setAddDriverOpen(false)}
                    onSuccess={() => {
                        tableRef.current?.getApi?.()?.ajax.reload(null, false);
                        fetchStats();
                    }}
                />

                <EditDriverDialog
                    open={editDriverOpen}
                    personId={selectedPersonnelId}
                    onClose={() => setEditDriverOpen(false)}
                    onSuccess={() => {
                        tableRef.current?.getApi?.()?.ajax.reload(null, false);
                        fetchStats();
                    }}
                />
            </div>
        </DashboardLayout>
    );
}

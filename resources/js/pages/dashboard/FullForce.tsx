import { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Users, UserPlus, Filter, Download, ShieldAlert, ArrowRight, Loader2, X, FilterX, Search, Printer } from 'lucide-react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Rank } from '@/types';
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
import { MissionsManagement } from './missions/components/MissionsManagement';
import { SecondmentsManagement } from './persons/components/SecondmentsManagement';
import { AbsencesManagement } from './persons/components/AbsencesManagement';
import { RestsManagement } from './persons/components/RestsManagement';
import { VacationsManagement } from './vacations/components/VacationsManagement';
import { TeamPersonnelManagement } from './persons/components/TeamPersonnelManagement';
import { generateTableColumns } from '@/utils/ledgerFieldRenderers';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';

interface Props {
    ranks: Rank[];
    departments: any[];
    subdepartments: any[];
    governates: any[];
    personnel_count: number;
    print_settings?: Partial<import('@/types').Department>;
}

export default function FullForce({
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
    const [stats, setStats] = useState<{ total: number; stats: any[] } | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);
    const exportByRankRef = useRef(false);

    // Filter states
    const [rankFilter, setRankFilter] = useState<string>('');
    const [subDepartmentFilter, setSubDepartmentFilter] = useState<string>('');
    const [DepartmentFilter, setDepartmentFilter] = useState<string>('');
    const [governorateFilter, setGovernorateFilter] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const [activeLedgerId, setActiveLedgerId] = useState<string | null>(null);
    const [activeLedgerLabel, setActiveLedgerLabel] = useState<string | null>(null);
    const [ledgerDefinition, setLedgerDefinition] = useState<any>(null);
    const [loadingLedger, setLoadingLedger] = useState(false);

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
    }, [search, rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter, statusFilter]);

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
                    // صفحة الراحات
                    else if (ledgerId === 'rest' || ledgerId === 'rests') {
                        router.visit(route('rests.index') + '?tab=current' + searchParam);
                    }
                    // صفحة الغياب
                    else if (ledgerId === 'absence') {
                        router.visit(route('absences.index') + searchParamQuestion);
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
                        window.history.back();
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown, { capture: true });
        return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
    }, [statusFilter]);

    const handlePrint = () => {
        const api = tableRef.current?.getApi?.();
        if (!api) return;

        toast.promise(
            (async () => {
                const params = new URLSearchParams();
                if (rankFilter) params.append('rank_id', rankFilter);
                if (subDepartmentFilter) params.append('sub_department_id', subDepartmentFilter);
                if (DepartmentFilter) params.append('department_id', DepartmentFilter);
                if (governorateFilter) params.append('governorate_id', governorateFilter);
                if (search) params.append('search[value]', search);
                if (statusFilter) params.append('status', statusFilter);
                params.append('length', '-1');
                params.append('order_by_rank', 'true');

                const response = await fetch(`/personnel/all?${params.toString()}`, {
                    headers: { 'Accept': 'application/json' }
                });
                
                if (!response.ok) throw new Error('فشل جلب البيانات');
                
                const result = await response.json();
                const data = result.data || [];

                const printWindow = window.open('', '_blank');
                if (!printWindow) throw new Error('يرجى السماح بالنوافذ المنبثقة للطباعة');

                const todayDateFormatted = toArabicNumerals(formatDateArabic(new Date()));
                
                // --- 1. Header Construction ---
                let headerHtml = `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; direction: rtl;">
                        <div style="text-align: right; width: 33%;">
                            <h3 style="margin: 0; font-size: 11pt; font-weight: 500;">وزارة الداخلية</h3>
                            <h3 style="margin: 2px 0; font-size: 11pt; font-weight: 500;">قطاع التدريب</h3>
                            <h4 style="margin: 0; font-size: 10pt; font-weight: 500;">قسم الأفراد</h4>
                        </div>
                        <div style="text-align: center; flex: 1;">
                            <h1 style="font-size: 22pt; font-weight: bold; margin: 0; text-decoration: underline;">كشف تمام القوة الكاملة</h1>
                            <div style="font-size: 10pt; margin-top: 8px;">بتاريخ: ${todayDateFormatted}</div>
                        </div>
                        <div style="width: 33%; text-align: left; font-size: 10pt;">
                            <p style="margin: 0; font-weight: bold;">يومية الأفراد</p>
                            <p style="margin: 5px 0;">تاريخ الطباعة: ${todayDateFormatted}</p>
                        </div>
                    </div>
                `;

                if (print_settings) {
                    const leftPart = print_settings.header_left_type === 'text'
                        ? `<div style="font-weight:500;font-size:11pt">${print_settings.header_left_content || ''}</div>`
                        : (print_settings.header_left_content ? `<img src="/storage/${print_settings.header_left_content}" style="height:80px;object-fit:contain" />` : '');
                    
                    const rightPart = print_settings.header_right_type === 'text'
                        ? `<div style="font-weight:500;font-size:11pt">${print_settings.header_right_content || ''}</div>`
                        : (print_settings.header_right_content ? `<img src="/storage/${print_settings.header_right_content}" style="height:80px;object-fit:contain" />` : '');
                    
                    headerHtml = `
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;padding-bottom:10px;border-bottom:2px solid #000; direction: rtl;">
                            <div style="width:30%;text-align:right">${rightPart}</div>
                            <div style="flex:1;text-align:center">
                                <div style="font-size:14pt;font-weight:500;margin-bottom:10px">${print_settings.header_center_text || ''}</div>
                                <h2 style="font-size: 24pt; font-weight: bold; margin: 0; text-decoration: underline;">بيان القوة الكاملة</h2>
                                <p style="font-size: 10pt; margin-top: 8px;">بتاريخ: ${todayDateFormatted}</p>
                            </div>
                            <div style="width:30%;text-align:left">${leftPart}</div>
                        </div>
                    `;
                }

                // --- 2. Table Construction ---
                const tableRows = data.map((row: any, index: number) => {
                    const statusLabel = row.status?.label || '-';
                    const statusUntil = row.status?.until ? ` (حتى ${toArabicNumerals(formatDateArabic(new Date(row.status.until)))})` : '';
                    
                    return `
                        <tr>
                            <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:bold; font-size:12px">${toArabicNumerals(index + 1)}</td>
                            <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:bold; font-size:13px">${row.rank || '-'}</td>
                            <td style="border:1px solid #000; padding:6px; text-align:right; font-weight:bold; font-size:14px; padding-right:8px; white-space:nowrap">${row.name}</td>
                            <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(row.police_number || '-')}</td>
                            <td style="border:1px solid #000; padding:6px; text-align:center; font-size:12px">${row.sub_department || '-'}</td>
                            <td style="border:1px solid #000; padding:6px; text-align:center; font-size:12px">${row.governorate || '-'}</td>
                            <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:bold; font-size:12px">${statusLabel}${statusUntil}</td>
                        </tr>
                    `;
                }).join('');

                // --- 3. Footer Construction ---
                let signaturesHtml = `
                    <div style="display:flex;justify-content:space-between;flex-direction:row-reverse;width:100%;margin-top:40px;padding: 0 40px; direction: rtl;">
                        <div style="text-align:center">
                            <div style="font-weight:900;font-size:14pt;margin-bottom:60px">مدير الإدارة</div>
                            <div style="font-size:12pt;font-weight:bold">اللواء / ..............................</div>
                        </div>
                        <div style="text-align:center">
                            <div style="font-weight:900;font-size:14pt;margin-bottom:60px">رئيس القسم</div>
                            <div style="font-size:12pt;font-weight:bold">العميد / ..............................</div>
                        </div>
                    </div>
                `;

                if (print_settings && print_settings.signatures) {
                    const sigs = print_settings.signatures;
                    signaturesHtml = `
                        <div style="display:flex;justify-content:space-between;flex-direction:row-reverse;width:100%;margin-top:40px;padding: 0 40px; direction: rtl;">
                            ${sigs.right?.name ? `
                                <div style="text-align:center">
                                    <div style="font-weight:900;font-size:15pt;margin-bottom:60px">${sigs.right.name}</div>
                                    <div style="font-size:12pt;font-weight:bold">${sigs.right.label}</div>
                                </div>
                            ` : ''}
                            ${sigs.left?.name ? `
                                <div style="text-align:center">
                                    <div style="font-weight:900;font-size:15pt;margin-bottom:60px">${sigs.left.name}</div>
                                    <div style="font-size:12pt;font-weight:bold">${sigs.left.label}</div>
                                </div>
                            ` : ''}
                        </div>
                    `;
                }

                const footerHtml = `
                    <div style="margin-top:30px;font-weight:bold; direction: rtl;">
                        ${print_settings?.footer_text ? `<div style="text-align:center;font-size:12pt;margin-bottom:20px;color:#333">${print_settings.footer_text}</div>` : ''}
                        ${signaturesHtml}
                    </div>
                `;

                // --- 4. Final Document ---
                printWindow.document.write(`
                    <html dir="rtl">
                    <head>
                        <title>تقرير القوة الكاملة</title>
                        <style>
                            @page { size: landscape; margin: 8mm; }
                            @media print {
                                .no-print { display: none !important; }
                                body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                                table { border: 2px solid #000 !important; }
                                th { background: #f1f5f9 !important; -webkit-print-color-adjust: exact; }
                            }
                            body { font-family: 'Arial', 'Cairo', sans-serif; padding: 15px; background: white; color: black; }
                            table { width: 100%; border-collapse: collapse; border: 2px solid #000; table-layout: fixed; }
                            th { border: 1px solid #000; background: #f1f5f9; padding: 8px 4px; font-weight: bold; font-size: 12pt; text-align: center; }
                            td { border: 1px solid #000; padding: 5px 4px; vertical-align: middle; word-wrap: break-word; overflow-wrap: break-word; }
                            p { margin: 0; }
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
                        ${headerHtml}
                        <table>
                            <thead>
                                <tr>
                                    <th style="width:30px">م</th>
                                    <th style="width:80px">الدرجة</th>
                                    <th style="width:250px">الاسم</th>
                                    <th style="width:100px">رقم الشرطة</th>
                                    <th style="width:150px">الجهة</th>
                                    <th style="width:110px">المحافظة</th>
                                    <th style="width:140px">الحالة</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${tableRows}
                            </tbody>
                        </table>
                        ${footerHtml}
                    </body>
                    </html>
                `);
                printWindow.document.close();
                printWindow.focus();
                setTimeout(() => { printWindow.print(); }, 700);
            })(),
            {
                loading: 'جاري إنشاء تقرير القوة الكاملة...',
                success: 'تم تجهيز التقرير بنجاح',
                error: 'فشل في إنشاء التقرير'
            }
        );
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
                    title="القوة الكاملة"
                    description="عرض جميع الأفراد في النظام"
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="text-right flex-1 space-y-2">
                            <h1 className="text-3xl font-bold text-white drop-shadow-sm">القوة الكاملة</h1>
                            <p className="text-base text-blue-100/90 dark:text-blue-200/90">
                                إجمالي {toArabicNumerals(initialCount)} فرد في النظام
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg shadow-black/5">
                            <Users className="w-10 h-10 text-white drop-shadow-sm" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl overflow-hidden">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50/80 via-white to-blue-50/30 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 py-4">
                        <CardTitle className="flex items-center justify-between flex-row-reverse gap-3">
                            <div className="flex items-center gap-2">
                                {can('add-personnel') && (
                                    <Button
                                        onClick={() => router.visit(route('persons.add'))}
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
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-xl shadow-md shadow-blue-500/20">
                                    <Users className="w-4 h-4" />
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
                        {stats && stats.stats.length > 0 && (() => {
                            const vacationStats = stats.stats.filter(s => s.ledger_id === 'vacations' || s.label.includes('أجازة'));
                            const regularStats = stats.stats.filter(s => s.ledger_id !== 'vacations' && !s.label.includes('أجازة'));
                            const totalVacations = vacationStats.reduce((acc, s) => acc + s.count, 0);

                            const colorMap: Record<string, { bg: string; shadow: string }> = {
                                red: { bg: 'bg-gradient-to-br from-red-500 to-red-600 text-white border-red-600/50 dark:from-red-700 dark:to-red-800 dark:border-red-700/50', shadow: 'shadow-red-500/20' },
                                amber: { bg: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-600/50 dark:from-amber-700 dark:to-amber-800 dark:border-amber-700/50', shadow: 'shadow-amber-500/20' },
                                orange: { bg: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-600/50 dark:from-orange-700 dark:to-orange-800 dark:border-orange-700/50', shadow: 'shadow-orange-500/20' },
                                blue: { bg: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-600/50 dark:from-blue-700 dark:to-blue-800 dark:border-blue-700/50', shadow: 'shadow-blue-500/20' },
                                emerald: { bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-600/50 dark:from-emerald-700 dark:to-emerald-800 dark:border-emerald-700/50', shadow: 'shadow-emerald-500/20' },
                                teal: { bg: 'bg-gradient-to-br from-teal-500 to-teal-600 text-white border-teal-600/50 dark:from-teal-700 dark:to-teal-800 dark:border-teal-700/50', shadow: 'shadow-teal-500/20' },
                                cyan: { bg: 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white border-cyan-600/50 dark:from-cyan-700 dark:to-cyan-800 dark:border-cyan-700/50', shadow: 'shadow-cyan-500/20' },
                                indigo: { bg: 'bg-gradient-to-br from-blue-600 to-blue-700 text-white border-blue-700/50 dark:from-blue-800 dark:to-blue-900 dark:border-blue-800/50', shadow: 'shadow-blue-600/20' },
                                violet: { bg: 'bg-gradient-to-br from-teal-500 to-teal-600 text-white border-teal-600/50 dark:from-teal-700 dark:to-teal-800 dark:border-teal-700/50', shadow: 'shadow-teal-500/20' },
                                fuchsia: { bg: 'bg-gradient-to-br from-cyan-600 to-cyan-700 text-white border-cyan-700/50 dark:from-cyan-800 dark:to-cyan-900 dark:border-cyan-800/50', shadow: 'shadow-cyan-600/20' },
                                purple: { bg: 'bg-gradient-to-br from-slate-600 to-slate-700 text-white border-slate-700/50 dark:from-slate-800 dark:to-slate-900 dark:border-slate-800/50', shadow: 'shadow-slate-600/20' },
                                rose: { bg: 'bg-gradient-to-br from-rose-500 to-rose-600 text-white border-rose-600/50 dark:from-rose-700 dark:to-rose-800 dark:border-rose-700/50', shadow: 'shadow-rose-500/20' },
                                slate: { bg: 'bg-gradient-to-br from-slate-500 to-slate-600 text-white border-slate-600/50 dark:from-slate-700 dark:to-slate-800 dark:border-slate-700/50', shadow: 'shadow-slate-500/20' },
                            };

                            return (
                                <div className="space-y-4 font-sans">
                                    <div className="flex items-center justify-between mb-3 px-1">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1 h-5 rounded-full bg-gradient-to-b from-blue-500 to-blue-600" />
                                            <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300">
                                                إحصائية الأفراد المعروضين
                                            </h3>
                                            <span className="inline-flex items-center justify-center px-3 py-1 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-lg font-bold tabular-nums border border-blue-200 dark:border-blue-700 shadow-sm">
                                                {toArabicNumerals(stats.total)}
                                            </span>
                                        </div>
                                        {loadingStats && (
                                            <div className="flex items-center gap-1.5 text-blue-500">
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                <span className="text-[10px] font-medium">جاري التحديث</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
                                        {regularStats.map((stat, idx) => {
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
                                                    className={`relative flex justify-between items-center p-3 rounded-xl border cursor-pointer ${colors.bg} shadow-md ${colors.shadow} transition-all duration-200 ${isSelected ? 'ring-2 ring-offset-2 ring-blue-400 dark:ring-blue-500 scale-[1.04] shadow-lg' : 'hover:scale-[1.03] hover:shadow-lg'} active:scale-[0.98]`}
                                                >
                                                    {isSelected && (
                                                        <div className="absolute top-1 left-1">
                                                            <span className="flex h-2.5 w-2.5">
                                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                                                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white shadow-sm" />
                                                            </span>
                                                        </div>
                                                    )}
                                                    <span className="font-bold text-lg whitespace-nowrap">{stat.label}</span>
                                                    <span className="text-3xl font-bold bg-white/30 backdrop-blur-md px-3.5 py-1 rounded-xl border border-white/30 shadow-inner min-w-[3rem] text-center tabular-nums leading-tight">
                                                        {toArabicNumerals(stat.count)}
                                                    </span>
                                                </div>
                                            );
                                        })}

                                        {/* Vacations Card (Simplified) */}
                                        {vacationStats.length > 0 && (() => {
                                            const colors = colorMap.orange;
                                            const isSelected = activeLedgerId === 'vacations' || statusFilter === 'أجازة';
                                            return (
                                                <div
                                                    onClick={() => {
                                                        handleLedgerSwitch('vacations', 'أجازة');
                                                        setStatusFilter('');
                                                    }}
                                                    className={`relative flex justify-between items-center p-3 rounded-xl border cursor-pointer ${colors.bg} shadow-md ${colors.shadow} transition-all duration-200 ${isSelected ? 'ring-2 ring-offset-2 ring-blue-400 dark:ring-blue-500 scale-[1.04] shadow-lg' : 'hover:scale-[1.03] hover:shadow-lg'} active:scale-[0.98]`}
                                                >
                                                    {isSelected && (
                                                        <div className="absolute top-1 left-1">
                                                            <span className="flex h-2.5 w-2.5">
                                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                                                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white shadow-sm" />
                                                            </span>
                                                        </div>
                                                    )}
                                                    <span className="font-bold text-lg whitespace-nowrap">الأجازات</span>
                                                    <span className="text-3xl font-bold bg-white/30 backdrop-blur-md px-3.5 py-1 rounded-xl border border-white/30 shadow-inner min-w-[3rem] text-center tabular-nums leading-tight">
                                                        {toArabicNumerals(totalVacations)}
                                                    </span>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            );
                        })()}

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
                                        className="bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-700 hover:to-indigo-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-blue-500/20 hover:shadow-md hover:shadow-blue-500/30 transition-all duration-200"
                                        onClick={handlePrint}
                                    >
                                        <Printer className="w-3.5 h-3.5" />
                                        معاينة وطباعة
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
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            departmentId={DepartmentFilter}
                                            subDepartmentId={subDepartmentFilter}
                                            globalSearch={search}
                                            showTabs={true}
                                        />
                                    )}

                                    {activeLedgerId === 'secondments' && (
                                        <SecondmentsManagement 
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            departmentId={DepartmentFilter}
                                            subDepartmentId={subDepartmentFilter}
                                            search={search}
                                        />
                                    )}

                                    {activeLedgerId === 'absences' && (
                                        <AbsencesManagement 
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            departmentId={DepartmentFilter}
                                            subDepartmentId={subDepartmentFilter}
                                            search={search}
                                        />
                                    )}

                                    {activeLedgerId === 'rests' && (
                                        <RestsManagement 
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            departmentId={DepartmentFilter}
                                            subDepartmentId={subDepartmentFilter}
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
                                                    key={`${activeLedgerId}-${rankFilter}-${governorateFilter}-${search}`}
                                                    columns={generateTableColumns(ledgerDefinition)}
                                                    ajax={{
                                                        url: `/api/ledgers/${activeLedgerId}/entries`,
                                                        data: (d: any) => {
                                                            if (DepartmentFilter) d.department_id = DepartmentFilter;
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
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            departmentId={DepartmentFilter}
                                            subDepartmentId={subDepartmentFilter}
                                            globalSearch={search}
                                        />
                                    )}

                                    {activeLedgerId === 'teams' && (
                                        <TeamPersonnelManagement 
                                            rankId={rankFilter}
                                            governorateId={governorateFilter}
                                            departmentId={DepartmentFilter}
                                            subDepartmentId={subDepartmentFilter}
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
                                        data: 'excel_m',
                                        className: 'text-center font-bold w-12',
                                        render: (d: any) => toArabicNumerals(d),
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
                                        searchable: true,
                                    },
                                    {
                                        title: 'الدرجات',
                                        data: 'rank',
                                        className: 'min-w-[90px]',
                                        render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d}</span>`,
                                        orderable: true,
                                        searchable: true,
                                    },
                                    {
                                        title: 'رقم الشرطة',
                                        data: 'police_number',
                                        className: 'min-w-[80px] font-semibold',
                                        render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(d)}</span>`,
                                        orderable: true,
                                        searchable: true,
                                    },
                                    {
                                        title: 'الجهة',
                                        data: 'sub_department',
                                        className: 'min-w-[120px]',
                                        render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${d || '-'}</span>`,
                                        orderable: true,
                                        searchable: true,
                                    },
                                    {
                                        title: 'المحافظة',
                                        data: 'governorate',
                                        className: 'min-w-[90px]',
                                        render: (d: any) => `<span class="text-slate-600 dark:text-white font-bold">${d || '-'}</span>`,
                                        orderable: true,
                                        searchable: true,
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
                                        d.rank_id = filtersRef.current.rank;
                                        d.sub_department_id = filtersRef.current.sub_department;
                                        d.department_id = filtersRef.current.department;
                                        d.governorate_id = filtersRef.current.governorate;
                                        d.search = { value: search, regex: false };
                                        if (filtersRef.current.status) d.status = filtersRef.current.status;
                                        if (exportByRankRef.current) {
                                            d.order_by_rank = true;
                                            d.order = [];
                                            d.length = -1;
                                        }
                                        return d;
                                    },
                                } as any}
                                options={{
                                    processing: true,
                                    serverSide: true,
                                    scrollX: true,
                                    searching: true,
                                    ordering: true,
                                    layout: {
                                        topStart: 'buttons',
                                    },
                                    buttons: [
                                        'copy',
                                        'csv',
                                        'excel',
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

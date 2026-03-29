import { useState, useEffect, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ReactSelect, type SelectOption } from '@/components/ui/react-select-wrapper';
import {
    ClipboardList, Download, Printer, FileSpreadsheet, Building2, CalendarDays
} from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import * as XLSX from 'xlsx';

interface SubDepartment {
    id: number;
    name: string;
}

interface Props {
    defaultDepartment: { id: number; name: string } | null;
    subDepartments: SubDepartment[];
}

interface PersonnelDay {
    id: number;
    name: string;
    rank: string;
    police_number: string;
    days: Record<string, string>;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    'حاضر': { bg: 'linear-gradient(to bottom right, #10b981, #059669)', text: '#ffffff', border: '#047857' }, // emerald
    'غ':    { bg: 'linear-gradient(to bottom right, #f59e0b, #d97706)', text: '#ffffff', border: '#b45309' }, // amber
    'ج':    { bg: 'linear-gradient(to bottom right, #f97316, #ea580c)', text: '#ffffff', border: '#c2410c' }, // orange
    'ر':    { bg: 'linear-gradient(to bottom right, #6366f1, #4f46e5)', text: '#ffffff', border: '#4338ca' }, // indigo
    'م':    { bg: 'linear-gradient(to bottom right, #14b8a6, #0d9488)', text: '#ffffff', border: '#0f766e' }, // teal
    'ندب':  { bg: 'linear-gradient(to bottom right, #3b82f6, #2563eb)', text: '#ffffff', border: '#1d4ed8' }, // blue
    'فرق':  { bg: 'linear-gradient(to bottom right, #8b5cf6, #7c3aed)', text: '#ffffff', border: '#6d28d9' }, // violet
    'إيقاف': { bg: 'linear-gradient(to bottom right, #d946ef, #c026d3)', text: '#ffffff', border: '#a21caf' }, // fuchsia
    'مستشفى': { bg: 'linear-gradient(to bottom right, #ef4444, #dc2626)', text: '#ffffff', border: '#b91c1c' }, // red
    'منقطع': { bg: 'linear-gradient(to bottom right, #7f1d1d, #450a0a)', text: '#ffffff', border: '#450a0a' }, // dark red
};

const STATUS_PRINT_SYMBOLS: Record<string, string> = {
    'حاضر': '✓',
    'غ': 'غ',
    'ج': 'ج',
    'ر': 'ر',
    'م': 'م',
    'ندب': 'ندب',
    'فرق': 'فرق',
    'إيقاف': 'إيقاف',
    'مستشفى': 'مست',
    'منقطع': 'منق',
};

const STATUS_LABELS: Record<string, string> = {
    'حاضر': 'حاضر',
    'غ': 'غياب',
    'ج': 'أجازة',
    'ر': 'راحة',
    'م': 'مأمورية',
    'ندب': 'إنتداب',
    'فرق': 'فرقة',
    'إيقاف': 'موقوف',
    'مستشفى': 'مستشفى',
    'منقطع': 'منقطع',
};

const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

export default function Ledger43({ defaultDepartment, subDepartments }: Props) {
    const [personnel, setPersonnel] = useState<PersonnelDay[]>([]);
    const [loading, setLoading] = useState(false);
    const [daysInMonth, setDaysInMonth] = useState(30);
    const [selectedSubDept, setSelectedSubDept] = useState('');
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    });

    const subDeptOptions = useMemo<SelectOption[]>(() => {
        return subDepartments.map(sd => ({ value: String(sd.id), label: sd.name }));
    }, [subDepartments]);

    const monthOptions = useMemo<SelectOption[]>(() => {
        const opts: SelectOption[] = [];
        const now = new Date();
        for (let i = 0; i < 12; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = `${ARABIC_MONTHS[d.getMonth()]} ${toArabicNumerals(d.getFullYear())}`;
            opts.push({ value: val, label });
        }
        return opts;
    }, []);

    const selectedSubDeptName = useMemo(() => {
        return subDepartments.find(sd => String(sd.id) === selectedSubDept)?.name || 'كل الجهات';
    }, [subDepartments, selectedSubDept]);

    const selectedMonthLabel = useMemo(() => {
        const opt = monthOptions.find(o => o.value === selectedMonth);
        return opt?.label || selectedMonth;
    }, [monthOptions, selectedMonth]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ month: selectedMonth });
            if (selectedSubDept) params.set('sub_department_id', selectedSubDept);

            const response = await fetch(route('reports.ledger43.data') + '?' + params.toString(), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const data = await response.json();
            setPersonnel(data.personnel || []);
            setDaysInMonth(data.days_in_month || 30);
        } catch (err) {
            console.error('Error fetching ledger 43 data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedSubDept) {
            fetchData();
        }
    }, [selectedSubDept, selectedMonth]);

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const dayHeaders = Array.from({ length: daysInMonth }, (_, i) =>
            `<th style="border:1px solid #000; padding:2px; text-align:center; font-weight:bold; font-size:11px; min-width:30px; writing-mode: horizontal-tb;">${toArabicNumerals(i + 1)}</th>`
        ).join('');

        const totalHeaders = Object.keys(STATUS_COLORS).map(status => 
            `<th style="border:1px solid #000; padding:2px; text-align:center; font-weight:bold; font-size:10px; min-width:30px; background:${STATUS_COLORS[status].bg}; color:${STATUS_COLORS[status].text}" title="${STATUS_LABELS[status] || status}">${STATUS_PRINT_SYMBOLS[status]}</th>`
        ).join('');

        const tableRows = personnel.map((p, idx) => {
            const activeDaysStatuses = Array.from({ length: daysInMonth }, (_, i) => {
                const s = p.days[String(i + 1)];
                return s !== undefined ? s : 'حاضر';
            });
            const counts = activeDaysStatuses.reduce((acc, status) => {
                if (status) {
                    acc[status] = (acc[status] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

            const dayCells = activeDaysStatuses.map(status => {
                if (!status) {
                    return `<td style="border:1px solid #000; padding:1px; text-align:center; font-size:10px; font-weight:bold; background:#ffffff; color:#cbd5e1;">-</td>`;
                }
                const symbol = STATUS_PRINT_SYMBOLS[status] || status;
                const colors = STATUS_COLORS[status] || STATUS_COLORS['حاضر'];
                return `<td style="border:1px solid #000; padding:1px; text-align:center; font-size:10px; font-weight:bold; background:${colors.bg}; color:${colors.text};">${symbol}</td>`;
            }).join('');

            const totalCells = Object.entries(STATUS_COLORS).map(([status, colors]) => {
                const count = counts[status] || 0;
                return `<td style="border:1px solid #000; padding:1px; text-align:center; font-size:11px; font-weight:bold; background:${count > 0 ? colors.bg : '#fff'}; color:${count > 0 ? colors.text : '#ccc'};">${count > 0 ? toArabicNumerals(count) : '-'}</td>`;
            }).join('');

            return `
                <tr>
                    <td style="border:1px solid #000; padding:3px; text-align:center; font-weight:bold; font-size:12px">${toArabicNumerals(idx + 1)}</td>
                    <td style="border:1px solid #000; padding:3px; text-align:right; font-weight:bold; font-size:12px; white-space:nowrap; padding-right:6px">${p.name}</td>
                    ${dayCells}
                    ${totalCells}
                </tr>
            `;
        }).join('');

        printWindow.document.write(`
            <html dir="rtl">
            <head>
                <title>دفتر ٤٣ - ${selectedMonthLabel}</title>
                <style>
                    @media print { .no-print { display: none !important; } @page { size: landscape; margin: 5mm; } }
                    body { font-family: 'Arial', sans-serif; padding: 10px; }
                    table { width: 100%; border-collapse: collapse; border: 2px solid #000; }
                    th { border: 1px solid #000; background: #f1f5f9; padding: 4px; font-weight: bold; }
                    h2 { text-align: center; margin-bottom: 8px; font-size: 18px; }
                    .legend { display: flex; gap: 12px; justify-content: center; margin: 8px 0; flex-wrap: wrap; font-size: 11px; }
                    .legend-item { display: flex; align-items: center; gap: 4px; border-radius: 9999px; padding: 3px 10px; border: 1px solid;}
                    .no-print-btn { position: fixed; top: 10px; left: 10px; padding: 8px 16px; background: #ef4444; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; z-index: 9999; }
                </style>
            </head>
            <body>
                <button class="no-print no-print-btn" onclick="window.close()">إغلاق</button>
                <h2>دفتر ٤٣ — ${selectedSubDeptName} — ${selectedMonthLabel}</h2>
                <div class="legend no-print">
                    ${Object.entries(STATUS_PRINT_SYMBOLS).map(([k, v]) => `
                        <span class="legend-item" style="background:${STATUS_COLORS[k]?.bg || '#f0fdf4'}; border-color:${STATUS_COLORS[k]?.border || '#bbb'}; color:${STATUS_COLORS[k]?.text || '#000'}">
                            <span style="font-weight:bold">${v}</span>
                            <span style="opacity: 0.6; margin: 0 4px">=</span>
                            <span style="font-weight:bold">${STATUS_LABELS[k] || k}</span>
                        </span>
                    `).join('')}
                </div>
                <table>
                    <thead>
                        <tr>
                            <th rowspan="2" style="width:30px; font-size:11px">م</th>
                            <th rowspan="2" style="min-width:150px; font-size:11px">الاسم</th>
                            <th colspan="${daysInMonth}" style="font-size:12px">أيام الشهر</th>
                            <th colspan="${Object.keys(STATUS_COLORS).length}" style="font-size:12px">تجميع الحالة</th>
                        </tr>
                        <tr>
                            ${dayHeaders}
                            ${totalHeaders}
                        </tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); }, 500);
    };

    const handleExportExcel = () => {
        const dataForExcel = personnel.map((p, idx) => {
            const row: any = {
                'م': toArabicNumerals(idx + 1),
                'الاسم': p.name,
                'الدرجة': p.rank || '-',
            };
            
            const activeDaysStatuses = Array.from({ length: daysInMonth }, (_, i) => {
                const s = p.days[String(i + 1)];
                return s !== undefined ? s : 'حاضر';
            });
            const counts = activeDaysStatuses.reduce((acc, status) => {
                if (status) {
                    acc[status] = (acc[status] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

            for (let d = 1; d <= daysInMonth; d++) {
                row[toArabicNumerals(d)] = activeDaysStatuses[d - 1] || 'غير مسجل';
            }
            
            Object.keys(STATUS_COLORS).forEach(status => {
                row[`إجمالي (${STATUS_LABELS[status] || status})`] = counts[status] ? toArabicNumerals(counts[status]) : '';
            });

            return row;
        });

        const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'دفتر ٤٣');
        XLSX.writeFile(workbook, `Ledger43_${selectedMonth}.xlsx`);
    };

    // Click handler for person names
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const personAction = target.closest('[data-action="view-person"]');
            if (personAction) {
                const personId = personAction.getAttribute('data-person-id');
                if (personId) router.visit(`/personnel/view/${personId}`);
            }
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    return (
        <DashboardLayout>
            <Head title="دفتر ٤٣" />
            <div className="space-y-6 p-2 md:p-6" dir="rtl">
                <PageGradientHeader title="دفتر ٤٣" description="متابعة الحضور والغياب الشهري لجميع الأفراد حسب الجهة الفرعية.">
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-2xl text-white font-black">دفتر ٤٣ — الحضور والغياب</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                متابعة يومية لحالة كل فرد خلال الشهر المختار وتجميع لحالاته
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <ClipboardList className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden rounded-[2rem]">
                    <div className="p-4 md:p-6 space-y-4 border-b border-slate-100 bg-slate-50/50">
                        {/* Filters Row */}
                        <div className="flex flex-wrap items-end gap-4">
                            <div className="space-y-2 text-right min-w-[220px] flex-1">
                                <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                    <Building2 className="h-4 w-4 text-blue-600" />
                                    الجهة الفرعية
                                </label>
                                <ReactSelect
                                    options={subDeptOptions}
                                    value={selectedSubDept}
                                    onChange={(value: string) => setSelectedSubDept(value || '')}
                                    placeholder="اختر الجهة الفرعية..."
                                    className="text-right"
                                />
                            </div>
                            <div className="space-y-2 text-right min-w-[200px]">
                                <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                    <CalendarDays className="h-4 w-4 text-blue-600" />
                                    الشهر
                                </label>
                                <ReactSelect
                                    options={monthOptions}
                                    value={selectedMonth}
                                    onChange={(value: string) => setSelectedMonth(value || selectedMonth)}
                                    placeholder="اختر الشهر..."
                                    className="text-right"
                                />
                            </div>
                            <div className="flex items-center gap-2 pb-0.5">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold border-slate-200 text-slate-600 hover:bg-white hover:text-blue-600 hover:border-blue-200 transition-all"
                                    onClick={handleExportExcel}
                                    disabled={personnel.length === 0}
                                >
                                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> تصدير Excel
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold border-slate-200 text-slate-600 hover:bg-white hover:text-blue-600 hover:border-blue-200 transition-all"
                                    onClick={handlePrint}
                                    disabled={personnel.length === 0}
                                >
                                    <Printer className="w-4 h-4 text-blue-600" /> طباعة
                                </Button>
                            </div>
                        </div>

                        {/* Stats */}
                        {personnel.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge className="text-sm px-4 py-1.5 rounded-xl bg-blue-600 text-white border-none shadow-md shadow-blue-100">
                                    إجمالي القوة: {toArabicNumerals(personnel.length)}
                                </Badge>
                                <Badge variant="outline" className="rounded-xl border-slate-200 bg-white px-3 py-1 text-slate-700">
                                    {selectedSubDeptName}
                                </Badge>
                                <Badge variant="outline" className="rounded-xl border-slate-200 bg-white px-3 py-1 text-slate-700">
                                    {selectedMonthLabel}
                                </Badge>
                            </div>
                        )}

                        {/* Status Legend (Matching Screenshot Style) */}
                        {personnel.length > 0 && (
                            <div className="flex flex-wrap items-center justify-start gap-3 mt-4 text-[13px] font-bold">
                                {Object.entries(STATUS_COLORS).map(([status, colors]) => (
                                    <div 
                                        key={status} 
                                        className="flex items-center gap-2 px-3.5 py-1.5 rounded-full shadow-sm" 
                                        style={{ background: colors.bg, border: `1px solid ${colors.border}`, color: colors.text }}
                                    >
                                        <span>{STATUS_PRINT_SYMBOLS[status] || status}</span>
                                        <span className="opacity-60 font-semibold">=</span>
                                        <span>{STATUS_LABELS[status] || status}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <CardContent className="p-0">
                        {!selectedSubDept ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-5">
                                <Building2 className="w-16 h-16 text-slate-300" />
                                <p className="font-bold text-xl text-slate-400 text-center">اختر الجهة الفرعية لعرض البيانات</p>
                            </div>
                        ) : loading ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-5">
                                <div className="animate-spin w-14 h-14 border-4 border-blue-600/20 border-t-blue-600 rounded-full"></div>
                                <p className="font-bold text-xl text-slate-600 animate-pulse text-center">جاري تحميل البيانات...</p>
                            </div>
                        ) : personnel.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-5">
                                <ClipboardList className="w-16 h-16 text-slate-300" />
                                <p className="font-bold text-xl text-slate-400 text-center">لا يوجد أفراد في هذه الجهة</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto border-t border-slate-200 pb-20">
                                <style>{`
                                    .ledger43-table {
                                        border-collapse: separate;
                                        border-spacing: 0;
                                        width: max-content;
                                        min-width: 100%;
                                    }
                                    .ledger43-table th, .ledger43-table td {
                                        border-bottom: 1px solid #e2e8f0;
                                        border-left: 1px solid #e2e8f0;
                                        text-align: center;
                                        vertical-align: middle;
                                        background: white;
                                    }
                                    .ledger43-table th {
                                        background: #f8fafc;
                                        color: #334155;
                                        font-weight: 800;
                                        padding: 8px 4px;
                                        font-size: 0.8rem;
                                        position: relative;
                                    }
                                    /* Sticky behavior for RTL (right instead of left) */
                                    .ledger43-table .col-serial {
                                        position: sticky;
                                        right: 0;
                                        z-index: 10;
                                        min-width: 40px;
                                        max-width: 40px;
                                    }
                                    .ledger43-table .col-name {
                                        position: sticky;
                                        right: 40px;
                                        z-index: 10;
                                        min-width: 240px;
                                        max-width: 240px;
                                        border-left: 2px solid #cbd5e1 !important;
                                        overflow: hidden;
                                        word-wrap: break-word;
                                        white-space: normal;
                                    }
                                    .ledger43-table th.col-serial, .ledger43-table th.col-name {
                                        z-index: 20;
                                        background: #f1f5f9;
                                    }
                                    .ledger43-table tbody tr:hover td { background: #f8fafc; }
                                    .ledger43-table tbody tr:hover td.col-serial, 
                                    .ledger43-table tbody tr:hover td.col-name { 
                                        background: #f1f5f9; 
                                    }
                                    .ledger43-table .day-cell {
                                        padding: 2px;
                                        min-width: 38px;
                                        max-width: 42px;
                                        font-size: 0.75rem;
                                        font-weight: 800;
                                        cursor: default;
                                        transition: all 0.15s ease-out;
                                        border-bottom: 2px solid white;
                                    }
                                    .ledger43-table .day-cell:hover {
                                        transform: scale(1.2);
                                        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                                        position: relative;
                                        z-index: 50;
                                        border-radius: 4px;
                                        outline: 2px solid currentColor;
                                        outline-offset: -1px;
                                    }
                                    .ledger43-table .total-cell {
                                        min-width: 38px;
                                        max-width: 42px;
                                        font-size: 0.8rem;
                                        transition: all 0.15s ease-out;
                                    }
                                    .ledger43-table .total-cell:hover {
                                        transform: scale(1.15);
                                        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                                        position: relative;
                                        z-index: 50;
                                        border-radius: 4px;
                                        outline: 2px solid currentColor;
                                        outline-offset: -1px;
                                    }
                                `}</style>
                                <table className="ledger43-table border-t border-r border-slate-200">
                                    <thead className="sticky top-0 z-30 shadow-sm">
                                        <tr>
                                            <th className="col-serial border-b-2 border-slate-300" rowSpan={2}>م</th>
                                            <th className="col-name border-b-2 border-slate-300" rowSpan={2}>الاسم</th>
                                            <th colSpan={daysInMonth} className="border-b border-slate-200 bg-[#f1f5f9] text-center py-2" style={{ borderLeft: '2px solid #cbd5e1' }}>أيام الشهر</th>
                                            <th colSpan={Object.keys(STATUS_COLORS).length} className="border-b border-slate-200 bg-[#e2e8f0] text-center py-2">تجميع الحالة</th>
                                        </tr>
                                        <tr>
                                            {Array.from({ length: daysInMonth }, (_, i) => (
                                                <th key={`head-day-${i + 1}`} className="border-b-2 border-slate-300">{toArabicNumerals(i + 1)}</th>
                                            ))}
                                            {Object.entries(STATUS_COLORS).map(([status, colors], i) => (
                                                <th 
                                                    key={`head-total-${status}`} 
                                                    className="border-b-2 border-slate-300 text-[0.7rem] break-words leading-tight" 
                                                    style={{ background: colors.bg, color: colors.text, minWidth: '38px', borderLeft: i === 0 ? '2px solid #cbd5e1' : undefined }}
                                                    title={STATUS_LABELS[status] || status}
                                                >
                                                    {STATUS_PRINT_SYMBOLS[status]}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {personnel.map((person, idx) => {
                                            const activeDaysStatuses = Array.from({ length: daysInMonth }, (_, i) => {
                                                const s = person.days[String(i + 1)];
                                                return s !== undefined ? s : 'حاضر';
                                            });
                                            const counts = activeDaysStatuses.reduce((acc, status) => {
                                                if (status) {
                                                    acc[status] = (acc[status] || 0) + 1;
                                                }
                                                return acc;
                                            }, {} as Record<string, number>);

                                            return (
                                                <tr key={person.id}>
                                                    <td className="col-serial font-bold text-sm text-slate-600">
                                                        {toArabicNumerals(idx + 1)}
                                                    </td>
                                                    <td className="col-name text-right pr-3 whitespace-nowrap">
                                                        <div
                                                            className="font-bold text-sm text-blue-700 hover:text-blue-900 cursor-pointer transition-colors"
                                                            data-action="view-person"
                                                            data-person-id={person.id}
                                                        >
                                                            {person.name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 font-bold">{person.rank}</div>
                                                    </td>
                                                    
                                                    {activeDaysStatuses.map((status, i) => {
                                                        const colors = status ? (STATUS_COLORS[status] || STATUS_COLORS['حاضر']) : { bg: '#ffffff', text: '#94a3b8', border: '#f1f5f9' };
                                                        const symbol = status ? (STATUS_PRINT_SYMBOLS[status] || status) : '-';
                                                        return (
                                                            <td
                                                                key={`day-${i + 1}`}
                                                                className="day-cell"
                                                                style={{ 
                                                                    background: colors.bg, 
                                                                    color: colors.text, 
                                                                    borderBottomColor: colors.border,
                                                                    ...( !status ? { cursor: 'default', transform: 'none', boxShadow: 'none' } : {} )
                                                                }}
                                                                title={`${person.name} — يوم ${toArabicNumerals(i + 1)}: ${status || 'لم يتم التسجيل بعد'}`}
                                                            >
                                                                {symbol}
                                                            </td>
                                                        );
                                                    })}

                                                    {Object.entries(STATUS_COLORS).map(([status, colors], i) => {
                                                        const count = counts[status] || 0;
                                                        return (
                                                            <td
                                                                key={`total-${status}`}
                                                                className="total-cell font-bold"
                                                                style={{ 
                                                                    background: count > 0 ? colors.bg : 'white', 
                                                                    color: count > 0 ? colors.text : '#cbd5e1',
                                                                    borderLeft: i === 0 ? '2px solid #cbd5e1' : undefined
                                                                }}
                                                            >
                                                                {count > 0 ? toArabicNumerals(count) : '-'}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

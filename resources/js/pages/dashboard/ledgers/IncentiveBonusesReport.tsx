import { useState, useEffect, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
    Banknote, Download, Printer, Users, History, FileSpreadsheet, Plus
} from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import * as XLSX from 'xlsx';
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';

interface Props {
    ledger: any;
}

export default function IncentiveBonusesReport({ ledger }: Props) {
    const [personnel, setPersonnel] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
    const [groupByRank, setGroupByRank] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(route('reports.incentive.data'), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const data = await response.json();
            const rawPersonnel = data.personnel || [];

            // Calculate rank-relative serial numbers (Reset ম column per rank)
            let lastRankId: number | string | null = null;
            let rankCounter = 0;
            let globalCounter = 0;
            const personnelWithSerial = rawPersonnel.map((p: any) => {
                const isNewRank = p.rank_id !== lastRankId;
                if (isNewRank) {
                    rankCounter = 1;
                    lastRankId = p.rank_id;
                } else {
                    rankCounter++;
                }
                globalCounter++;
                return { ...p, rankSerial: rankCounter, globalSerial: globalCounter, isNewRank };
            });

            setPersonnel(personnelWithSerial);
            return personnelWithSerial;
        } catch (err) {
            console.error('Error fetching report:', err);
            return [];
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const tableColumns = useMemo(() => [
        {
            title: 'م',
            data: null,
            className: 'text-center font-bold w-12 border-l border-slate-300',
            render: (_: any, __: any, ___: any, meta: any) => `<span class="text-sm">${toArabicNumerals(meta.row + 1)}</span>`,
            orderable: false,
        },
        {
            title: 'رقم الشرطة',
            data: 'police_number',
            className: 'text-center font-bold w-32 border-l border-slate-300',
            render: (data: any) => `<span class="text-sm font-bold text-slate-600">${data ? toArabicNumerals(data) : '-'}</span>`,
        },
        {
            title: 'الدرجة',
            data: 'rank_id', // Sort by ID instead of title for correct ranking
            className: 'text-center font-black w-40 border-l border-slate-300 text-blue-900',
            render: (_val: any, _type: any, row: any) => `<span class="text-sm">${row.rank?.title || '-'}</span>`,
            orderable: true,
        },
        {
            title: 'الاسم',
            data: 'name',
            className: 'font-bold min-w-[300px] border-l border-slate-300 pr-6',
            render: (data: string, _type: any, row: any) => `
                <div class="cursor-pointer hover:text-blue-700 transition-colors py-1 text-base font-bold" data-person-id="${row.person_id_real}" data-action="view-person">
                    ${data}
                </div>`
        },
        {
            title: 'العلاوات التشجيعية',
            data: 'bonus_years',
            className: 'p-0 border-l border-slate-300',
            orderable: false, // Skip sorting for years
            render: (years: string[]) => {
                const slots = new Array(7).fill(null);
                // Fill slots (oldest right, newer left)
                const sortedYears = [...(years || [])].sort((a, b) => parseInt(a) - parseInt(b));
                const displayYears = sortedYears.slice(-7);
                displayYears.forEach((year, idx) => {
                    slots[idx] = year;
                });

                return `
                    <div class="flex items-stretch h-full w-full bg-slate-50 overflow-hidden" dir="rtl">
                        ${slots.map(year => `
                            <div class="flex-1 flex items-center justify-center border-l border-slate-200 h-9 min-w-[60px] font-bold text-sm text-slate-800 bg-white">
                                ${year ? toArabicNumerals(year) : ''}
                            </div>
                        `).join('')}
                    </div>
                `;
            }
        },
    ], [personnel, groupByRank]);

    // Click handler for table actions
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

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const tableRows = personnel.map((p, globalIndex) => {
            const slots = new Array(7).fill('');
            const sortedYears = [...(p.bonus_years || [])].sort((a, b) => parseInt(a) - parseInt(b));
            const displayYears = sortedYears.slice(-7);
            displayYears.forEach((year, idx) => { slots[idx] = toArabicNumerals(year); });

            const serial = groupByRank ? p.rankSerial : (globalIndex + 1);
            const rowStyle = (groupByRank && p.isNewRank) ? "border-top: 3px solid #000;" : "";

            return `
                <tr style="${rowStyle}">
                    <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(serial)}</td>
                    <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(p.police_number || '-')}</td>
                    <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${p.rank?.title || '-'}</td>
                    <td style="border:1px solid #000; padding:4px; text-align:right; font-weight:bold; font-size:15px; padding-right:8px; white-space:nowrap">${p.name}</td>
                    ${slots.map(s => `<td style="border:1px solid #000; padding:4px; text-align:center; font-weight:900; width:60px; font-size:14px">${s}</td>`).join('')}
                </tr>
            `;
        }).join('');

        printWindow.document.write(`
            <html dir="rtl">
            <head>
                <title>تقرير العلاوات التشجيعية</title>
                <style>
                    @media print { .no-print { display: none !important; } }
                    body { font-family: 'Arial', sans-serif; padding: 20px; }
                    table { width: 100%; border-collapse: collapse; border: 2px solid #000; }
                    th { border: 1px solid #000; background: #f8fafc; padding: 8px; font-weight: bold; font-size: 16px; }
                    h2 { text-align: center; margin-bottom: 20px; }
                    .header-main { font-size: 20px; font-weight: 900; }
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
                <h2 class="header-main">بيان كشف العلاوات التشجيعية الشامل لجميع الأفراد</h2>
                <table dir="rtl">
                    <thead>
                        <tr>
                            <th rowspan="2" style="width:30px; font-size:13px">م</th>
                            <th rowspan="2" style="width:80px; font-size:13px">رقم الشرطة</th>
                            <th rowspan="2" style="width:100px; font-size:13px">الدرجة</th>
                            <th rowspan="2">الاسم</th>
                            <th colspan="7">العلاوات التشجيعية</th>
                        </tr>
                        <tr>
                            ${new Array(7).fill('<th style="width:55px; font-size:11px">سنة</th>').join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); }, 500);
    };

    const handleExportExcel = () => {
        const dataForExcel = personnel.map((p) => {
            const row: any = {
                'م': toArabicNumerals(p.rankSerial),
                'رقم الشرطة': toArabicNumerals(p.police_number || '-'),
                'الدرجة': p.rank?.title || '-',
                'الاسم': p.name,
            };

            // Add individual year columns
            const sortedYears = [...(p.bonus_years || [])].sort((a, b) => parseInt(a) - parseInt(b));
            const displayYears = sortedYears.slice(-7);
            for (let i = 0; i < 7; i++) {
                // Formatting column name to match the visual slots (Oldest right, Newer left logic)
                // In Excel, we'll just name them Year 1 to Year 7
                row[`سنة ${toArabicNumerals(i + 1)}`] = displayYears[i] ? toArabicNumerals(displayYears[i]) : '';
            }

            return row;
        });

        const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "العلاوات التشجيعية");

        // Write file
        XLSX.writeFile(workbook, `Incentive_Bonuses_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    return (
        <DashboardLayout>
            <Head title="تقرير العلاوات التشجيعية" />
            <div className="space-y-6 p-2 md:p-6" dir="rtl">
                <PageGradientHeader 
                    title="تقرير العلاوات التشجيعية" 
                    description="عرض شامل لسنوات المنح لجميع أفراد السيستم."
                    pageInfo={{
                        title: "تقرير العلاوات التشجيعية",
                        description: "توفر هذه الصفحة حصراً مفصلاً لسنوات المنح والعلاوات التشجيعية التي حصل عليها الأفراد.",
                        sections: [
                            {
                                title: "الهدف من الصفحة",
                                content: "حصر الأفراد الحاصلين على علاوات تشجيعية وتتبع سنوات المنح لكل فرد لتجنب التكرار غير المستحق."
                            },
                            {
                                title: "كيفية جمع البيانات",
                                content: "يتم تجميع البيانات آلياً من دفتر 'العلاوات التشجيعية' وعرضها كسنوات مجمعة لكل فرد."
                            }
                        ],
                        tips: [
                            "استخدم شريط البحث للبحث السريع عن فرد معين أو رقم شرطة للتأكد من سنوات المنح الخاصة به.",
                            "يمكنك تصفية البيانات حسب جهة العمل من خلال القائمة المنسدلة للجهات الفرعية."
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-2xl text-white font-black">تقرير العلاوات التشجيعية الشامل</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                عرض ومتابعة سنوات منح العلاوة التشجيعية لجميع القوة مرتبة حسب الدرجة.
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Banknote className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden rounded-[2rem]">
                    <div className="p-4 md:p-6 space-y-4 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex flex-wrap justify-between items-center gap-4">
                            <div className="flex items-center gap-3">
                                <Badge className="text-sm px-4 py-1.5 rounded-xl bg-blue-600 text-white border-none shadow-md shadow-blue-100">
                                    إجمالي القوة: {toArabicNumerals(personnel.length)}
                                </Badge>
                                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
                                    <Switch
                                        id="group-by-rank"
                                        checked={groupByRank}
                                        onCheckedChange={setGroupByRank}
                                    />
                                    <Label htmlFor="group-by-rank" className="text-xs font-bold text-slate-600 cursor-pointer select-none whitespace-nowrap">
                                        {groupByRank ? 'ترقيم حسب الدرجة' : 'ترقيم تسلسلي'}
                                    </Label>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold border-slate-200 text-slate-600 hover:bg-white hover:text-blue-600 hover:border-blue-200 transition-all"
                                    onClick={handleExportExcel}
                                >
                                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> تصدير Excel
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold border-slate-200 text-slate-600 hover:bg-white hover:text-blue-600 hover:border-blue-200 transition-all"
                                    onClick={handlePrint}
                                >
                                    <Printer className="w-4 h-4 text-blue-600" /> طباعة
                                </Button>
                                <Button
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-md shadow-blue-200 transition-all"
                                    onClick={() => setRegisterDialogOpen(true)}
                                >
                                    <Plus className="w-4 h-4 text-white" /> تسجيل علاوة
                                </Button>
                                <Button
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-200 transition-all"
                                    onClick={() => router.visit(route('ledgers.view', { id: 'incentive-bonuses-ledger' }))}
                                >
                                    <History className="w-4 h-4 text-blue-300" /> فتح السجل
                                </Button>
                            </div>
                        </div>

                        <div className="w-full relative group">
                            <input
                                type="text"
                                placeholder="ابحث عن فرد بالاسم أو رقم الشرطة أو الدرجة..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="h-11 w-full pr-11 pl-5 rounded-xl border border-slate-200 bg-white focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/5 transition-all outline-none font-bold text-base text-slate-700 placeholder:text-slate-400 shadow-sm"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-5">
                                <div className="animate-spin w-14 h-14 border-4 border-blue-600/20 border-t-blue-600 rounded-full"></div>
                                <p className="font-bold text-xl text-slate-600 animate-pulse text-center">جاري استدعاء البيانات وتنسيق التقرير...</p>
                            </div>
                        ) : (
                            <div className="overflow-hidden border-t border-slate-200 incentive-report-table">
                                <style>{`
                                    .incentive-report-table table.dataTable {
                                        border-collapse: collapse !important;
                                        width: 100% !important;
                                        border: none !important;
                                    }
                                    /* التنسيق الأساسي للهيدر المرئي فقط */
                                    .incentive-report-table .dt-scroll-head table.dataTable thead th {
                                        background-color: #f8fafc !important;
                                        color: #334155 !important;
                                        font-weight: 800 !important;
                                        text-align: center !important;
                                        border: 1px solid #e2e8f0 !important;
                                        padding: 10px 6px !important;
                                        font-size: 0.875rem !important;
                                    }

                                    /* إخفاء الهيدر الشبح تماماً في جدول البيانات */
                                    .incentive-report-table .dt-scroll-body table.dataTable thead {
                                        visibility: hidden !important;
                                        height: 0 !important;
                                    }
                                    .incentive-report-table .dt-scroll-body table.dataTable thead th {
                                        padding: 0 !important;
                                        height: 0 !important;
                                        border: none !important;
                                    }

                                    /* إخفاء الأسهم من الهيدر الشبح */
                                    .incentive-report-table .dt-scroll-body table.dataTable thead th::before,
                                    .incentive-report-table .dt-scroll-body table.dataTable thead th::after {
                                        display: none !important;
                                    }
                                    
                                    /* تنسيق خلايا الجدول */
                                    .incentive-report-table table.dataTable tbody td {
                                        border: 1px solid #e2e8f0 !important;
                                        padding: 0 !important;
                                        vertical-align: middle !important;
                                    }
                                    .incentive-report-table table.dataTable tbody tr.new-rank-row td {
                                        border-top: 2px solid #334155 !important;
                                    }
                                    /* ضمان عدم ظهور أي صفوف إضافية في الهيدر */
                                    .incentive-report-table table.dataTable thead tr:not(:first-child) {
                                        display: none !important;
                                    }
                                    .incentive-report-table .dataTables_wrapper .dataTables_filter {
                                        padding: 15px !important;
                                        background: #f8fafc;
                                        margin-bottom: 0;
                                        border-bottom: 1px solid #e2e8f0;
                                    }
                                    .incentive-report-table .dataTables_wrapper .dataTables_filter input {
                                        border-radius: 1rem !important;
                                        padding: 8px 16px !important;
                                        border: 2px solid #e2e8f0 !important;
                                        width: 250px !important;
                                        font-weight: bold;
                                    }
                                    .incentive-report-table .dataTables_wrapper .dataTables_info {
                                        padding: 12px !important;
                                        font-weight: bold;
                                        color: #64748b;
                                    }
                                    .incentive-report-table .dataTables_wrapper .dataTables_paginate {
                                        padding: 12px !important;
                                    }
                                    .incentive-report-table .dataTables_wrapper .dataTables_length {
                                        padding: 15px !important;
                                        float: right !important;
                                        font-weight: bold;
                                        color: #64748b;
                                    }
                                    .incentive-report-table .dataTables_wrapper .dataTables_length select {
                                        border: 2px solid #e2e8f0 !important;
                                        border-radius: 0.75rem !important;
                                        padding: 4px 8px !important;
                                        margin: 0 8px !important;
                                        outline: none !important;
                                    }
                                `}</style>
                                <CustomDataTable
                                    key={String(groupByRank)}
                                    data={personnel}
                                    columns={tableColumns}
                                    search={searchTerm}
                                    options={{
                                        pageLength: 50,
                                        lengthMenu: [[25, 50, 100, 500], [25, 50, 100, 500]],
                                        ordering: true,
                                        order: [], // Disable initial default sorting
                                        lengthChange: true,
                                        dom: 'lrtip', // Show length, hide default search
                                        drawCallback: function (settings: any) {
                                            const api = this.api();
                                            const rows = api.rows({ page: 'current' }).nodes();
                                            let lastRankId: any = null;
                                            let rankSerial = 0;

                                            api.rows({ page: 'current' }).data().each((data: any, i: number) => {
                                                const currentRankId = data.rank_id;
                                                const isNewRank = groupByRank && currentRankId !== lastRankId;

                                                if (isNewRank) {
                                                    rows[i].classList.add('new-rank-row');
                                                    rankSerial = 1;
                                                    lastRankId = currentRankId;
                                                } else {
                                                    rows[i].classList.remove('new-rank-row');
                                                    rankSerial++;
                                                    if (groupByRank) lastRankId = currentRankId;
                                                }

                                                // Update the serial number cell to always be sequential relative to current view
                                                const displaySerial = groupByRank ? rankSerial : (i + 1);
                                                if (rows[i].cells[0]) {
                                                    rows[i].cells[0].innerHTML = `<span class="text-sm">${toArabicNumerals(displaySerial)}</span>`;
                                                }
                                            });
                                        }
                                    } as any}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                <LedgerRegisterDialog
                    open={registerDialogOpen}
                    ledger={ledger}
                    onClose={() => setRegisterDialogOpen(false)}
                    onRefresh={fetchData}
                    mode="create"
                />
            </div>
        </DashboardLayout>
    );
}

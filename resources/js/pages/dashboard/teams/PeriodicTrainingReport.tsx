import { useEffect, useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { ReactSelect } from '@/components/ui/react-select-wrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, ArrowRight, Download, Filter, Printer, UserX, Users } from 'lucide-react';
import { formatDateArabic, toArabicNumerals } from '@/lib/utils';

interface Props {
    ledgers: { id: string; label: string; name: string }[];
    departments: any[];
    rankCategories: any[];
    ranks: any[];
    print_settings?: any;
}

type ActiveTab = 'all_personnel' | 'participants' | 'total_absent';

type ParticipantRow = {
    id: number;
    name: string;
    police_number: string;
    rank?: { title?: string | null } | null;
    sub_department?: { name?: string | null } | null;
    training_ledgers: Record<
        string,
        {
            enrolled: boolean;
            entries_count: number;
            latest_cycle_label: string | null;
            latest_cycle_date: string | null;
            latest_cycle_score: string | null;
        }
    >;
};

export default function PeriodicTrainingReport({
    ledgers,
    departments,
    rankCategories,
    ranks,
    print_settings,
}: Props) {
    const [activeTab, setActiveTab] = useState<ActiveTab>('all_personnel');
    const [allPersonnel, setAllPersonnel] = useState<ParticipantRow[]>([]);
    const [participants, setParticipants] = useState<ParticipantRow[]>([]);
    const [totalAbsentPersonnel, setTotalAbsentPersonnel] = useState<ParticipantRow[]>([]);
    const [loadingReport, setLoadingReport] = useState(false);
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [rankId, setRankId] = useState<number | null>(null);
    const [deptId, setDeptId] = useState<number | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        const loadReport = async () => {
            setLoadingReport(true);

            try {
                const params = new URLSearchParams({
                    category_id: categoryId ? String(categoryId) : '',
                    rank_id: rankId ? String(rankId) : '',
                    dept_id: deptId ? String(deptId) : '',
                });

                const response = await fetch(`${route('teams.periodic-training-report-data')}?${params.toString()}`, {
                    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                    credentials: 'include',
                    signal: controller.signal,
                });

                const data = await response.json();
                setAllPersonnel(data.allPersonnel || []);
                setParticipants(data.participants || []);
                setTotalAbsentPersonnel(data.totalAbsentPersonnel || []);
            } catch (error: any) {
                if (error?.name !== 'AbortError') {
                    console.error('Error fetching periodic training report:', error);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingReport(false);
                }
            }
        };

        void loadReport();

        return () => controller.abort();
    }, [categoryId, rankId, deptId]);

    const getLedgerSummary = (row: ParticipantRow, ledgerId: string) => {
        return row.training_ledgers?.[ledgerId] || {
            enrolled: false,
            entries_count: 0,
            latest_cycle_label: null,
            latest_cycle_date: null,
            latest_cycle_score: null,
        };
    };

    const getStatusText = (summary: ReturnType<typeof getLedgerSummary>) => {
        if (!summary.enrolled) {
            return 'غير مقيد';
        }

        if (summary.entries_count > 1) {
            return `مقيد (${toArabicNumerals(summary.entries_count)} قيود)`;
        }

        return 'مقيد';
    };

    const getLatestCycleText = (summary: ReturnType<typeof getLedgerSummary>) => {
        if (!summary.latest_cycle_label) {
            return '-';
        }

        if (summary.latest_cycle_score) {
            return `${summary.latest_cycle_label} - ${toArabicNumerals(summary.latest_cycle_score)}`;
        }

        return summary.latest_cycle_label;
    };

    const getExportColumns = () => {
        const base = [
            { title: 'م', getValue: (_row: any, index: number) => String(index + 1) },
            { title: 'الدرجة', getValue: (row: any) => row.rank?.title || '-' },
            { title: 'الاسم', getValue: (row: any) => row.name || '-' },
            { title: 'رقم الشرطة', getValue: (row: any) => String(row.police_number || '-') },
            { title: 'الجهة', getValue: (row: any) => toArabicNumerals(row.sub_department?.name || '-') },
        ];

        return [
            ...base,
            ...ledgers.flatMap((ledger) => [
                {
                    title: `${ledger.label} - الحالة`,
                    getValue: (row: ParticipantRow) => getStatusText(getLedgerSummary(row, ledger.id)),
                },
                {
                    title: `${ledger.label} - آخر دورة`,
                    getValue: (row: ParticipantRow) => getLatestCycleText(getLedgerSummary(row, ledger.id)),
                },
                {
                    title: `${ledger.label} - آخر تاريخ`,
                    getValue: (row: ParticipantRow) => {
                        const latestDate = getLedgerSummary(row, ledger.id).latest_cycle_date;
                        return latestDate ? formatDateArabic(latestDate) : '-';
                    },
                },
            ]),
        ];
    };

    const handleExportCsv = (data: any[], columns: { title: string; getValue: (row: any, index: number) => string }[], filename: string) => {
        const BOM = '\uFEFF';
        const header = columns.map((column) => `"${column.title}"`).join(',');
        const rows = data.map((row, index) =>
            columns.map((column) => `"${String(column.getValue(row, index)).replace(/"/g, '""')}"`).join(','),
        );
        const csv = BOM + [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const trainingStatusColumns = useMemo(() => {
        return [
            {
                title: 'م',
                data: 'id',
                className: 'text-center font-bold w-12',
                render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1),
                orderable: false,
            },
            {
                title: 'الدرجة',
                data: 'rank.title',
                className: 'font-bold text-blue-800 dark:text-blue-300',
                render: (data: any) => data || '-',
            },
            {
                title: 'الاسم',
                data: 'name',
                className: 'font-bold min-w-[200px]',
                render: (data: string, _type: any, row: any) => `
                    <div class="flex flex-col">
                        <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">${data}</span>
                        <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                    </div>`,
            },
            {
                title: 'الجهة',
                data: 'sub_department',
                className: 'text-center font-semibold',
                render: (data: any) => toArabicNumerals(data?.name || '-'),
            },
            ...ledgers.flatMap((ledger) => [
                {
                    title: `${ledger.label} - الحالة`,
                    data: 'training_ledgers',
                    className: 'text-center min-w-[130px]',
                    render: (trainingLedgers: Record<string, any>, type: string) => {
                        const summary = trainingLedgers?.[ledger.id];
                        if (!summary?.enrolled) {
                            return type === 'display'
                                ? '<div class="px-2 py-1.5 rounded-lg border bg-red-50 border-red-200"><div class="text-[11px] font-bold text-red-700">غير مقيد</div></div>'
                                : 'غير مقيد';
                        }

                        const countText = summary.entries_count > 1 ? ` (${toArabicNumerals(summary.entries_count)} قيود)` : '';
                        return type === 'display'
                            ? `<div class="px-2 py-1.5 rounded-lg border bg-green-50 border-green-200"><div class="text-[11px] font-bold text-green-700">مقيد${countText}</div></div>`
                            : `مقيد${countText}`;
                    },
                },
                {
                    title: `${ledger.label} - آخر دورة`,
                    data: 'training_ledgers',
                    className: 'text-center min-w-[130px]',
                    render: (trainingLedgers: Record<string, any>, type: string) => {
                        const summary = trainingLedgers?.[ledger.id];
                        const text = summary?.latest_cycle_label
                            ? summary.latest_cycle_score
                                ? `${summary.latest_cycle_label} - ${toArabicNumerals(summary.latest_cycle_score)}`
                                : summary.latest_cycle_label
                            : '-';

                        return type === 'display' ? `<div class="text-center font-semibold">${text}</div>` : text;
                    },
                },
                {
                    title: `${ledger.label} - آخر تاريخ`,
                    data: 'training_ledgers',
                    className: 'text-center min-w-[110px]',
                    render: (trainingLedgers: Record<string, any>, type: string) => {
                        const summary = trainingLedgers?.[ledger.id];
                        const text = summary?.latest_cycle_date ? formatDateArabic(summary.latest_cycle_date) : '-';
                        return type === 'display' ? `<div class="text-center">${text}</div>` : text;
                    },
                },
            ]),
        ];
    }, [ledgers]);

    const handleTableClick = (event: React.MouseEvent) => {
        const target = event.target as HTMLElement;
        const nameSpan = target.closest('[data-action="view-name"]');
        if (nameSpan) {
            const personId = nameSpan.getAttribute('data-person-id');
            if (personId) {
                router.visit(route('personnel.view', personId));
            }
        }
    };

    const tabConfig = {
        all_personnel: {
            label: 'كل القوة',
            icon: Users,
            data: allPersonnel,
            columns: trainingStatusColumns,
            gradient: 'from-indigo-50 to-white dark:from-indigo-900/10 dark:to-slate-800',
            bgLight: '#eef2ff',
            bgActive: '#e0e7ff',
            textColor: '#4338ca',
            borderColor: '#c7d2fe',
            btnBg: '#4f46e5',
            badgeBg: '#e0e7ff',
            ringColor: 'rgba(79,70,229,0.28)',
        },
        participants: {
            label: 'المقيدون بالدفاتر',
            icon: Users,
            data: participants,
            columns: trainingStatusColumns,
            gradient: 'from-blue-50 to-white dark:from-blue-900/10 dark:to-slate-800',
            bgLight: '#eff6ff',
            bgActive: '#dbeafe',
            textColor: '#1d4ed8',
            borderColor: '#bfdbfe',
            btnBg: '#2563eb',
            badgeBg: '#dbeafe',
            ringColor: 'rgba(59,130,246,0.3)',
        },
        total_absent: {
            label: 'باقي القوة (غير مقيدين)',
            icon: UserX,
            data: totalAbsentPersonnel,
            columns: trainingStatusColumns,
            gradient: 'from-slate-50 to-white dark:from-slate-900/10 dark:to-slate-800',
            bgLight: '#f8fafc',
            bgActive: '#f1f5f9',
            textColor: '#475569',
            borderColor: '#e2e8f0',
            btnBg: '#64748b',
            badgeBg: '#f1f5f9',
            ringColor: 'rgba(100,116,139,0.3)',
        },
    };

    const current = tabConfig[activeTab];
    const CurrentIcon = current.icon;
    const totalPersonnel = allPersonnel.length;

    const exportCurrentTab = () => {
        handleExportCsv(
            current.data,
            getExportColumns(),
            activeTab === 'all_personnel'
                ? 'كل_القوة_التدريب_الدوري_العام'
                : activeTab === 'participants'
                    ? 'المقيدون_التدريب_الدوري_العام'
                    : 'غير_المقيدين_التدريب_الدوري_العام',
        );
    };

    const handlePrint = () => {
        const columns = getExportColumns();
        const headerRow = columns
            .map((column) => `<th style="border:1.5px solid #000;padding:10px;background:#f8fafc;font-weight:bold;text-align:center;font-size:12px">${column.title}</th>`)
            .join('');
        const bodyRows = current.data
            .map((row: any, index: number) =>
                `<tr>${columns
                    .map((column) => `<td style="border:1px solid #000;padding:8px;text-align:center;font-size:12px">${column.getValue(row, index)}</td>`)
                    .join('')}</tr>`,
            )
            .join('');

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            return;
        }

        const today = new Date();
        const dateStr = `${toArabicNumerals(today.getDate())}/${toArabicNumerals(today.getMonth() + 1)}/${toArabicNumerals(today.getFullYear())}`;

        let headerHtml = '';
        if (print_settings) {
            const leftPart =
                print_settings.header_left_type === 'text'
                    ? `<div style="font-weight:bold;font-size:14px">${print_settings.header_left_content}</div>`
                    : `<img src="/storage/${print_settings.header_left_content}" style="height:80px;object-fit:contain" />`;

            const rightPart =
                print_settings.header_right_type === 'text'
                    ? `<div style="font-weight:bold;font-size:14px">${print_settings.header_right_content}</div>`
                    : `<img src="/storage/${print_settings.header_right_content}" style="height:80px;object-fit:contain" />`;

            headerHtml = `
                <div style="display:flex;justify-content:between;align-items:center;margin-bottom:20px;padding-bottom:10px;border-bottom:2px solid #000">
                    <div style="width:30%;text-align:right">${rightPart}</div>
                    <div style="flex:1;text-align:center">
                        <div style="font-size:16px;font-weight:bold;margin-bottom:5px">${print_settings.header_center_text || ''}</div>
                        <h2 style="margin:0;font-size:20px">${current.label}</h2>
                    </div>
                    <div style="width:30%;text-align:left">${leftPart}</div>
                </div>
            `;
        } else {
            headerHtml = `<h2 style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px">${current.label}</h2>`;
        }

        printWindow.document.write(`
            <html dir="rtl">
            <head>
                <title>طباعة - ${current.label}</title>
                <style>
                    body { font-family: 'Arial', sans-serif; padding: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    @media print {
                        @page { margin: 15mm; size: auto; }
                    }
                </style>
            </head>
            <body>
                ${headerHtml}
                <table>
                    <thead><tr>${headerRow}</tr></thead>
                    <tbody>${bodyRows}</tbody>
                </table>
                <div style="margin-top:30px;text-align:right;font-size:12px">تحريراً في: ${dateStr}</div>
                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                        }, 500);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    return (
        <DashboardLayout>
            <Head title="تقرير التدريب الدوري العام" />

            <div className="space-y-6" dir="rtl" onClick={handleTableClick}>
                <PageGradientHeader
                    title="تقرير التدريب الدوري العام"
                    description="عرض موحد للفئة الأولى والثانية والثالثة وكبار السن"
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">تقرير التدريب الدوري العام</h1>
                            <p className="text-blue-100">إجمالي الأفراد: {toArabicNumerals(totalPersonnel)} فرد</p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20">
                            <FileText className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md dark:bg-slate-900/80 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3 flex-wrap">
                            <Button variant="outline" size="sm" onClick={() => router.visit(route('teams.index'))} className="rounded-xl border-slate-200 gap-2 h-9">
                                <ArrowRight className="w-4 h-4" />
                                <span>العودة للفرق</span>
                            </Button>
                            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                            <span className="text-sm font-bold text-slate-500 dark:text-slate-400">الدفاتر:</span>
                            <div className="flex flex-wrap gap-1.5">
                                {ledgers.map((ledger) => (
                                    <Badge
                                        key={ledger.id}
                                        className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800 px-2.5 py-1 text-xs font-bold rounded-lg"
                                    >
                                        {ledger.label}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                    {(Object.entries(tabConfig) as [ActiveTab, typeof current][]).map(([key, tab]) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === key;

                        return (
                            <div
                                key={key}
                                onClick={() => setActiveTab(key)}
                                className="cursor-pointer rounded-2xl p-5 border-2 transition-all duration-200"
                                style={{
                                    backgroundColor: isActive ? tab.bgActive : tab.bgLight,
                                    borderColor: isActive ? tab.borderColor : 'transparent',
                                    boxShadow: isActive ? `0 0 0 4px ${tab.ringColor}` : 'none',
                                    transform: isActive ? 'scale(1.02)' : 'scale(1)',
                                }}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-3xl font-black" style={{ color: tab.textColor }}>
                                        {toArabicNumerals(tab.data.length)}
                                    </span>
                                    <Icon className="w-8 h-8" style={{ color: tab.textColor, opacity: isActive ? 1 : 0.5 }} />
                                </div>
                                <p className="mt-2 font-bold text-sm" style={{ color: tab.textColor }}>
                                    {tab.label}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-[2rem]">
                    <CardHeader className={`border-b border-slate-100 dark:border-slate-800 pb-5 bg-gradient-to-l ${current.gradient}`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <CardTitle className="text-xl font-bold flex items-center gap-2" style={{ color: current.textColor }}>
                                    <CurrentIcon className="w-6 h-6" />
                                    {current.label}
                                </CardTitle>
                                <Badge className="text-lg px-4 py-1 rounded-xl" style={{ backgroundColor: current.badgeBg, color: current.textColor }}>
                                    {toArabicNumerals(current.data.length)} فرد
                                </Badge>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="default"
                                    size="sm"
                                    className="rounded-xl gap-2 h-10 px-4 text-white"
                                    style={{ backgroundColor: current.btnBg }}
                                    onClick={exportCurrentTab}
                                >
                                    <Download className="w-4 h-4" />
                                    <span>إكسيل</span>
                                </Button>
                                <Button variant="default" size="sm" className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 rounded-xl gap-2 h-10 px-4" onClick={handlePrint}>
                                    <Printer className="w-4 h-4" />
                                    <span>طباعة</span>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>

                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 p-4 rounded-xl space-y-4">
                        <div className="flex items-start gap-3">
                            <Filter className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                            <div className="text-xs text-blue-800 dark:text-blue-200 leading-relaxed font-bold">
                                {activeTab === 'all_personnel'
                                    ? 'عرض كل القوة مع بيان حالة كل فرد أمام الفئة الأولى والثانية والثالثة وكبار السن.'
                                    : activeTab === 'participants'
                                        ? 'عرض الأفراد المقيدين في أي من دفاتر الفئة الأولى أو الثانية أو الثالثة وكبار السن.'
                                        : 'عرض باقي القوة غير المقيدة في أي من هذه الدفاتر الثلاثة.'}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-blue-100/50">
                            <div className="flex flex-col gap-1.5 min-w-[250px]">
                                <span className="text-[10px] font-bold text-blue-600 mr-1">فلترة بالجهة</span>
                                <ReactSelect
                                    options={[{ value: '', label: 'كل الجهات' }, ...departments.map((dept) => ({ value: String(dept.id), label: dept.name }))]}
                                    value={deptId ? String(deptId) : ''}
                                    onChange={(value) => setDeptId(value ? parseInt(value) : null)}
                                    placeholder="كل الجهات"
                                    styles={{
                                        control: (base) => ({ ...base, backgroundColor: 'white', borderColor: '#1a385f' }),
                                        menu: (base) => ({ ...base, backgroundColor: 'white', zIndex: 9999 }),
                                    }}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5 min-w-[250px]">
                                <span className="text-[10px] font-bold text-blue-600 mr-1">فلترة بالفئة</span>
                                <ReactSelect
                                    options={[{ value: '', label: 'كل الفئات' }, ...rankCategories.map((cat) => ({ value: String(cat.id), label: cat.title }))]}
                                    value={categoryId ? String(categoryId) : ''}
                                    onChange={(value) => {
                                        setCategoryId(value ? parseInt(value) : null);
                                        setRankId(null);
                                    }}
                                    placeholder="كل الفئات"
                                    styles={{
                                        control: (base) => ({ ...base, backgroundColor: 'white', borderColor: '#1a385f' }),
                                        menu: (base) => ({ ...base, backgroundColor: 'white', zIndex: 9999 }),
                                    }}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5 min-w-[250px]">
                                <span className="text-[10px] font-bold text-blue-600 mr-1">فلترة بالدرجة/الرتبة</span>
                                <ReactSelect
                                    options={[
                                        { value: '', label: 'كل الدرجات' },
                                        ...ranks
                                            .filter((rank) => !categoryId || rank.rank_category_id === categoryId)
                                            .map((rank) => ({ value: String(rank.id), label: rank.title })),
                                    ]}
                                    value={rankId ? String(rankId) : ''}
                                    onChange={(value) => setRankId(value ? parseInt(value) : null)}
                                    placeholder="كل الدرجات"
                                    styles={{
                                        control: (base) => ({ ...base, backgroundColor: 'white', borderColor: '#1a385f' }),
                                        menu: (base) => ({ ...base, backgroundColor: 'white', zIndex: 9999 }),
                                    }}
                                />
                            </div>

                            {loadingReport && (
                                <div className="self-end pb-2 flex items-center gap-2 text-blue-600 bg-blue-100/50 px-3 py-1.5 rounded-xl">
                                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-[10px] font-bold">جاري التحديث...</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <CardContent className="pt-6">
                        {current.data.length > 0 ? (
                            <CustomDataTable data={current.data} columns={current.columns} options={{ pageLength: 25, ordering: true } as any} />
                        ) : (
                            <div className="text-center py-12 text-slate-400">
                                <CurrentIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                <p className="font-bold">لا يوجد أفراد في هذه الفئة</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

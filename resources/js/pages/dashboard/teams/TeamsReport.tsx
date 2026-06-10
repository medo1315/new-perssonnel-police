import { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { ReactSelect } from '@/components/ui/react-select-wrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    FileText, ArrowRight, ArrowLeft, Download, Printer,
    CheckCircle2, XCircle, Users, Layers, UserX,
    Filter
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { COURSE_TYPE_NAMES } from '@/types/course-types';

interface Props {
    allTeams: any[];
    departments: any[];
    rankCategories: any[];
    ranks: any[];
    print_settings?: any;
}

type ActiveTab = 'participants' | 'total_absent';

export default function TeamsReport({ allTeams, departments, rankCategories, ranks, print_settings }: Props) {
    const [step, setStep] = useState<1 | 2>(1);
    const [selectedTeamIds, setSelectedTeamIds] = useState<number[]>([]);
    const [activeTab, setActiveTab] = useState<ActiveTab>('participants');
    const [showCompletedOnly, setShowCompletedOnly] = useState(false);

    const [teams, setTeams] = useState<any[]>([]);
    const [completedPersonnel, setCompletedPersonnel] = useState<any[]>([]);
    const [notCompletedPersonnel, setNotCompletedPersonnel] = useState<any[]>([]);
    const [totalAbsentPersonnel, setTotalAbsentPersonnel] = useState<any[]>([]);
    const [loadingReport, setLoadingReport] = useState(false);

    const [totalAbsentCategoryId, setTotalAbsentCategoryId] = useState<number | null>(null);
    const [totalAbsentRankId, setTotalAbsentRankId] = useState<number | null>(null);
    const [totalAbsentDeptId, setTotalAbsentDeptId] = useState<number | null>(null);

    // Auto-update when filters change in step 2
    useEffect(() => {
        handleNext();
    }, [totalAbsentCategoryId, totalAbsentRankId, totalAbsentDeptId]);

    // Export helpers
    const handleExportCsv = (data: any[], columns: { title: string; getValue: (row: any) => string }[], filename: string) => {
        const BOM = '\uFEFF';
        const header = columns.map(c => `"${c.title}"`).join(',');
        const rows = data.map((row, idx) =>
            columns.map(c => {
                const val = c.getValue(row).replace(/"/g, '""');
                return `"${val}"`;
            }).join(',')
        );
        const csv = BOM + [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const getExportColumns = (isAbsent: boolean) => {
        const base = [
            { title: 'م', getValue: (_: any, i?: number) => String((i ?? 0) + 1) },
            { title: 'الدرجة', getValue: (r: any) => r.rank?.title || '-' },
            { title: 'الاسم', getValue: (r: any) => r.name || '-' },
            { title: 'رقم الشرطة', getValue: (r: any) => String(r.police_number || '-') },
            { title: 'الجهة', getValue: (r: any) => toArabicNumerals(r.sub_department?.name || '-') },
        ];
        if (isAbsent) return base;
        return [
            ...base,
            ...teams.flatMap(ct => {
                const statusCol = {
                    title: ct.name,
                    getValue: (r: any) => {
                        const matched = r.teams?.find((t: any) => t.type === ct.name);
                        const courseNumStr = matched?.course_number ? ` (رقم الدورة: ${toArabicNumerals(matched.course_number)})` : '';
                        if (matched?.pivot?.result) return `أتم - ${matched.pivot.result}${courseNumStr}`;
                        if (matched) return `حضر${courseNumStr}`;
                        return 'لم يحضر';
                    }
                };

                // Only include date columns if this team has at least one attendee
                if (!teamsWithAttendees.has(ct.name)) return [statusCol];

                return [
                    statusCol,
                    {
                        title: 'تاريخ البداية',
                        getValue: (r: any) => {
                            const matched = r.teams?.find((t: any) => t.type === ct.name);
                            return matched?.start_date ? formatDateArabic(matched.start_date) : '-';
                        }
                    },
                    {
                        title: 'تاريخ الانتهاء',
                        getValue: (r: any) => {
                            const matched = r.teams?.find((t: any) => t.type === ct.name);
                            return matched?.end_date ? formatDateArabic(matched.end_date) : '-';
                        }
                    }
                ];
            })
        ];
    };

    const exportCurrentTab = () => {
        const isAbsent = activeTab === 'total_absent';
        const cols = getExportColumns(isAbsent);
        const colsWithIndex = cols.map(c => ({
            ...c,
            getValue: (r: any, i?: number) => (c as any).getValue(r, i),
        }));
        const data = current.data.map((row: any, idx: number) => {
            return colsWithIndex.map(c => c.getValue(row, idx)).join('|||');
        });
        // Rebuild with index
        const exportCols = colsWithIndex.map(c => ({ title: c.title, getValue: (row: any) => '' }));
        handleExportCsv(
            current.displayData,
            cols.map((c, ci) => ({
                title: c.title,
                getValue: (r: any) => {
                    if (ci === 0) return String(current.displayData.indexOf(r) + 1);
                    return c.getValue(r);
                }
            })),
            `تقرير_${current.label}`
        );
    };

    const handlePrint = () => {
        const isAbsent = activeTab === 'total_absent';
        const cols = getExportColumns(isAbsent);
        const printCols = cols.filter(c => c.title !== 'رقم الشرطة');
        const headerRow = printCols.map(c => {
            let widthStyle = '';
            if (c.title === 'م') widthStyle = 'style="width:2.5%"';
            else if (c.title === 'الاسم') widthStyle = 'style="width:20%"';
            else if (c.title === 'الدرجة') widthStyle = 'style="width:10%"';
            else if (c.title === 'الجهة') widthStyle = 'style="width:7%"';
            return `<th ${widthStyle}>${c.title}</th>`;
        }).join('');

        const bodyRows = current.displayData.map((row: any, idx: number) =>
            `<tr>${printCols.map((c, ci) => {
                const val = ci === 0 ? toArabicNumerals(idx + 1) : c.getValue(row);
                if (c.title === 'الاسم') {
                    return `<td style="padding: 8px 4px; text-align: center; white-space: nowrap; font-weight: 900; font-size: 15px;">
                        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
                            <span style="font-weight:900; font-size:15px; color:#000;">${row.name || '-'}</span>
                            <span style="font-size:11px; color:#555; font-weight:normal; margin-top:2px;">رقم الشرطة: ${toArabicNumerals(row.police_number || '-')}</span>
                        </div>
                    </td>`;
                }
                return `<td>${val}</td>`;
            }).join('')}</tr>`
        ).join('');

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            const today = new Date();
            const dateStr = `${toArabicNumerals(today.getDate())}/${toArabicNumerals(today.getMonth() + 1)}/${toArabicNumerals(today.getFullYear())}`;

            let headerHtml = '';
            if (print_settings) {
                const leftPart = print_settings.header_left_type === 'text'
                    ? `<div style="font-weight:bold;font-size:14px">${print_settings.header_left_content}</div>`
                    : '';

                const rightPart = print_settings.header_right_type === 'text'
                    ? `<div style="font-weight:bold;font-size:14px">${print_settings.header_right_content}</div>`
                    : '';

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
                headerHtml = `<h2>${current.label}</h2>`;
            }

            printWindow.document.write(`
                <html dir="rtl">
                <head>
                    <title>طباعة - ${current.label}</title>
                    <style>
                        @page { size: A4 landscape; margin: 10mm; }
                        @media print {
                            .no-print { display: none !important; }
                        }
                        body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; direction: rtl; }
                        h2 { text-align: center; margin-bottom: 15px; font-size: 18px; font-weight: 900; }
                        table { width: 100%; border-collapse: collapse; border: 2px solid #000; font-size: 14px; }
                        th { border: 1px solid #000; background-color: #eeeeee !important; padding: 10px 4px; font-weight: bold; font-size: 14px; text-align: center; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                        td { border: 1px solid #000; padding: 8px 4px; text-align: center; font-weight: bold; font-size: 14px; }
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
                    <table dir="rtl">
                        <thead><tr>${headerRow}</tr></thead>
                        <tbody>${bodyRows}</tbody>
                    </table>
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
        }
    };

    const teamOptions = (allTeams || []).map(team => ({
        value: team.id,
        label: team.name,
    }));

    const selectedOptions = teamOptions.filter(opt => selectedTeamIds.includes(opt.value));

    const handleSelectChange = (values: any) => {
        setSelectedTeamIds(values || []);
    };

    const handleNext = async () => {
        if (selectedTeamIds.length === 0) return;
        setLoadingReport(true);
        try {
            const paramsList = [
                ...selectedTeamIds.map(id => `team_ids[]=${id}`),
                `total_absent_category_id=${totalAbsentCategoryId || ''}`,
                `total_absent_rank_id=${totalAbsentRankId || ''}`,
                `total_absent_dept_id=${totalAbsentDeptId || ''}`
            ];
            const params = paramsList.join('&');
            const response = await fetch(route('teams.report-data') + `?${params}`, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const data = await response.json();
            setTeams(data.teams || []);
            setCompletedPersonnel(data.completedPersonnel || []);
            setNotCompletedPersonnel(data.notCompletedPersonnel || []);
            setTotalAbsentPersonnel(data.totalAbsentPersonnel || []);
            if (step === 1) {
                setActiveTab('participants');
                setStep(2);
            }
        } catch (err) {
            console.error('Error fetching report:', err);
        } finally {
            setLoadingReport(false);
        }
    };

    const handleBackToSelection = () => setStep(1);

    const participantsData = [...completedPersonnel, ...notCompletedPersonnel];
    const filteredParticipants = showCompletedOnly ? completedPersonnel : participantsData;

    // Compute which teams have at least one attendee - only show date columns for those
    const teamsWithAttendees = new Set<string>(
        teams
            .filter(courseType =>
                participantsData.some((person: any) =>
                    person.teams?.some((t: any) => t.type === courseType.name)
                )
            )
            .map(ct => ct.name)
    );

    const tableColumns = [
        {
            title: 'م', data: 'id', className: 'text-center font-bold w-8',
            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1), orderable: false,
        },
        {
            title: 'الدرجة', data: 'rank.title', className: 'text-center font-bold text-blue-800 text-md dark:text-blue-300',
            render: (data: any) => data || '-',
        },
        {
            title: 'الاسم', data: 'name', className: 'font-bold min-w-[200px]',
            render: (data: string, _type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>`
        },
        {
            title: 'الجهة', data: 'sub_department', className: 'text-center font-semibold max-w-[120px] truncate',
            render: (data: any) => toArabicNumerals(data?.name || '-'),
        },
        // Dynamic per-team columns
        ...teams.flatMap(courseType => {
            const hasAttendees = teamsWithAttendees.has(courseType.name);
            const statusCol = {
                title: courseType.name,
                data: 'teams',
                className: 'text-center min-w-[120px]',
                render: (personTeams: any[], type: string) => {
                    const typeName = courseType.name;
                    const matchedTeam = personTeams?.find((t: any) => t.type === typeName);
                    const hasResult = !!(matchedTeam?.pivot?.result);
                    const enrolled = !!matchedTeam;

                    if (type === 'export' || type === 'print') {
                        const courseNumStr = matchedTeam?.course_number ? ` (رقم الدورة: ${toArabicNumerals(matchedTeam.course_number)})` : '';
                        if (hasResult) return `أتم - ${matchedTeam.pivot.result}${courseNumStr}`;
                        if (enrolled) return `حضر${courseNumStr}`;
                        return 'لم يحضر';
                    }

                    if (hasResult) {
                        const courseNumStr = matchedTeam.course_number ? `<div class="text-[9px] text-slate-500 font-bold mt-0.5">الدورة: ${toArabicNumerals(matchedTeam.course_number)}</div>` : '';
                        return `<div class="px-2 py-1.5 rounded-lg border bg-green-50 border-green-200">
                            <div class="text-[11px] font-bold text-green-700">✅ ${matchedTeam.pivot.result}</div>${courseNumStr}
                        </div>`;
                    } else if (enrolled) {
                        const courseNumStr = matchedTeam.course_number ? `<div class="text-[9px] text-slate-500 font-bold mt-0.5">الدورة: ${toArabicNumerals(matchedTeam.course_number)}</div>` : '';
                        return `<div class="px-2 py-1.5 rounded-lg border bg-yellow-50 border-yellow-200">
                            <div class="text-[11px] font-bold text-yellow-700"> حضر</div>${courseNumStr}
                        </div>`;
                    } else {
                        return `<div class="px-2 py-1.5 rounded-lg border bg-red-50 border-red-200">
                            <div class="text-[11px] font-bold text-red-700">❌ لم يحضر</div>
                        </div>`;
                    }
                }
            };

            // Only include date columns if at least one person attended this team
            if (!hasAttendees) return [statusCol];

            return [
                statusCol,
                {
                    title: 'تاريخ البداية',
                    data: 'teams',
                    className: 'text-center min-w-[100px]',
                    render: (personTeams: any[], type: string) => {
                        const typeName = courseType.name;
                        const matchedTeam = personTeams?.find((t: any) => t.type === typeName);
                        if (!matchedTeam) return '-';
                        const start = matchedTeam.start_date ? formatDateArabic(matchedTeam.start_date) : '';
                        if (!start) return '-';
                        if (type === 'export' || type === 'print') return start;
                        return `<div class="text-center">${start}</div>`;
                    }
                },
                {
                    title: 'تاريخ الانتهاء',
                    data: 'teams',
                    className: 'text-center min-w-[100px]',
                    render: (personTeams: any[], type: string) => {
                        const typeName = courseType.name;
                        const matchedTeam = personTeams?.find((t: any) => t.type === typeName);
                        if (!matchedTeam) return '-';
                        const end = matchedTeam.end_date ? formatDateArabic(matchedTeam.end_date) : '';
                        if (!end) return '-';
                        if (type === 'export' || type === 'print') return end;
                        return `<div class="text-center">${end}</div>`;
                    }
                }
            ];
        }),
    ];

    const absentColumns = [
        {
            title: 'م', data: 'id', className: 'text-center font-bold w-8',
            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1), orderable: false,
        },
        {
            title: 'الدرجة', data: 'rank.title', className: 'text-center font-bold text-blue-800 dark:text-blue-300',
            render: (data: any) => data || '-',
        },
        {
            title: 'الاسم', data: 'name', className: 'text-center font-bold min-w-[200px]',
            render: (data: string, _type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>`
        },
        {
            title: 'الجهة', data: 'sub_department', className: 'text-center font-semibold max-w-[120px] truncate',
            render: (data: any) => toArabicNumerals(data?.name || '-'),
        },
    ];

    const handleTableClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const nameSpan = target.closest('[data-action="view-name"]');
        if (nameSpan) {
            const personId = nameSpan.getAttribute('data-person-id');
            if (personId) router.visit(`/personnel/view/${personId}`);
        }
    };


    const tabConfig = {
        participants: {
            label: 'إجمالي الحضور',
            icon: Users,
            color: 'blue',
            data: participantsData,
            displayData: filteredParticipants,
            columns: tableColumns,
            gradient: 'from-blue-50 to-white dark:from-blue-900/10 dark:to-slate-800',
            bgLight: '#eff6ff',
            bgActive: '#dbeafe',
            textColor: '#1d4ed8',
            borderColor: '#bfdbfe',
            btnBg: '#2563eb',
            badgeBg: '#dbeafe',
            ringColor: 'rgba(59,130,246,0.3)'
        },
        total_absent: {
            label: 'باقي القوة (لم يحضروا)',
            icon: Users,
            color: 'slate',
            data: totalAbsentPersonnel,
            displayData: totalAbsentPersonnel,
            columns: absentColumns,
            gradient: 'from-slate-50 to-white dark:from-slate-900/10 dark:to-slate-800',
            bgLight: '#f8fafc',
            bgActive: '#f1f5f9',
            textColor: '#475569',
            borderColor: '#e2e8f0',
            btnBg: '#64748b',
            badgeBg: '#f1f5f9',
            ringColor: 'rgba(100,116,139,0.3)'
        },
    };

    const current = tabConfig[activeTab as keyof typeof tabConfig];
    const CurrentIcon = current.icon;
    const totalPersonnel = participantsData.length + totalAbsentPersonnel.length;

    return (
        <DashboardLayout>
            <Head title="تقرير أفراد الفرق" />

            <div className="space-y-6" dir="rtl" onClick={step === 2 ? handleTableClick : undefined}>
                <PageGradientHeader 
                    title="تقرير أفراد الفرق" 
                    description="تقرير مفصل بأفراد الفرق المختارة"
                    pageInfo={{
                        title: 'تقرير الفرق والدورات',
                        description: 'هذه الصفحة مخصصة لاستخراج تقارير تفصيلية أو مجمعة عن حضور ومشاركة الأفراد في الفرق والدورات التدريبية.',
                        sections: [
                            {
                                title: 'هيكلة التقرير',
                                items: [
                                    'الخطوة 1 (اختيار الفرق): قم بتحديد فرقة واحدة أو عدة فرق معاً ترغب في إصدار تقرير مشترك عنها.',
                                    'الخطوة 2 (عرض النتائج): يقوم النظام تلقائياً بتوزيع الأفراد إلى شقين: (إجمالي الحضور) و (باقي القوة الذين لم يحضروا).'
                                ]
                            },
                            {
                                title: 'أدوات الفلترة والفرز',
                                items: [
                                    'تبويب "إجمالي الحضور": يعرض من حضروا أو اجتازوا، مع إمكانية تفعيل "أتموا الفرق فقط" لاستبعاد من لم يستكمل أو يرسب.',
                                    'تبويب "باقي القوة": يحصر لك جميع الأفراد المسجلين بالنظام الذين لا يمتلكون هذه الفرق في سجلهم.',
                                    'الفلاتر المتقدمة: يمكنك تضييق نطاق "باقي القوة" واستهداف (جهة معينة، فئة محددة، أو درجة معينة).'
                                ]
                            },
                            {
                                title: 'خيارات الاستخراج والتصدير',
                                items: [
                                    'الطباعة الرسمية: تجهيز الكشف بنسق جاهز للطباعة الورقية (بترويسة النظام الرسمية).',
                                    'الاستخراج لـ Excel: سحب كافة الأعمدة المعروضة لمعالجتها لاحقاً في الجداول.'
                                ]
                            }
                        ],
                        tips: [
                            'أثناء استعراض النتائج، يمكنك دائماً الضغط على (اسم الفرد) للانتقال المباشر إلى ملفه الشامل.'
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">تقرير أفراد الفرق</h1>
                            <p className="text-blue-100">
                                {step === 1 ? 'الخطوة ١: اختر الفرق المطلوبة' : `إجمالي الأفراد: ${toArabicNumerals(totalPersonnel)} فرد`}
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20">
                            <FileText className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {/* Step Indicator */}
                <div className="flex items-center justify-center gap-4">
                    <div className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all font-bold text-sm ${step === 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 cursor-pointer hover:bg-blue-200'}`}
                        onClick={step === 2 ? handleBackToSelection : undefined}>
                        <Layers className="w-4 h-4" />
                        <span>اختيار الفرق</span>
                    </div>
                    <div className="w-12 h-0.5 bg-slate-200 dark:bg-slate-700" />
                    <div className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all font-bold text-sm ${step === 2 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'}`}>
                        <Users className="w-4 h-4" />
                        <span>عرض النتائج</span>
                    </div>
                </div>

                {/* ==================== STEP 1 ==================== */}
                {step === 1 && (
                    <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 rounded-[2rem]">
                        <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-5 bg-gradient-to-l from-blue-50 to-white dark:from-blue-900/10 dark:to-slate-800">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                        <Layers className="w-6 h-6 text-blue-600" /> اختر الفرق
                                    </CardTitle>
                                    {selectedTeamIds.length > 0 && (
                                        <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-base px-4 py-1.5 rounded-xl">
                                            {toArabicNumerals(selectedTeamIds.length)} فرقة محددة
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button variant="outline" size="sm" onClick={() => router.visit(route('teams.index'))} className="rounded-xl border-slate-200 gap-2 h-10">
                                        <ArrowRight className="w-4 h-4" /><span>العودة للفرق</span>
                                    </Button>
                                    <Button onClick={handleNext} disabled={selectedTeamIds.length === 0 || loadingReport} className="bg-blue-600 hover:bg-blue-700 rounded-xl gap-2 h-10 px-6 shadow-lg shadow-blue-500/20 disabled:opacity-50">
                                        {loadingReport ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><span>التالي</span><ArrowLeft className="w-4 h-4" /></>}
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="max-w-2xl mx-auto">
                                <ReactSelect
                                    isMulti
                                    options={teamOptions}
                                    value={selectedTeamIds.map(String)}
                                    onChange={handleSelectChange}
                                    placeholder="اختر الفرق..."
                                    noOptionsMessage={() => 'لا توجد فرق'}
                                    isSearchable
                                    closeMenuOnSelect={false}
                                    styles={{
                                        control: (base) => ({
                                            ...base,
                                            minHeight: '48px',
                                            backgroundColor: 'white',
                                            borderColor: '#1a385f',
                                        }),
                                        menu: (base) => ({
                                            ...base,
                                            backgroundColor: 'white',
                                            zIndex: 9999,
                                        })
                                    }}
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* ==================== STEP 2 ==================== */}
                {step === 2 && (
                    <>
                        {/* Selected Teams Bar */}
                        <div className="flex flex-col gap-4">
                            <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md dark:bg-slate-900/80 rounded-2xl">
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <Button variant="outline" size="sm" onClick={handleBackToSelection} className="rounded-xl border-slate-200 gap-2 h-9">
                                            <ArrowRight className="w-4 h-4" /><span>تعديل الاختيار</span>
                                        </Button>
                                        <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                                        <span className="text-sm font-bold text-slate-500 dark:text-slate-400">الفرق:</span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {teams.map(team => (
                                                <Badge key={team.id} className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800 px-2.5 py-1 text-xs font-bold rounded-lg">
                                                    {team.name}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Stat Cards as Tab Selectors */}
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
                                        <p className="mt-2 font-bold text-sm" style={{ color: tab.textColor }}>{tab.label}</p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Active Table */}
                        <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-[2rem]">
                            <CardHeader className={`border-b border-slate-100 dark:border-slate-800 pb-5 bg-gradient-to-l ${current.gradient}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <CardTitle className="text-xl font-bold flex items-center gap-2" style={{ color: current.textColor }}>
                                            <CurrentIcon className="w-6 h-6" />
                                            {activeTab === 'participants' && showCompletedOnly ? 'أتموا الفرق' : current.label}
                                        </CardTitle>
                                        <Badge className="text-lg px-4 py-1 rounded-xl" style={{ backgroundColor: current.badgeBg, color: current.textColor }}>
                                            {toArabicNumerals(current.displayData.length)} فرد
                                        </Badge>
                                        {activeTab === 'participants' && (
                                            <div className="flex items-center gap-3 bg-white/50 dark:bg-slate-800/50 px-4 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50 shadow-sm mr-2">
                                                <div className="flex flex-col items-start">
                                                    <Label htmlFor="completed-filter" className="text-[10px] font-bold text-slate-500 mb-0.5">فلترة النتائج</Label>
                                                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">أتموا الفرق فقط</span>
                                                </div>
                                                <Switch
                                                    id="completed-filter"
                                                    checked={showCompletedOnly}
                                                    onCheckedChange={setShowCompletedOnly}
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button variant="default" size="sm" className="rounded-xl gap-2 h-10 px-4 text-white" style={{ backgroundColor: current.btnBg }}
                                            onClick={exportCurrentTab}>
                                            <Download className="w-4 h-4" /><span>إكسيل</span>
                                        </Button>
                                        <Button variant="default" size="sm" className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 rounded-xl gap-2 h-10 px-4"
                                            onClick={handlePrint}>
                                            <Printer className="w-4 h-4" /><span>طباعة</span>
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 p-4 rounded-xl space-y-4">
                                <div className="flex items-start gap-3">
                                    <Filter className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                                    <div className="text-xs text-blue-800 dark:text-blue-200 leading-relaxed font-bold">
                                        {activeTab === 'participants' ? 'عرض قائمة الأشخاص الذين تم تسجيلهم بالفعل في الفرق المختارة.' : 'عرض كافة أفراد النظام الذين لم يتم رصد أي من الفرق المختارة لهم.'}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-blue-100/50">
                                    <div className="flex flex-col gap-1.5 min-w-[250px]">
                                        <span className="text-[10px] font-bold text-blue-600 mr-1">فلترة بالجهة</span>
                                        <ReactSelect
                                            options={[
                                                { value: '', label: 'كل الجهات' },
                                                ...departments.map(dept => ({ value: String(dept.id), label: dept.name }))
                                            ]}
                                            value={totalAbsentDeptId ? String(totalAbsentDeptId) : ''}
                                            onChange={(val) => setTotalAbsentDeptId(val ? parseInt(val) : null)}
                                            placeholder="كل الجهات"
                                            styles={{
                                                control: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    borderColor: '#1a385f',
                                                }),
                                                menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    zIndex: 9999,
                                                })
                                            }}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-1.5 min-w-[250px]">
                                        <span className="text-[10px] font-bold text-blue-600 mr-1">فلترة بالفئة</span>
                                        <ReactSelect
                                            options={[
                                                { value: '', label: 'كل الفئات' },
                                                ...rankCategories.map(cat => ({ value: String(cat.id), label: cat.title }))
                                            ]}
                                            value={totalAbsentCategoryId ? String(totalAbsentCategoryId) : ''}
                                            onChange={(val) => {
                                                setTotalAbsentCategoryId(val ? parseInt(val) : null);
                                                setTotalAbsentRankId(null); // Reset specific rank when category changes
                                            }}
                                            placeholder="كل الفئات"
                                            styles={{
                                                control: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    borderColor: '#1a385f',
                                                }),
                                                menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    zIndex: 9999,
                                                })
                                            }}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-1.5 min-w-[250px]">
                                        <span className="text-[10px] font-bold text-blue-600 mr-1">فلترة بالدرجة/الرتبة</span>
                                        <ReactSelect
                                            options={[
                                                { value: '', label: 'كل الدرجات' },
                                                ...ranks
                                                    .filter(r => !totalAbsentCategoryId || r.rank_category_id === totalAbsentCategoryId)
                                                    .map(r => ({ value: String(r.id), label: r.title }))
                                            ]}
                                            value={totalAbsentRankId ? String(totalAbsentRankId) : ''}
                                            onChange={(val) => setTotalAbsentRankId(val ? parseInt(val) : null)}
                                            placeholder="كل الدرجات"
                                            styles={{
                                                control: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    borderColor: '#1a385f',
                                                }),
                                                menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    zIndex: 9999,
                                                })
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
                                {current.displayData.length > 0 ? (
                                    <div className="w-full overflow-x-auto">
                                        <CustomDataTable
                                            key={`${activeTab}-${showCompletedOnly}-${current.columns.map(c => c.title).join(',')}`}
                                            data={current.displayData}
                                            columns={current.columns}
                                            className="min-w-max w-full"
                                            options={{
                                                pageLength: 25,
                                                ordering: true,
                                                order: [],
                                                scrollX: false,
                                                disableScrollY: true
                                            } as any}
                                        />
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-slate-400">
                                        <CurrentIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                        <p className="font-bold">لا يوجد أفراد في هذه الفئة</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </DashboardLayout >
    );
}

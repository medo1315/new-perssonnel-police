import { useEffect, useMemo, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomDataTable } from '@/components/ui/data-table';
import { ClipboardList, Search, Download, ShieldAlert, Filter, Printer } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { type SharedData } from '@/types';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { route } from 'ziggy-js';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import FilterBuilder, { type FilterConfig } from '@/components/ui/filterBuilder';
import { type SelectOption } from '@/components/ui/react-select-wrapper';

type EvaluationSummaryPageProps = SharedData & {
    lastThreeYears?: number[];
};

export default function EvaluationSummary() {
    const { can } = usePermissions();
    const { ranks = [], subdepartments = [], lastThreeYears: incomingYears = [] } =
        usePage<EvaluationSummaryPageProps>().props;

    const tableRef = useRef<any>(null);
    const [search, setSearch] = useState('');
    const [showFilter, setShowFilter] = useState(false);
    const [rankFilter, setRankFilter] = useState<string>('');
    const [departmentFilter, setDepartmentFilter] = useState<string>('');
    const [subDepartmentFilter, setSubDepartmentFilter] = useState<string>('');
    const [isPrinting, setIsPrinting] = useState(false);

    const filtersRef = useRef<{
        rank: string;
        department: string;
        sub_department: string;
        search: string;
    }>({
        rank: '',
        department: '',
        sub_department: '',
        search: '',
    });

    useEffect(() => {
        filtersRef.current = {
            rank: rankFilter,
            department: departmentFilter,
            sub_department: subDepartmentFilter,
            search,
        };
    }, [rankFilter, departmentFilter, subDepartmentFilter, search]);

    const lastThreeYears = incomingYears.length > 0
        ? incomingYears
        : Array.from({ length: 3 }, (_, index) => new Date().getFullYear() - index);

    const rankOptions: SelectOption[] = useMemo(
        () => ranks.map((rank) => ({ value: String(rank.id), label: rank.title })),
        [ranks],
    );
    const subDepartmentOptions: SelectOption[] = useMemo(
        () => subdepartments.map((subDepartment) => ({ value: String(subDepartment.id), label: subDepartment.name })),
        [subdepartments],
    );

    const filters: FilterConfig[] = useMemo(
        () => [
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
                label: 'الجهة',
                name: 'sub_department',
                type: 'select',
                placeholder: 'اختر الجهة',
                options: subDepartmentOptions,
                value: subDepartmentFilter,
                onChange: setSubDepartmentFilter,
            },
        ],
        [rankOptions, subDepartmentOptions, rankFilter, subDepartmentFilter],
    );

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            const api =
                tableRef.current?.getApi?.() ||
                tableRef.current?.dt?.() ||
                tableRef.current?.api?.();

            if (api) {
                try {
                    api.ajax.reload(null, false);
                } catch (error) {
                    console.error('Error reloading evaluation summary table:', error);
                }
            }
        }, 500);

        return () => window.clearTimeout(timeoutId);
    }, [search, rankFilter, departmentFilter, subDepartmentFilter]);

    useEffect(() => {
        const handleClick = (event: Event) => {
            const target = event.target as HTMLElement;
            const nameSpan = target.closest('[data-action="view-profile"]');

            if (!nameSpan) {
                return;
            }

            const personId = nameSpan.getAttribute('data-person-id');
            if (personId) {
                router.visit(route('dashboard.evaluation.person', { id: personId }));
            }
        };

        document.addEventListener('click', handleClick);

        return () => {
            document.removeEventListener('click', handleClick);
        };
    }, []);

    const handlePrint = async () => {
        setIsPrinting(true);

        try {
            const params = new URLSearchParams();

            if (filtersRef.current.rank) params.append('rank_id', filtersRef.current.rank);
            if (filtersRef.current.department) params.append('department_id', filtersRef.current.department);
            if (filtersRef.current.sub_department) params.append('sub_department_id', filtersRef.current.sub_department);
            if (filtersRef.current.search) params.append('search', filtersRef.current.search);

            const queryString = params.toString();
            const url = queryString
                ? `${route('dashboard.evaluation-summary.report')}?${queryString}&format=json`
                : `${route('dashboard.evaluation-summary.report')}?format=json`;

            const response = await fetch(url, {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error('فشل جلب بيانات ملخص التقييمات');
            }

            const data = await response.json();
            const personnel: any[] = data.personnel || [];
            const fetchedYears: number[] = data.lastThreeYears || lastThreeYears;

            const tableRows = personnel
                .map(
                    (person, index) => `
                        <tr>
                          <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${toArabicNumerals(index + 1)}</td>
                          <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:900; font-size:15px; padding-right:8px; white-space:nowrap">${person.name}</td>
                          <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${toArabicNumerals(person.police_number || '-')}</td>
                          <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${person.rank || '-'}</td>
                          <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${person.sub_department || '-'}</td>
                          <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:13px">${person.hire_date ? formatDateArabic(person.hire_date) : '-'}</td>
                          ${fetchedYears.map((year) => `<td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${toArabicNumerals(person['eval_' + year] || '-')}</td>`).join('')}
                        </tr>
                    `,
                )
                .join('');

            const printWindow = window.open('', '_blank');
            if (!printWindow) {
                return;
            }

            printWindow.document.write(`
                <html dir="rtl">
                <head>
                   <title>ملخص التقييمات</title>
                  <style>
                    @page { size: A4 landscape; margin: 10mm; }
                    @media print {
                      .no-print { display: none !important; }
                    }
                    body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; direction: rtl; }
                    h2 { text-align: center; margin-bottom: 15px; font-size: 18px; font-weight: 900; }
                    table { width: 100%; border-collapse: collapse; border: 2px solid #000; font-size: 14px; }
                    th { border: 1px solid #000; background-color: #eeeeee !important; padding: 10px 4px; font-weight: bold; font-size: 14px; text-align: center; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                    td { border: 1px solid #000; padding: 8px 4px; }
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
                  <h2>ملخص التقييمات لآخر ${toArabicNumerals(fetchedYears.length)} سنوات</h2>
                  <table dir="rtl">
                    <thead>
                      <tr>
                        <th style="width:4%">م</th>
                        <th style="width:22%">الاسم</th>
                        <th style="width:10%">رقم الشرطة</th>
                        <th style="width:11%">الدرجة</th>
                        <th style="width:12%">الجهة</th>
                        <th style="width:11%">تاريخ التعيين</th>
                        ${fetchedYears.map((year) => `<th style="width:10%">تقييم ${toArabicNumerals(year)}</th>`).join('')}
                      </tr>
                    </thead>
                    <tbody>
                      ${tableRows}
                    </tbody>
                  </table>
                  <div style="margin-top: 25px; text-align: right; font-size: 14px; font-weight: bold;">
                    <p>تحريراً في: ${formatDateArabic(new Date())}</p>
                  </div>
                </body>
                </html>
            `);

            printWindow.document.close();
            printWindow.focus();
            window.setTimeout(() => {
                printWindow.print();
            }, 500);
        } catch (error) {
            console.error('Evaluation summary print error:', error);
            alert('حدث خطأ أثناء تجهيز الطباعة');
        } finally {
            setIsPrinting(false);
        }
    };

    if (!can('view-dashboard')) {
        return (
            <DashboardLayout>
                <div
                    className="flex h-[50vh] items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
                    dir="rtl"
                >
                    <div className="space-y-4 text-center">
                        <div className="inline-block rounded-full bg-red-50 p-6 dark:bg-red-900/20">
                            <ShieldAlert className="h-12 w-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                            عفواً، ليس لديك صلاحية لعرض ملخص التقييمات
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400">
                            الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.
                        </p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-4 sm:space-y-5 md:space-y-6" dir="rtl">
                <PageGradientHeader
                    title="ملخص التقييمات"
                    description={`ملخص آخر ${toArabicNumerals(lastThreeYears.length)} سنوات لجميع الأفراد في النظام`}
                    pageInfo={{
                        title: 'ملخص تقييمات الأفراد',
                        description: 'تُعد هذه الصفحة بمثابة أرشيف شامل لاستعراض التقارير والتقييمات السنوية الخاصة بجميع الأفراد في النظام لآخر ثلاث سنوات.',
                        sections: [
                            {
                                title: 'هيكلة البيانات',
                                items: [
                                    'يتم عرض بيانات الفرد الأساسية (الاسم، رقم الشرطة، الدرجة، وتاريخ التعيين).',
                                    'تعرض الأعمدة الثلاثة الأخيرة تقييمات الفرد للسنوات الثلاث السابقة، ويتم تحديثها تلقائياً كل سنة.'
                                ]
                            },
                            {
                                title: 'أدوات الفلترة والبحث',
                                items: [
                                    'استخدم شريط البحث للوصول السريع للفرد باستخدام اسمه أو رقم الشرطة.',
                                    'استخدم زر "الفلتر" لتصفية الكشف حسب الدرجة أو الجهة الحالية.'
                                ]
                            },
                            {
                                title: 'التصدير والطباعة',
                                items: [
                                    'زر "إستخراج Excel" يسمح بتصدير الكشف المعروض بصيغة إكسل لتسهيل المعالجة.',
                                    'زر "طباعة الكشف" يقوم بإنشاء تقرير احترافي جاهز للطباعة مباشرة بتنسيق رسمي.'
                                ]
                            }
                        ],
                        tips: [
                            'يمكنك النقر على اسم أي فرد في الكشف ليتم نقلك مباشرة إلى سجل التقييمات التفصيلي الخاص به لمراجعة الشكاوى والجزاءات والتقارير السرية.'
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 space-y-3 text-right">
                            <div>
                                <h1 className="text-3xl text-white">ملخص التقييمات</h1>
                                <p className="mt-2 text-lg text-amber-100">
                                    عرض التقييمات لآخر ثلاث سنوات لكل الأفراد على مستوى النظام بالكامل
                                </p>
                            </div>
                        </div>
                        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 backdrop-blur-sm">
                            <ClipboardList className="h-10 w-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-0 bg-white shadow-lg dark:bg-slate-800">
                    <CardHeader className="border-b border-slate-100 bg-gradient-to-l from-amber-50 to-white dark:border-slate-700 dark:from-amber-900/20 dark:to-slate-800">
                        <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                            <span className="font-mono font-semibold">سجل ملخص التقييمات</span>
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4 pt-4 sm:space-y-5 sm:pt-6">
                        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
                            <div className="flex w-full gap-4">
                                <div className="relative flex-1">
                                    <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        type="text"
                                        placeholder="ابحث باسم أو رقم الشرطة أو الدرجة..."
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        className="h-11 pr-10 text-sm sm:h-11 sm:text-base md:h-12"
                                    />
                                </div>

                                <Button
                                    onClick={() => setShowFilter((current) => !current)}
                                    className="h-11 gap-2 rounded-md bg-amber-600 p-2 text-sm hover:bg-amber-700 sm:h-11 sm:text-base md:h-12"
                                >
                                    <Filter className="h-4 w-4" />
                                </Button>
                            </div>

                            <Button
                                className="h-10 gap-2 bg-green-600 text-sm hover:bg-green-700 sm:h-11 sm:text-base md:h-12"
                                onClick={() => {
                                    const api = tableRef.current?.getApi?.();
                                    if (api) {
                                        api.button('.buttons-excel').trigger();
                                    }
                                }}
                            >
                                <span className="hidden sm:inline">إستخراج Excel</span>
                                <span className="sm:hidden">Excel</span>
                                <Download className="h-4 w-4" />
                            </Button>

                            <Button
                                className="h-10 gap-2 bg-gradient-to-r from-blue-700 to-blue-600 text-sm shadow-sm shadow-blue-500/20 transition-all duration-200 hover:from-blue-800 hover:to-blue-700 hover:shadow-md hover:shadow-blue-500/30 disabled:opacity-60 sm:h-11 sm:text-base md:h-12"
                                onClick={handlePrint}
                                disabled={isPrinting}
                            >
                                <Printer className="h-4 w-4" />
                                <span className="hidden sm:inline">{isPrinting ? 'جاري التجهيز...' : 'طباعة الكشف'}</span>
                                <span className="sm:hidden">طباعة</span>
                            </Button>
                        </div>

                        {showFilter && (
                            <div className="mb-6 rounded-lg bg-slate-50 p-4 dark:bg-slate-700">
                                <FilterBuilder filters={filters} />
                            </div>
                        )}

                        <div>
                            <CustomDataTable
                                ref={tableRef}
                                columns={[
                                    {
                                        title: 'م',
                                        data: 'DT_RowIndex',
                                        name: 'DT_RowIndex',
                                        className: 'w-12 text-center font-bold',
                                        render: (data: any) => toArabicNumerals(data),
                                        orderable: false,
                                        searchable: false,
                                    },
                                    {
                                        title: 'الاسم',
                                        data: 'name',
                                        className: 'text-center min-w-[220px]',
                                        render: (_data: any, _type: any, row: any) => {
                                            return `
                                                <span class="cursor-pointer font-bold text-sm text-blue-700 transition-colors hover:text-blue-900" data-person-id="${row.id}" data-action="view-profile">
                                                    ${row.name}
                                                </span>
                                            `;
                                        },
                                        orderable: true,
                                    },
                                    {
                                        title: 'رقم الشرطة',
                                        data: 'police_number',
                                        className: 'text-center min-w-[120px] font-semibold',
                                        searchable: false,
                                        render: (data: any) => {
                                            return `<span class="font-bold text-sm text-slate-800 dark:text-white">${toArabicNumerals(data || '-')}</span>`;
                                        },
                                        orderable: true,
                                    },
                                    {
                                        title: 'الدرجة',
                                        data: 'rank',
                                        className: 'text-center min-w-[150px]',
                                        searchable: false,
                                        render: (data: any) => {
                                            return `<span class="font-bold text-sm text-blue-900 dark:text-blue-300">${data}</span>`;
                                        },
                                        orderable: true,
                                    },
                                    {
                                        title: 'الجهة',
                                        data: 'sub_department',
                                        className: 'text-center min-w-[200px]',
                                        searchable: false,
                                        render: (data: any) => {
                                            return `<span class="font-bold text-sm text-slate-800 dark:text-white">${data || '-'}</span>`;
                                        },
                                        orderable: true,
                                    },
                                    {
                                        title: 'تاريخ التعيين',
                                        data: 'hire_date',
                                        className: 'min-w-[150px] text-center',
                                        searchable: false,
                                        render: (data: any) => {
                                            if (!data) {
                                                return '<span class="text-slate-800 dark:text-white">-</span>';
                                            }

                                            return `<span class="font-bold text-slate-800 dark:text-white">${formatDateArabic(data)}</span>`;
                                        },
                                        orderable: true,
                                    },
                                    ...lastThreeYears.map((year) => ({
                                        title: `تقييم ${toArabicNumerals(year)}`,
                                        data: `eval_${year}`,
                                        className: 'min-w-[90px] text-center',
                                        searchable: false,
                                        render: (data: any) => {
                                            return `<span class="font-bold text-slate-700 dark:text-white">${toArabicNumerals(data || '-')}</span>`;
                                        },
                                        orderable: true,
                                    })),
                                ]}
                                ajax={{
                                    url: route('dashboard.evaluation-summary.data'),
                                    type: 'GET',
                                    data: (data: any) => {
                                        data.rank_id = filtersRef.current.rank;
                                        data.department_id = filtersRef.current.department;
                                        data.sub_department_id = filtersRef.current.sub_department;
                                        data.search = { value: filtersRef.current.search, regex: false };

                                        return data;
                                    },
                                } as any}
                                options={{
                                    processing: false,
                                    serverSide: true,
                                    pageLength: 25,
                                    scrollX: true,
                                    searching: false,
                                    ordering: true,
                                    layout: {
                                        topStart: 'buttons',
                                    },
                                    buttons: ['copy', 'csv', 'excel', 'pdf', 'print', 'colvis'],
                                } as any}
                                search={search}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

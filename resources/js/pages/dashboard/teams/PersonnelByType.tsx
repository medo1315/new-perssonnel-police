import { useRef, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowRight, Users, Download, Printer } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import { COURSE_TYPE_NAMES } from '@/types/course-types';

interface Props {
    type: string;
    personnel: any[];
}

export default function PersonnelByType({ type, personnel }: Props) {
    const tableRef = useRef<any>(null);

    const handleBack = () => {
        router.visit(route('teams.index'));
    };

    // Add click event listener for personnel names
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const nameSpan = target.closest('[data-action="view-name"]');

            if (nameSpan) {
                const personId = nameSpan.getAttribute('data-person-id');
                if (personId) {
                    router.visit(`/personnel/view/${personId}`);
                }
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    const tableColumns = [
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
                    <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">
                        ${data}
                    </span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>
            `
        },
        {
            title: 'الجهة',
            data: 'sub_department.name',
            className: 'text-center font-semibold',
            render: (data: any) => data || '-',
        },
        {
            title: 'اسم المجموعة',
            data: 'teams',
            className: 'text-center font-bold text-slate-600',
            render: (teams: any[]) => {
                return teams.map(t => t.name).join(' / ') || '-';
            }
        },
        {
            title: 'النتيجة',
            data: 'teams',
            className: 'text-center',
            render: (teams: any[]) => {
                const results = teams.map(t => t.pivot?.result).filter(Boolean);
                if (results.length === 0) return '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">لم ترصد</span>';

                return results.map(r => `
                    <span class="px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[10px] font-bold">
                        ${r}
                    </span>
                `).join(' ');
            }
        },
    ];

    return (
        <DashboardLayout>
            <Head title={`الأفراد الحاصلين على ${COURSE_TYPE_NAMES[type] || type}`} />

            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title={`سجل الحاصلين على فرقة`}
                    description={type}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">{COURSE_TYPE_NAMES[type] || type}</h1>
                            <p className="text-blue-100">
                                إجمالي الحاصلين على هذه الفرقة: {toArabicNumerals(personnel.length)} فرد
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20">
                            <GraduationCap className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-[2rem]">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-6 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleBack}
                                    className="rounded-xl border-slate-200 gap-2 h-10"
                                >
                                    <ArrowRight className="w-4 h-4 rtl:rotate-0" />
                                    <span>العودة للفرق</span>
                                </Button>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="default"
                                    size="sm"
                                    className="bg-blue-600 hover:bg-blue-700 rounded-xl gap-2 h-10 px-4"
                                    onClick={() => tableRef.current?.getApi()?.button('.buttons-excel').trigger()}
                                >
                                    <Download className="w-4 h-4" />
                                    <span>إكسيل</span>
                                </Button>
                                <Button
                                    variant="default"
                                    size="sm"
                                    className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl gap-2 h-10 px-4"
                                    onClick={() => tableRef.current?.getApi()?.button('.buttons-print').trigger()}
                                >
                                    <Printer className="w-4 h-4" />
                                    <span>طباعة</span>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <CustomDataTable
                            ref={tableRef}
                            data={personnel}
                            columns={tableColumns}
                            options={{
                                layout: {
                                    topStart: 'buttons',
                                },
                                buttons: ['excel', 'print', 'pdf'],
                                pageLength: 25,
                                ordering: true,
                            } as any}
                        />
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

import { useRef, useEffect, useCallback, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowRight, Download, Printer, Search, X } from 'lucide-react';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { COURSE_TYPE_NAMES } from '@/types/course-types';
import * as XLSX from 'xlsx';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { usePermissions } from '@/hooks/usePermissions';
import { Edit2, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
    type: string;
    personnel: any[];
    availableYears: number[];
    selectedYear: number | null;
}

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Calendar } from 'lucide-react';

export default function PersonnelByType({ type, personnel, availableYears, selectedYear }: Props) {
    const tableRef = useRef<any>(null);
    const [searchValue, setSearchValue] = useState('');
    const searchRef = useRef(searchValue);
    const { can } = usePermissions();

    const handleYearChange = (year: string) => {
        router.visit(route('teams.personnel-by-type', { 
            type, 
            year: year === 'all' ? null : year 
        }), {
            preserveState: true,
            only: ['personnel', 'selectedYear']
        });
    };

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState<any>(null);
    const [selectedTeam, setSelectedTeam] = useState<any>(null);

    const { data, setData, post, processing, reset } = useForm({
        start_date: '',
        end_date: '',
    });

    const handleSearch = (value: string) => {
        setSearchValue(value);
        searchRef.current = value;
    };

    const handleBack = () => {
        router.visit(route('teams.index'));
    };

    // Add click event listener for personnel names and edit buttons
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const nameSpan = target.closest('[data-action="view-name"]');
            const editBtn = target.closest('[data-action="edit-dates"]');

            if (nameSpan) {
                const personId = nameSpan.getAttribute('data-person-id');
                if (personId) {
                    router.visit(`/personnel/view/${personId}`);
                }
            }

            if (editBtn) {
                const personId = editBtn.getAttribute('data-person-id');
                const teamId = editBtn.getAttribute('data-team-id');
                
                const person = personnel.find(p => p.id.toString() === personId);
                if (person) {
                    const team = person.teams.find((t: any) => t.id.toString() === teamId);
                    if (team) {
                        setSelectedPerson(person);
                        setSelectedTeam(team);
                        setData({
                            start_date: team.pivot?.start_date || team.start_date?.split('T')[0] || '',
                            end_date: team.pivot?.end_date || team.end_date?.split('T')[0] || '',
                        });
                        setIsEditModalOpen(true);
                    }
                }
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [personnel, setData]);

    const handleUpdateDates = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPerson || !selectedTeam) return;

        post(route('teams.personnel.update-dates', { team: selectedTeam.id, personnel: selectedPerson.id }), {
            onSuccess: () => {
                setIsEditModalOpen(false);
                toast.success('تم تحديث التواريخ بنجاح');
            },
            onError: () => {
                toast.error('حدث خطأ أثناء التحديث');
            }
        });
    };

    const handlePrint = useCallback(() => {
        if (personnel.length === 0) return;

        const reportTitle = `كشف بأسماء الحاصلين على فرقة: ${COURSE_TYPE_NAMES[type] || type}`;
        const headers = ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الجهة', 'اسم المجموعة', 'من', 'إلى', 'النتيجة'];

        const headerRow = headers.map(h => `<th style="border:1px solid #000;padding:10px;background:#f8f9fa;font-weight:bold;font-size:16px;text-align:center;">${h}</th>`).join('');

        let lastDate: string | null = null;
        const bodyRows = personnel.map((row: any, idx: number) => {
            const rank = row.rank?.title || '-';
            const name = row.name || '-';
            const policeNumber = row.police_number ? toArabicNumerals(row.police_number) : '-';
            const subDept = row.sub_department?.name || '-';
            const teamNames = (row.teams || []).map((t: any) => t.name).join(' / ') || '-';
            const fromDates = (row.teams || []).map((t: any) => {
                const date = t.pivot?.start_date || t.start_date;
                return formatDateArabic(date);
            }).join(' / ');
            const toDates = (row.teams || []).map((t: any) => {
                const date = t.pivot?.end_date || t.end_date;
                return formatDateArabic(date);
            }).join(' / ');
            const results = (row.teams || []).map((t: any) => t.pivot?.result).filter(Boolean);
            const resultText = results.length > 0 ? results.join(' / ') : 'لم ترصد';

            const currentDate = (row.teams || [])[0]?.start_date?.split('T')[0] || '';
            const needsDivider = lastDate !== null && currentDate !== lastDate;
            lastDate = currentDate;

            const rowStyle = needsDivider ? 'border-top: 5px solid #000 !important;' : '';

            return `<tr style="${rowStyle}">
                <td style="border:1px solid #000;padding:8px;text-align:center;font-weight:bold;width:40px;">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${rank}</td>
                <td style="border:1px solid #000;padding:8px;text-align:right;font-weight:bold;padding-right:10px;">${name}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${policeNumber}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${subDept}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${teamNames}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${fromDates}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${toDates}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${resultText}</td>
            </tr>`;
        }).join('');

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html dir="rtl">
                    <head>
                        <title>${reportTitle}</title>
                        <style>
                            @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');
                            body { font-family: 'Amiri', 'Traditional Arabic', serif; padding: 40px; margin: 0; background-color: #fff; }
                            .print-container { max-width: 100%; margin: 0 auto; }
                            .header { text-align: center; margin-bottom: 40px; border-bottom: 3px double #000; padding-bottom: 15px; }
                            .header h1 { margin: 0; font-size: 28px; font-weight: bold; color: #000; }
                            .header p { margin: 8px 0 0; font-size: 16px; color: #333; }
                            table { width: 100%; border-collapse: collapse; margin-top: 20px; table-layout: auto; }
                            th, td { border: 1px solid #000; font-size: 14px; word-wrap: break-word; }
                            .date-footer { margin-top: 40px; text-align: right; font-size: 14px; font-weight: bold; }
                            .signature-section { margin-top: 30px; text-align: left; }
                            .signature-section img { max-width: 280px; height: auto; display: inline-block; }
                            @media print {
                                @page { size: A4 landscape; margin: 1cm; }
                                body { padding: 0; }
                                .no-print { display: none; }
                            }
                        </style>
                    </head>
                    <body>
                        <div class="print-container">
                            <div class="header">
                                <h1>${reportTitle}</h1>
                                <p>إجمالي الأفراد: ${toArabicNumerals(personnel.length)} فرد</p>
                            </div>
                            <table>
                                <thead><tr>${headerRow}</tr></thead>
                                <tbody>${bodyRows}</tbody>
                            </table>
                            
                            <div class="date-footer">
                                <p>تحريراً في: ${formatDateArabic(new Date())}</p>
                            </div>
                        </div>
                    </body>
                </html>
            `);
            printWindow.document.close();
            setTimeout(() => {
                printWindow.print();
            }, 500);
        }
    }, [type, personnel]);

    const handleExcel = useCallback(() => {
        if (personnel.length === 0) return;

        const headers = [
            'م',
            'الدرجة',
            'الاسم',
            'رقم الشرطة',
            'الجهة',
            'اسم المجموعة',
            'من',
            'إلى',
            'النتيجة'
        ];

        const data = personnel.map((row: any, idx: number) => {
            const rank = row.rank?.title || '-';
            const name = row.name || '-';
            const policeNumber = row.police_number || '-'; // Keep as number for Excel
            const subDept = row.sub_department?.name || '-';
            const teamNames = (row.teams || []).map((t: any) => t.name).join(' / ') || '-';
            const fromDates = (row.teams || []).map((t: any) => {
                const date = t.pivot?.start_date || t.start_date;
                return formatDateArabic(date);
            }).join(' / ');
            const toDates = (row.teams || []).map((t: any) => {
                const date = t.pivot?.end_date || t.end_date;
                return formatDateArabic(date);
            }).join(' / ');
            const results = (row.teams || []).map((t: any) => t.pivot?.result).filter(Boolean);
            const resultText = results.length > 0 ? results.join(' / ') : 'لم ترصد';

            return [
                idx + 1,
                rank,
                name,
                policeNumber,
                subDept,
                teamNames,
                fromDates,
                toDates,
                resultText
            ];
        });

        const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Personnel Report');

        const filename = `تقرير_الأفراد_الحاصلين_على_${COURSE_TYPE_NAMES[type] || type}.xlsx`;
        XLSX.writeFile(wb, filename);
    }, [type, personnel]);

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
            title: 'من',
            data: 'teams',
            className: 'text-center font-bold text-blue-600',
            render: (teams: any[]) => {
                if (!teams || teams.length === 0) return '-';
                return teams.map(t => {
                    const date = t.pivot?.start_date || t.start_date;
                    return formatDateArabic(date);
                }).join(' / ');
            }
        },
        {
            title: 'إلى',
            data: 'teams',
            className: 'text-center font-bold text-red-600',
            render: (teams: any[]) => {
                if (!teams || teams.length === 0) return '-';
                return teams.map(t => {
                    const date = t.pivot?.end_date || t.end_date;
                    return formatDateArabic(date);
                }).join(' / ');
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
        ...(can('edit-teams') ? [{
            title: 'الإجراءات',
            data: 'id',
            className: 'text-center',
            orderable: false,
            render: (_: any, __: any, row: any) => {
                const teamId = row.teams?.[0]?.id; // Simplification: use first team
                if (!teamId) return '-';

                return `
                    <button 
                        class="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-200 transition-all shadow-sm" 
                        title="تعديل التواريخ"
                        data-action="edit-dates"
                        data-person-id="${row.id}"
                        data-team-id="${teamId}"
                    >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                `;
            }
        }] : [])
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
                                {selectedYear && ` (عام ${toArabicNumerals(selectedYear)})`}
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
                                    className="rounded-xl border-slate-200 gap-2 h-10 shadow-sm hover:bg-slate-50 transition-all"
                                >
                                    <ArrowRight className="w-4 h-4 rtl:rotate-0" />
                                    <span>العودة للفرق</span>
                                </Button>
                            </div>
                            <div className="flex items-center gap-2">
                                {availableYears && availableYears.length > 0 && (
                                    <Select 
                                        value={selectedYear?.toString() || 'all'} 
                                        onValueChange={handleYearChange}
                                    >
                                        <SelectTrigger className="w-[140px] bg-slate-100 border-slate-200 text-slate-700 rounded-2xl h-11 px-4 shadow-sm hover:bg-slate-200 transition-all focus:ring-blue-500">
                                            <div className="flex items-center gap-2 font-bold">
                                                <Calendar className="w-4 h-4 text-blue-600" />
                                                <SelectValue placeholder="اختر العام" />
                                            </div>
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl border-slate-200 shadow-xl" dir="rtl">
                                            <SelectItem value="all" className="font-bold">كل السنين</SelectItem>
                                            {availableYears.map(y => (
                                                <SelectItem key={y} value={y.toString()} className="font-bold">
                                                    عام {toArabicNumerals(y)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                                <Button
                                    variant="default"
                                    size="sm"
                                    className="bg-blue-600 hover:bg-blue-700 rounded-2xl gap-2 h-11 px-5 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                                    onClick={() => handleExcel()}
                                >
                                    <Download className="w-4 h-4" />
                                    <span>إكسيل</span>
                                </Button>
                                <Button
                                    variant="default"
                                    size="sm"
                                    className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-2xl gap-2 h-11 px-5 shadow-lg shadow-slate-500/20 transition-all active:scale-95"
                                    onClick={handlePrint}
                                >
                                    <Printer className="w-4 h-4" />
                                    <span>طباعة</span>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="mb-6 p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-dashed border-blue-200 dark:border-blue-800/50">
                            <div className="relative group w-full">
                                <Input
                                    type="text"
                                    placeholder="بحث فوري في الجدول (الاسم، الرقم، الدرجة...)"
                                    value={searchValue}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="h-12 md:h-14 text-lg pr-12 rounded-2xl border-slate-200 bg-white shadow-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 w-full transition-all"
                                />
                                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-blue-500 group-focus-within:text-blue-600 transition-colors" />
                                {searchValue && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleSearch('')}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                )}
                            </div>
                        </div>

                        <CustomDataTable
                            ref={tableRef}
                            data={personnel}
                            columns={tableColumns}
                            options={{
                                layout: {
                                    topStart: 'buttons',
                                },
                                buttons: ['excel', 'pdf'],
                                pageLength: 25,
                                order: [[5, 'desc']],
                                drawCallback: function () {
                                    const dtApi = (this as any).api();
                                    const tbody = dtApi.table().body();
                                    if (!tbody) return;

                                    const rows = dtApi.rows({ page: 'current' }).nodes();
                                    let lastDateValue: string | null = null;

                                    dtApi.rows({ page: 'current' }).every(function (this: any, rowIdx: number, tableLoop: number, rowLoop: number) {
                                        const rowData = this.data();
                                        const firstTeam = rowData.teams?.[0];
                                        const startDate = (firstTeam?.pivot?.start_date || firstTeam?.start_date || '').split(/[T ]/)[0];
                                        const endDate = (firstTeam?.pivot?.end_date || firstTeam?.end_date || '').split(/[T ]/)[0];
                                        const currentGroupKey = `${startDate}_${endDate}`;

                                        const rowNode = rows[rowLoop] as HTMLElement;
                                        if (lastDateValue !== null && currentGroupKey !== lastDateValue) {
                                            rowNode.querySelectorAll('td').forEach((td: any) => {
                                                td.style.setProperty('border-top', '5px solid #64748b', 'important');
                                            });
                                        } else {
                                            rowNode.querySelectorAll('td').forEach((td: any) => {
                                                td.style.borderTop = '';
                                            });
                                        }
                                        lastDateValue = currentGroupKey;
                                    });

                                    const searchTerm = searchRef.current;

                                    // 1. Cleanup
                                    tbody.querySelectorAll('span[data-hl="1"]').forEach((span: Element) => {
                                        const parent = span.parentNode;
                                        if (parent) {
                                            const textNode = document.createTextNode(span.textContent || '');
                                            parent.replaceChild(textNode, span);
                                            parent.normalize();
                                        }
                                    });

                                    // 2. Apply highlights
                                    if (!searchTerm || searchTerm.trim().length === 0) return;

                                    const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                    const regex = new RegExp(`(${escaped})`, 'gi');

                                    tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
                                        if (td.querySelector('button') || td.querySelector('svg')) return;

                                        const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
                                        const textNodes: Text[] = [];
                                        while (walker.nextNode()) {
                                            textNodes.push(walker.currentNode as Text);
                                        }

                                        textNodes.forEach((node) => {
                                            const text = node.textContent || '';
                                            regex.lastIndex = 0;
                                            if (!regex.test(text)) return;
                                            regex.lastIndex = 0;

                                            const span = document.createElement('span');
                                            span.setAttribute('data-hl', '1');
                                            span.innerHTML = text.replace(
                                                regex,
                                                '<mark class="bg-yellow-200 dark:bg-yellow-500/40 text-slate-900 dark:text-slate-100 rounded-sm px-0.5 font-bold shadow-sm">$1</mark>'
                                            );
                                            node.parentNode?.replaceChild(span, node);
                                        });
                                    });
                                }
                            } as any}
                            search={searchValue}
                        />
                    </CardContent>
                </Card>

                <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                    <DialogContent className="max-w-md rounded-[2rem] overflow-hidden border-none shadow-2xl p-0 flex flex-col" dir="rtl">
                        <div className="bg-gradient-to-l from-blue-600 to-blue-700 p-6 text-white text-right">
                            <DialogTitle className="text-2xl font-bold flex items-center justify-end gap-3">
                                تعديل تواريخ الفرد
                                <Edit2 className="w-6 h-6" />
                            </DialogTitle>
                            <DialogDescription className="text-blue-100 mt-1">
                                {selectedPerson?.rank?.title} / {selectedPerson?.name}
                            </DialogDescription>
                        </div>

                        <form onSubmit={handleUpdateDates} className="p-8 space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2 text-right">
                                    <Label className="font-bold">تاريخ البداية</Label>
                                    <MyDatePicker
                                        value={data.start_date}
                                        onChange={(date) => setData('start_date', date)}
                                    />
                                </div>
                                <div className="space-y-2 text-right">
                                    <Label className="font-bold">تاريخ الانتهاء</Label>
                                    <MyDatePicker
                                        value={data.end_date}
                                        onChange={(date) => setData('end_date', date)}
                                    />
                                </div>
                            </div>

                            <DialogFooter className="flex gap-3 sm:justify-start">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8"
                                >
                                    {processing ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="rounded-xl border-slate-200"
                                >
                                    إلغاء
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
}

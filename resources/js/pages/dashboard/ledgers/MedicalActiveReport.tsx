import { useState, useEffect, useCallback } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Activity, ClipboardList, Printer, Plus, Eye, ArrowRight, User, Pencil, Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import axios from 'axios';
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Props {
    ledger: any;
}

export default function MedicalActiveReport({ ledger }: Props) {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Edit states
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<any>(null);

    // Delete states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [entryIdToDelete, setEntryIdToDelete] = useState<number | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route('ledgers.medical-active-report-data'));
            if (response.data.success) {
                setData(response.data.data || []);
            }
        } catch (err) {
            console.error('Error fetching medical report:', err);
            toast.error('فشل تحميل بيانات التقرير');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async () => {
        if (!entryIdToDelete) return;
        try {
            const response = await axios.delete(`/api/ledgers/medical-decisions-ledger/entries/${entryIdToDelete}`);
            if (response.data.success) {
                toast.success('تم حذف القيد بنجاح');
                fetchData();
            }
        } catch (error) {
            toast.error('حدث خطأ أثناء الحذف');
        } finally {
            setDeleteDialogOpen(false);
            setEntryIdToDelete(null);
        }
    };

    const handlePrint = useCallback(() => {
        if (!data || data.length === 0) {
            toast.error('لا توجد بيانات للطباعة');
            return;
        }

        const reportTitle = 'كشف بأسماء الأفراد القائمين بقرارات طبية نشطة';
        const headers = ['م', 'الدرجة', 'الاسم', 'جهة العمل', 'التشخيص الطبي', 'تاريخ القرار', 'المدة', 'تاريخ التجديد'];

        const columnStyles: Record<string, string> = {
            'م': 'width: 40px;',
            'الدرجة': 'width: 90px;',
            'الاسم': 'min-width: 180px;',
            'جهة العمل': 'width: 120px;',
            'التشخيص الطبي': 'min-width: 180px;',
            'تاريخ القرار': 'width: 100px;',
            'المدة': 'width: 80px;',
            'تاريخ التجديد': 'width: 100px;'
        };

        const headerRow = headers.map(h => `<th style="border:1px solid #000;padding:10px;background:#f8f9fa;font-weight:bold;font-size:14px;text-align:center;${columnStyles[h] || ''}">${h}</th>`).join('');

        const bodyRows = data.map((row: any, idx: number) => {
            const durationArr = row.decisionDuration ? toArabicNumerals(String(row.decisionDuration)) + ' شهور' : 'ساري';

            return `<tr>
                <td style="border:1px solid #000;padding:8px;text-align:center;font-weight:bold;">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${row.person_rank || '-'}</td>
                <td style="border:1px solid #000;padding:8px;text-align:right;font-weight:bold;padding-right:10px;">${row.person_name || '-'}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${row.person_sub_dept || row.workUnit || '-'}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${row.commissionResult || '-'}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${formatDateArabic(row.lastDecisionDate) || '-'}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${durationArr}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;">${formatDateArabic(row.renewalDate) || 'قرار ساري'}</td>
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
                            body { font-family: 'Amiri', serif; padding: 20px; margin: 0; background-color: #fff; }
                            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 15px; }
                            .header h1 { margin: 0; font-size: 24px; font-weight: bold; }
                            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                            th, td { border: 1px solid #000; font-size: 13px; }
                            @media print {
                                @page { size: A4 landscape; margin: 1cm; }
                                body { padding: 0; }
                                .no-print { display: none; }
                            }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1>${reportTitle}</h1>
                        </div>
                        <table>
                            <thead><tr>${headerRow}</tr></thead>
                            <tbody>${bodyRows}</tbody>
                        </table>
                        <div style="margin-top: 30px; text-align: right; font-weight: bold;">
                            تحريراً في: ${formatDateArabic(new Date().toISOString().split('T')[0])}
                        </div>
                    </body>
                </html>
            `);
            printWindow.document.close();
            setTimeout(() => {
                printWindow.print();
            }, 500);
        }
    }, [data]);

    const tableColumns = [
        {
            title: 'م', data: null, className: 'text-center font-bold w-12',
            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1), orderable: false,
        },
        {
            title: 'الدرجة', data: 'person_rank', className: 'font-bold text-slate-700 dark:text-slate-300',
        },
        {
            title: 'الاسم', data: 'person_name', className: 'font-bold min-w-[200px]',
            render: (data: string, _type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-blue-600 hover:text-blue-800 cursor-pointer transition-colors font-bold" data-person-id="${row.person_id}">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.person_police_number)}</span>
                </div>`
        },
        {
            title: 'جهة العمل', data: 'person_sub_dept', className: 'text-center',
            render: (val: any, _type: any, row: any) => val || row.workUnit || '-'
        },
        {
            title: 'التشخيص الطبي', data: 'commissionResult', className: 'text-right min-w-[150px]',
        },
        {
            title: 'تاريخ القرار', data: 'lastDecisionDate', className: 'text-center',
            render: (val: any) => val ? `<span dir="rtl" class="inline-block">${toArabicNumerals(val)}</span>` : '-'
        },
        {
            title: 'المدة', data: 'decisionDuration', className: 'text-center',
            render: (val: any) => val ? `${toArabicNumerals(val)} شهر` : 'قرار ساري'
        },
        {
            title: 'تجديد القرار', data: 'renewalDate', className: 'text-center font-bold',
            render: (val: any) => val ? `<span dir="rtl" class="text-blue-600 inline-block">${toArabicNumerals(val)}</span>` : '<span class="text-green-600">قرار ساري</span>'
        },
        {
            title: 'الإجراءات', data: null, orderable: false, className: 'text-center',
            render: (_: any, __: any, row: any) => {
                const rowStr = JSON.stringify(row).replace(/"/g, '&quot;');
                return `
                <div class="flex items-center justify-center gap-1">
                    <button class="edit-entry-btn p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors" data-entry-row="${rowStr}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                    </button>
                    <button class="delete-entry-btn p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors" data-entry-id="${row.id}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                    </button>
                    <button class="view-person-btn p-1.5 rounded-lg hover:bg-slate-50 text-slate-600 transition-colors" data-person-id="${row.person_id}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </button>
                </div>
            `;
            }
        }
    ];

    useEffect(() => {
        const handleActionClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // Edit
            const editBtn = target.closest('.edit-entry-btn');
            if (editBtn) {
                const rowData = JSON.parse(editBtn.getAttribute('data-entry-row') || '{}');
                setSelectedEntry(rowData);
                setEditDialogOpen(true);
                return;
            }

            // Delete
            const deleteBtn = target.closest('.delete-entry-btn');
            if (deleteBtn) {
                setEntryIdToDelete(Number(deleteBtn.getAttribute('data-entry-id')));
                setDeleteDialogOpen(true);
                return;
            }

            // View Profile
            const viewBtn = target.closest('.view-person-btn');
            if (viewBtn) {
                const personId = viewBtn.getAttribute('data-person-id');
                router.visit(`/personnel/view/${personId}`);
                return;
            }

            // Name Click
            const personId = target.closest('[data-person-id]')?.getAttribute('data-person-id');
            if (personId && target.nodeName === 'SPAN') {
                router.visit(`/personnel/view/${personId}`);
            }
        };
        document.addEventListener('click', handleActionClick);
        return () => document.removeEventListener('click', handleActionClick);
    }, []);

    return (
        <DashboardLayout>
            <Head title="المعاملين بقرارات طبية" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="المعاملين بقرارات طبية نشطة"
                    description="عرض الأفراد الحاصلين على قرارات طبية (عمل خفيف - مرضى نفسيين) والقرار ساري في الوقت الحالي"
                />

                <Card className="border-0 shadow-xl bg-white dark:bg-slate-900/80 rounded-3xl overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600">
                                <Activity className="w-6 h-6" />
                            </div>
                            <div>
                                <CardTitle className="text-xl">دفتر الحالات النشطة</CardTitle>
                                <div className="mt-2 flex items-center gap-2">
                                    <span className="text-sm text-slate-500">إجمالي الحالات:</span>
                                    <Badge className="bg-blue-600 hover:bg-blue-600 text-white text-lg px-4 py-1 rounded-full shadow-lg transition-all transform hover:scale-105">
                                        {toArabicNumerals(data.length)} فرد
                                    </Badge>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" onClick={handlePrint} className="gap-2">
                                <Printer className="w-4 h-4" />
                                طباعة كشف
                            </Button>
                            <Button
                                onClick={() => router.visit(route('ledgers.view', { id: 'medical-decisions-ledger' }))}
                                className="bg-blue-600 hover:bg-blue-700 gap-2"
                            >
                                <ClipboardList className="w-4 h-4" />
                                الدفتر الكامل
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
                            <CustomDataTable
                                columns={tableColumns}
                                data={data}
                                options={{
                                    pageLength: 25,
                                    order: [[7, 'asc']] // Order by renewal date
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Edit Dialog */}
            {ledger && (
                <LedgerRegisterDialog
                    open={editDialogOpen}
                    ledger={ledger}
                    entry={selectedEntry}
                    entryIndex={selectedEntry?.id}
                    onClose={() => setEditDialogOpen(false)}
                    onRefresh={fetchData}
                />
            )}

            {/* Delete Confirmation */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            هذا الإجراء سيقوم بحذف القيد من الدفتر نهائياً.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">تأكيد الحذف</AlertDialogAction>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </DashboardLayout>
    );
}


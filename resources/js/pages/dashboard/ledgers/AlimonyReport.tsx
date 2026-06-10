import { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';
import {
    Banknote, Download, Printer, Plus, Eye, X, FileText, Users, Pencil, Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';

interface Props {
    ledger: any;
}

export default function AlimonyReport({ ledger }: Props) {
    const [personnel, setPersonnel] = useState<any[]>([]);
    const [fields, setFields] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Details modal
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState<any>(null);

    // Add/Edit entry dialog
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<any>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [entryIdToDelete, setEntryIdToDelete] = useState<number | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(route('reports.alimony.data'), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const data = await response.json();
            setPersonnel(data.personnel || []);
            setFields(data.fields || []);
            return data.personnel || [];
        } catch (err) {
            console.error('Error fetching report:', err);
            return [];
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const tableColumns = [
        {
            title: 'م', data: 'id', className: 'text-center font-bold w-12',
            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1), orderable: false,
        },
        {
            title: 'الدرجة', data: 'rank', className: 'text-center font-bold text-blue-800 dark:text-blue-300',
            render: (data: any) => data?.title || '-',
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
            title: 'الجهة', data: 'sub_department', className: 'text-center font-semibold',
            render: (data: any) => data?.name || '-',
        },
        {
            title: 'عدد النفقات', data: 'entries_count', className: 'text-center',
            render: (data: number, _type: any, row: any) => `
                <button class="alimony-count-btn inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold text-sm transition-all cursor-pointer border border-amber-200 hover:border-amber-300 shadow-sm" data-person-id="${row.id}">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    ${toArabicNumerals(data || 0)}
                </button>`,
        },
        {
            title: 'إجمالي التكلفة الشهرية', data: 'entries', className: 'text-center font-bold min-w-[140px]',
            render: (entries: any[]) => {
                const total = (entries || []).reduce((sum: number, e: any) => sum + (parseFloat(e.monthlyAmount) || 0), 0);
                if (total === 0) return '<span class="text-slate-400">-</span>';
                return `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-sm">${toArabicNumerals(total.toLocaleString())} جنيه</span>`;
            },
        },
    ];

    // Click handler for table actions
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // View person
            const nameSpan = target.closest('[data-action="view-name"]');
            if (nameSpan) {
                const personId = nameSpan.getAttribute('data-person-id');
                if (personId) router.visit(`/personnel/view/${personId}`);
                return;
            }

            // Count badge click -> show details modal
            const countBtn = target.closest('.alimony-count-btn');
            if (countBtn) {
                const personId = countBtn.getAttribute('data-person-id');
                if (personId) {
                    const person = personnel.find(p => String(p.id) === personId);
                    if (person) {
                        setSelectedPerson(person);
                        setDetailsOpen(true);
                    }
                }
            }
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [personnel]);

    // Action Handlers
    const handleEditEntry = (entry: any) => {
        setSelectedEntry(entry);
        setEditDialogOpen(true);
    };

    const handleDeleteEntry = (entryId: number) => {
        setEntryIdToDelete(entryId);
        setDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (!entryIdToDelete) return;

        try {
            const response = await axios.delete(route('ledgers.entries.delete', { id: 'alimony-ledger', entryIndex: entryIdToDelete }));
            if (response.data.success) {
                toast.success('تم حذف النفقة بنجاح');
                if (selectedPerson) {
                    const newPersonnel = await fetchData();
                    const updatedPerson = newPersonnel.find((p: any) => p.id === selectedPerson.id);
                    if (updatedPerson) {
                        setSelectedPerson(updatedPerson);
                    } else {
                        setDetailsOpen(false);
                    }
                } else {
                    await fetchData();
                }
            }
        } catch (err) {
            console.error('Error deleting entry:', err);
            toast.error('حدث خطأ أثناء حذف النفقة');
        } finally {
            setEntryIdToDelete(null);
            setDeleteDialogOpen(false);
        }
    };

    // CSV Export
    const getPersonTotal = (p: any) => (p.entries || []).reduce((sum: number, e: any) => sum + (parseFloat(e.monthlyAmount) || 0), 0);
    const grandTotal = personnel.reduce((sum, p) => sum + getPersonTotal(p), 0);

    const handleExportCsv = () => {
        const BOM = '\uFEFF';
        const headers = ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الجهة', 'عدد النفقات', 'إجمالي التكلفة الشهرية'];
        const header = headers.map(h => `"${h}"`).join(',');
        const rows = personnel.map((p, idx) => [
            idx + 1,
            p.rank?.title || '-',
            p.name || '-',
            p.police_number || '-',
            p.sub_department?.name || '-',
            p.entries_count || 0,
            getPersonTotal(p),
        ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
        const csv = BOM + [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'تقرير_نفقة_الأفراد.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    // Print
    const handlePrint = () => {
        const headers = ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الجهة', 'عدد النفقات', 'إجمالي التكلفة الشهرية'];
        const headerRow = headers.map(h => `<th style="border:1px solid #ccc;padding:8px;background:#f0f0f0;font-weight:bold">${h}</th>`).join('');
        const bodyRows = personnel.map((p, idx) =>
            `<tr>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.rank?.title || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.name || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(p.police_number || '-')}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.sub_department?.name || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(p.entries_count || 0)}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(getPersonTotal(p).toLocaleString())}</td>
            </tr>`
        ).join('');
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html dir="rtl">
                <head>
                    <title>تقرير نفقة الأفراد</title>
                    <style>
                        @media print { .no-print { display: none !important; } }
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 16px; border: 2px solid #000; }
                        th { border: 1px solid #000; padding: 8px; background: #f0f0f0; font-weight: bold; }
                        td { border: 1px solid #000; padding: 6px; text-align: center; }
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
                    <h2 style="text-align:center">تقرير نفقة الأفراد</h2>
                    <table>
                        <thead><tr>${headerRow}</tr></thead>
                        <tbody>${bodyRows}</tbody>
                    </table>
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 500);
        }
    };

    // Field label map for modal
    const fieldLabels: Record<string, string> = {};
    fields.forEach((f: any) => { fieldLabels[f.key] = f.label; });

    // Fields to show in modal (exclude fullName, rank, policeNumber since shown in header)
    const detailFields = fields.filter((f: any) => !['fullName', 'rank', 'policeNumber'].includes(f.key));

    return (
        <DashboardLayout>
            <Head title="تقرير نفقة الأفراد" />
            <div className="space-y-6 p-2 md:p-6" dir="rtl">
                <PageGradientHeader 
                    title="تقرير نفقة الأفراد" 
                    description="عرض جميع الأفراد المسجل لهم نفقات شرعية مع تفاصيل كل نفقة."
                    pageInfo={{
                        title: "تقرير النفقة الشرعية",
                        description: "تعرض هذه الصفحة تقريراً شاملاً بكافة النفقات الشرعية المسجلة للأفراد.",
                        sections: [
                            {
                                title: "الهدف من التقرير",
                                content: "متابعة المبالغ المستقطعة من الأفراد لصالح النفقات الشرعية وتواريخ استحقاقها."
                            },
                            {
                                title: "كيفية الاستخدام",
                                content: "يمكنك عرض النفقات الخاصة بكل فرد. يتم تجميع النفقات آلياً بناءً على السجلات المدخلة في دفاتر النفقات."
                            }
                        ],
                        tips: [
                            "يمكنك طباعة التقرير بالضغط على زر 'طباعة التقرير'.",
                            "البيانات المعروضة هنا تعتمد على القيود المسجلة في دفتر النفقات الشرعية، تأكد من تحديث الدفتر أولاً."
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white">تقرير نفقة الأفراد</h1>
                            <p className="text-amber-100 dark:text-amber-200">
                                عرض ومتابعة جميع النفقات الشرعية المسجلة على الأفراد مع إمكانية الإضافة والتصدير.
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Banknote className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
                    <div className="rounded-2xl p-5 bg-gradient-to-l from-amber-50 to-white dark:from-amber-900/20 dark:to-slate-800 border-2 border-amber-200 dark:border-amber-800">
                        <div className="flex items-center justify-between">
                            <span className="text-3xl font-black text-amber-700">{toArabicNumerals(personnel.length)}</span>
                            <Users className="w-8 h-8 text-amber-500 opacity-60" />
                        </div>
                        <p className="mt-2 font-bold text-sm text-amber-700">إجمالي الأفراد</p>
                    </div>
                    <div className="rounded-2xl p-5 bg-gradient-to-l from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-800 border-2 border-blue-200 dark:border-blue-800">
                        <div className="flex items-center justify-between">
                            <span className="text-3xl font-black text-blue-700">{toArabicNumerals(personnel.reduce((sum, p) => sum + (p.entries_count || 0), 0))}</span>
                            <FileText className="w-8 h-8 text-blue-500 opacity-60" />
                        </div>
                        <p className="mt-2 font-bold text-sm text-blue-700">إجمالي النفقات</p>
                    </div>

                    <div className="rounded-2xl p-5 bg-gradient-to-l from-green-50 to-white dark:from-green-900/20 dark:to-slate-800 border-2 border-green-200 dark:border-green-800 cursor-pointer hover:shadow-lg transition-all"
                        onClick={() => setAddDialogOpen(true)}>
                        <div className="flex items-center justify-between">
                            <span className="text-lg font-black text-green-700">إضافة نفقة جديدة</span>
                            <Plus className="w-8 h-8 text-green-500" />
                        </div>
                        <p className="mt-2 font-bold text-sm text-green-600">اضغط لتسجيل نفقة جديدة</p>
                    </div>
                </div>

                {/* Main Table */}
                <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-[2rem]">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-5 bg-gradient-to-l from-amber-50 to-white dark:from-amber-900/10 dark:to-slate-800">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CardTitle className="text-xl font-bold flex items-center gap-2 text-amber-800">
                                    <Banknote className="w-6 h-6" />
                                    تقرير النفقة
                                </CardTitle>
                                <Badge className="text-lg px-4 py-1 rounded-xl bg-amber-100 text-amber-800">
                                    {toArabicNumerals(personnel.length)} فرد
                                </Badge>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button variant="default" size="sm" className="rounded-xl gap-2 h-10 px-4 text-white bg-amber-600 hover:bg-amber-700"
                                    onClick={handleExportCsv}>
                                    <Download className="w-4 h-4" /><span>إكسيل</span>
                                </Button>
                                <Button variant="default" size="sm" className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 rounded-xl gap-2 h-10 px-4"
                                    onClick={handlePrint}>
                                    <Printer className="w-4 h-4" /><span>طباعة</span>
                                </Button>
                                <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700 rounded-xl gap-2 h-10 px-4 text-white"
                                    onClick={() => setAddDialogOpen(true)}>
                                    <Plus className="w-4 h-4" /><span>إضافة نفقة</span>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {loading ? (
                            <div className="text-center py-12 text-slate-400">
                                <div className="animate-spin w-8 h-8 border-4 border-amber-300 border-t-transparent rounded-full mx-auto mb-3"></div>
                                <p className="font-bold">جاري تحميل البيانات...</p>
                            </div>
                        ) : personnel.length > 0 ? (
                            <CustomDataTable
                                data={personnel}
                                columns={tableColumns}
                                options={{
                                    pageLength: 25,
                                    ordering: true,
                                    drawCallback: function (settings: any) {
                                        const api = this.api();
                                        api.column(0, { search: 'applied', order: 'applied' }).nodes().each(function (cell: HTMLElement, i: number) {
                                            cell.innerHTML = toArabicNumerals(i + 1);
                                        });
                                    }
                                } as any}
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                <Banknote className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                <p className="text-xl font-bold">لا يوجد أفراد مسجل لهم نفقات</p>
                                <p className="text-sm mt-2 opacity-60">يمكنك البدء بإضافة نفقة جديدة من الزر في الأعلى</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Details Modal */}
                <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                    <DialogContent aria-describedby={undefined} className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold flex items-center gap-3 text-amber-800">
                                <Banknote className="w-6 h-6" />
                                نفقات: {selectedPerson?.rank?.title} / {selectedPerson?.name}
                            </DialogTitle>
                            <DialogDescription className="sr-only">
                                تفاصيل النفقات الخاصة بالفرد المختار
                            </DialogDescription>
                        </DialogHeader>
                        {selectedPerson && (
                            <div className="space-y-4 mt-4">
                                {/* Person info bar */}
                                <div className="flex flex-wrap gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                    <Badge className="bg-blue-100 text-blue-800 px-3 py-1">الجهة: {selectedPerson.sub_department?.name || '-'}</Badge>
                                    <Badge className="bg-amber-100 text-amber-800 px-3 py-1">رقم الشرطة: {toArabicNumerals(selectedPerson.police_number)}</Badge>
                                    <Badge className="bg-green-100 text-green-800 px-3 py-1">عدد النفقات: {toArabicNumerals(selectedPerson.entries_count)}</Badge>
                                </div>

                                {/* Entries */}
                                <div className="space-y-3">
                                    {selectedPerson.entries?.map((entry: any, idx: number) => (
                                        <div key={entry.id} className="rounded-xl border border-amber-200 dark:border-amber-800 overflow-hidden">
                                            <div className="bg-gradient-to-l from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-900/10 px-4 py-2 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-bold text-amber-800">
                                                        مسلسل: {toArabicNumerals(entry.serialNumber || idx + 1)}
                                                    </span>
                                                    {entry.created_at && (
                                                        <span className="text-[10px] text-slate-500 bg-white/50 px-2 py-0.5 rounded-full">
                                                            تاريخ التسجيل: {formatDateArabic(entry.created_at)}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg"
                                                        onClick={() => handleEditEntry(entry)}
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                                                        onClick={() => handleDeleteEntry(entry.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {detailFields.map((field: any) => (
                                                    <div key={field.key} className={`flex items-start gap-2 ${field.key === 'beneficiaries' ? 'md:col-span-2' : ''}`}>
                                                        <span className="text-xs font-bold text-slate-500 min-w-[100px] shrink-0">{field.label}:</span>
                                                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                            {field.type === 'date' && entry[field.key]
                                                                ? formatDateArabic(entry[field.key])
                                                                : field.type === 'number' && entry[field.key] != null
                                                                    ? toArabicNumerals(entry[field.key])
                                                                    : entry[field.key] || '-'}
                                                        </span>
                                                    </div>
                                                ))}
                                                {entry.notes && (
                                                    <div className="md:col-span-2 flex items-start gap-2">
                                                        <span className="text-xs font-bold text-slate-500 min-w-[100px] shrink-0">ملاحظات:</span>
                                                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{entry.notes}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Add Entry Dialog - uses existing LedgerRegisterDialog */}
                <LedgerRegisterDialog
                    open={addDialogOpen}
                    ledger={ledger}
                    onClose={() => setAddDialogOpen(false)}
                    onRefresh={fetchData}
                    mode="create"
                />

                {/* Edit Entry Dialog */}
                <LedgerRegisterDialog
                    open={editDialogOpen}
                    ledger={ledger}
                    entry={selectedEntry}
                    entryIndex={selectedEntry?.id}
                    onClose={() => {
                        setEditDialogOpen(false);
                        setSelectedEntry(null);
                    }}
                    onRefresh={async () => {
                        const newPersonnel = await fetchData();
                        // Also update the person in the details modal if it's open
                        if (selectedPerson) {
                            const updatedPerson = newPersonnel.find((p: any) => p.id === selectedPerson.id);
                            if (updatedPerson) setSelectedPerson(updatedPerson);
                        }
                    }}
                    mode="create" // LedgerRegisterDialog uses mode="create" even for editing based on its logic unless mode="view"
                />

                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <AlertDialogContent dir="rtl">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-right">هل أنت متأكد من حذف هذه النفقة؟</AlertDialogTitle>
                            <AlertDialogDescription className="text-right">
                                لا يمكن التراجع عن هذا الإجراء وسيتم حذف البيانات بشكل نهائي.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-2">
                            <AlertDialogAction
                                onClick={confirmDelete}
                                className="bg-red-600 hover:bg-red-700 text-white"
                            >
                                نعم، احذف
                            </AlertDialogAction>
                            <AlertDialogCancel onClick={() => setEntryIdToDelete(null)}>
                                إلغاء
                            </AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}

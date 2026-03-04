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
    Stethoscope, Download, Printer, Plus, Eye, X, FileText, Users, Pencil, Trash2, Calendar, ClipboardList
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { toArabicNumerals } from '@/lib/utils';

interface Props {
    ledger: any;
}

export default function DiseaseReportingReport({ ledger }: Props) {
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
            const response = await fetch(route('ledgers.disease-reporting-report-data'), {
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
            title: 'الدرجة', data: 'rank', className: 'font-bold text-blue-800 dark:text-blue-300',
            render: (data: any) => data?.title || '-',
        },
        {
            title: 'الاسم', data: 'name', className: 'font-bold min-w-[200px]',
            render: (data: string, _type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.person_id_real}" data-action="view-name">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>`
        },
        {
            title: 'الجهة', data: 'sub_department', className: 'text-center font-semibold',
            render: (data: any) => data?.name || '-',
        },
        {
            title: 'التشخيص (الأخير)', data: 'medicalCommissionDiagnosis', className: 'text-center font-bold',
            render: (data: string) => data || '-',
        },
        {
            title: 'ت. الإبلاغ', data: 'diseaseReportingDate', className: 'text-center',
            render: (data: string) => data ? toArabicNumerals(data.split('-').reverse().join('-')) : '-',
        },
        {
            title: 'السجل', data: 'entries_count', className: 'text-center',
            render: (data: number, _type: any, row: any) => `
                <button class="history-count-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold text-sm transition-all cursor-pointer border border-blue-200 hover:border-blue-300 shadow-sm" data-person-id="${row.person_id_real}">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    ${toArabicNumerals(data || 0)} مرات
                </button>`,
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
            const countBtn = target.closest('.history-count-btn');
            if (countBtn) {
                const personId = countBtn.getAttribute('data-person-id');
                if (personId) {
                    const person = personnel.find(p => String(p.person_id_real) === personId);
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
            const response = await axios.delete(route('ledgers.entries.delete', { id: 'disease-reporting-ledger', entryIndex: entryIdToDelete }));
            if (response.data.success) {
                toast.success('تم حذف الإبلاغ بنجاح');
                if (selectedPerson) {
                    const newPersonnel = await fetchData();
                    const updatedPerson = newPersonnel.find((p: any) => p.person_id_real === selectedPerson.person_id_real);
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
            toast.error('حدث خطأ أثناء حذف الإبلاغ');
        } finally {
            setEntryIdToDelete(null);
            setDeleteDialogOpen(false);
        }
    };

    // CSV Export
    const handleExportCsv = () => {
        const BOM = '\uFEFF';
        const headers = ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الجهة', 'عدد الإبلاغات', 'أحدث تشخيص', 'تاريخ الإبلاغ الأخير'];
        const header = headers.map(h => `"${h}"`).join(',');
        const rows = personnel.map((p, idx) => [
            idx + 1,
            p.rank?.title || '-',
            p.name || '-',
            p.police_number || '-',
            p.sub_department?.name || '-',
            p.entries_count || 0,
            p.medicalCommissionDiagnosis || '-',
            p.diseaseReportingDate || '-',
        ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
        const csv = BOM + [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'تقرير_الإبلاغ_بالمرضى.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    // Print
    const handlePrint = () => {
        const headers = ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الجهة', 'عدد الإبلاغات', 'أحدث تشخيص', 'تاريخ الإبلاغ الأخير'];
        const headerRow = headers.map(h => `<th style="border:1px solid #ccc;padding:8px;background:#f0f0f0;font-weight:bold">${h}</th>`).join('');
        const bodyRows = personnel.map((p, idx) =>
            `<tr>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.rank?.title || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.name || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(p.police_number || '-')}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.sub_department?.name || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(p.entries_count || 0)}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.medicalCommissionDiagnosis || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${p.diseaseReportingDate ? toArabicNumerals(p.diseaseReportingDate.split('-').reverse().join('-')) : '-'}</td>
            </tr>`
        ).join('');
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`<html dir="rtl"><head><title>تقرير الإبلاغ بالمرضى</title></head><body style="font-family:Arial,sans-serif"><h2 style="text-align:center">تقرير الإبلاغ بالمرضى</h2><table style="width:100%;border-collapse:collapse;margin-top:16px"><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table></body></html>`);
            printWindow.document.close();
            printWindow.print();
        }
    };

    // Field label map for modal
    const fieldLabels: Record<string, string> = {};
    fields.forEach((f: any) => { fieldLabels[f.key] = f.label; });

    // Fields to show in modal (custom display)
    const detailFields = fields.filter((f: any) => !['fullName', 'rank', 'policeNumber', 'workUnit'].includes(f.key));

    return (
        <DashboardLayout>
            <Head title="تقرير الإبلاغ بالمرضى للأفراد" />
            <div className="space-y-6 p-2 md:p-6" dir="rtl">
                <PageGradientHeader title="تقرير الإبلاغ بالمرضى للأفراد" description="عرض متابعة الحالة الصحية للأفراد مع عداد لكل شخص.">
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white">تقرير الإبلاغ بالمرضى للأفراد</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                عرض ومتابعة جميع حالات الإبلاغ بالمرضى للأفراد مع تاريخ الحالة والتشخيص الأخير.
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Stethoscope className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
                    <div className="rounded-2xl p-5 bg-gradient-to-l from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-800 border-2 border-blue-200 dark:border-blue-800">
                        <div className="flex items-center justify-between">
                            <span className="text-3xl font-black text-blue-700">{toArabicNumerals(personnel.length)}</span>
                            <Users className="w-8 h-8 text-blue-500 opacity-60" />
                        </div>
                        <p className="mt-2 font-bold text-sm text-blue-700">إجمالي الأفراد</p>
                    </div>
                    <div className="rounded-2xl p-5 bg-gradient-to-l from-purple-50 to-white dark:from-purple-900/20 dark:to-slate-800 border-2 border-purple-200 dark:border-purple-800">
                        <div className="flex items-center justify-between">
                            <span className="text-3xl font-black text-purple-700">{toArabicNumerals(personnel.reduce((sum, p) => sum + (p.entries_count || 0), 0))}</span>
                            <ClipboardList className="w-8 h-8 text-purple-500 opacity-60" />
                        </div>
                        <p className="mt-2 font-bold text-sm text-purple-700">إجمالي الحالات</p>
                    </div>

                    <div className="rounded-2xl p-5 bg-gradient-to-l from-green-50 to-white dark:from-green-900/20 dark:to-slate-800 border-2 border-green-200 dark:border-green-800 cursor-pointer hover:shadow-lg transition-all"
                        onClick={() => setAddDialogOpen(true)}>
                        <div className="flex items-center justify-between">
                            <span className="text-lg font-black text-green-700">تسجيل بلاغ جديد</span>
                            <Plus className="w-8 h-8 text-green-500" />
                        </div>
                        <p className="mt-2 font-bold text-sm text-green-600">اضغط لفتح شاشة الإضافة</p>
                    </div>
                </div>

                {/* Main Table */}
                <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-[2rem]">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-5 bg-gradient-to-l from-blue-50 to-white dark:from-blue-900/10 dark:to-slate-800">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CardTitle className="text-xl font-bold flex items-center gap-2 text-blue-800">
                                    <Stethoscope className="w-6 h-6" />
                                    متابعة البلاغات المرضية
                                </CardTitle>
                                <Badge className="text-lg px-4 py-1 rounded-xl bg-blue-100 text-blue-800">
                                    {toArabicNumerals(personnel.length)} فرد
                                </Badge>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button variant="default" size="sm" className="rounded-xl gap-2 h-10 px-4 text-white bg-blue-600 hover:bg-blue-700"
                                    onClick={handleExportCsv}>
                                    <Download className="w-4 h-4" /><span>إكسيل</span>
                                </Button>
                                <Button variant="default" size="sm" className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 rounded-xl gap-2 h-10 px-4"
                                    onClick={handlePrint}>
                                    <Printer className="w-4 h-4" /><span>طباعة</span>
                                </Button>
                                <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700 rounded-xl gap-2 h-10 px-4 text-white"
                                    onClick={() => setAddDialogOpen(true)}>
                                    <Plus className="w-4 h-4" /><span>إضافة بلاغ</span>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {loading ? (
                            <div className="text-center py-12 text-slate-400">
                                <div className="animate-spin w-8 h-8 border-4 border-blue-300 border-t-transparent rounded-full mx-auto mb-3"></div>
                                <p className="font-bold">جاري تحميل البيانات...</p>
                            </div>
                        ) : personnel.length > 0 ? (
                            <CustomDataTable
                                data={personnel}
                                columns={tableColumns}
                                options={{ pageLength: 25, ordering: true } as any}
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                <Stethoscope className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                <p className="text-xl font-bold">لا يوجد حالات مسجلة حالياً</p>
                                <p className="text-sm mt-2 opacity-60">يمكنك البدء بإضافة قيد جديد من الزر في الأعلى</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Details Modal */}
                <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                    <DialogContent aria-describedby={undefined} className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold flex items-center gap-3 text-blue-800">
                                <Stethoscope className="w-6 h-6" />
                                سجل المرضى: {selectedPerson?.rank?.title} / {selectedPerson?.name}
                            </DialogTitle>
                            <DialogDescription className="sr-only">
                                تفاصيل الحالات المرضية السابقة للفرد
                            </DialogDescription>
                        </DialogHeader>
                        {selectedPerson && (
                            <div className="space-y-4 mt-4">
                                {/* Person info bar */}
                                <div className="flex flex-wrap gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                    <Badge className="bg-blue-100 text-blue-800 px-3 py-1">الجهة: {selectedPerson.sub_department?.name || '-'}</Badge>
                                    <Badge className="bg-amber-100 text-amber-800 px-3 py-1">رقم الشرطة: {toArabicNumerals(selectedPerson.police_number)}</Badge>
                                    <Badge className="bg-purple-100 text-purple-800 px-3 py-1">عدد المرات: {toArabicNumerals(selectedPerson.entries_count)}</Badge>
                                </div>

                                {/* Entries */}
                                <div className="space-y-3">
                                    {selectedPerson.all_entries?.map((entry: any, idx: number) => (
                                        <div key={entry.id} className={`rounded-xl border overflow-hidden ${idx === 0 ? 'border-blue-400 shadow-md ring-2 ring-blue-50' : 'border-slate-200 dark:border-slate-700'}`}>
                                            <div className={`${idx === 0 ? 'bg-gradient-to-l from-blue-50 to-blue-100 dark:from-blue-900/30' : 'bg-slate-50 dark:bg-slate-800/50'} px-4 py-2 flex items-center justify-between`}>
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-sm font-bold ${idx === 0 ? 'text-blue-800' : 'text-slate-600'}`}>
                                                        {idx === 0 ? 'الحالة الحالية (الأخيرة)' : `حالة سابقة (${toArabicNumerals(selectedPerson.entries_count - idx)})`}
                                                    </span>
                                                    {entry.diseaseReportingDate && (
                                                        <span className="text-[10px] text-slate-500 bg-white/50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                            <Calendar className="w-3 h-3" />
                                                            تاريخ الإبلاغ: {toArabicNumerals(entry.diseaseReportingDate.split('-').reverse().join('-'))}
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
                                                    <div key={field.key} className={`flex items-start gap-2 ${['medicalCommissionDiagnosis', 'followUpResult', 'lightWork'].includes(field.key) ? 'md:col-span-2' : ''}`}>
                                                        <span className="text-xs font-bold text-slate-500 min-w-[120px] shrink-0">{field.label}:</span>
                                                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                            {field.type === 'date' && entry[field.key]
                                                                ? toArabicNumerals(entry[field.key].split('-').reverse().join('-'))
                                                                : field.type === 'number' && entry[field.key] != null
                                                                    ? toArabicNumerals(entry[field.key])
                                                                    : entry[field.key] || '-'}
                                                        </span>
                                                    </div>
                                                ))}
                                                {entry.notes && (
                                                    <div className="md:col-span-2 flex items-start gap-2 border-t pt-2 mt-1">
                                                        <span className="text-xs font-bold text-slate-500 min-w-[120px] shrink-0">ملاحظات:</span>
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

                {/* Add Entry Dialog */}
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
                        if (selectedPerson) {
                            const updatedPerson = newPersonnel.find((p: any) => p.person_id_real === selectedPerson.person_id_real);
                            if (updatedPerson) setSelectedPerson(updatedPerson);
                        }
                    }}
                    mode="create"
                />

                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <AlertDialogContent dir="rtl">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-right">هل أنت متأكد من حذف هذا البلاغ؟</AlertDialogTitle>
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

import { useState, useEffect, useCallback } from 'react';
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
import { toArabicNumerals, formatDateArabic, formatDateForInput } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { CheckCircle2, History, RotateCw, Archive as ArchiveIcon, Search } from 'lucide-react';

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

    // Note dialog
    const [noteDialogOpen, setNoteDialogOpen] = useState(false);
    const [selectedNoteText, setSelectedNoteText] = useState("");

    // Tabs and counts
    const [currentTab, setCurrentTab] = useState(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            return params.get('tab') || 'active';
        }
        return 'active';
    });

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const tab = urlParams.get('tab');
            if (tab && tab !== currentTab) {
                setCurrentTab(tab);
            }
        }
    }, [window.location.search]);

    const handleTabChange = useCallback((value: string) => {
        if (value === currentTab) return;
        setCurrentTab(value);

        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.set('tab', value);
            window.history.pushState(window.history.state, '', url.toString());
        }
    }, [currentTab]);

    useEffect(() => {
        const handlePopState = () => {
            if (typeof window !== 'undefined') {
                const urlParams = new URLSearchParams(window.location.search);
                const tab = urlParams.get('tab') || 'active';
                if (tab !== currentTab) {
                    setCurrentTab(tab);
                    fetchData(tab);
                }
            }
        };
        if (typeof window !== 'undefined') {
            window.addEventListener('popstate', handlePopState);
            return () => window.removeEventListener('popstate', handlePopState);
        }
    }, [currentTab]);
    const [counts, setCounts] = useState({ active: 0, archive: 0, total: 0 });

    // Archive dialog
    const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
    const [archivingEntryId, setArchivingEntryId] = useState<number | null>(null);

    const fetchData = async (status = currentTab) => {
        setLoading(true);
        try {
            const response = await fetch(route('reports.disease.data', { status }), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const data = await response.json();
            setPersonnel(data.personnel || []);
            setFields(data.fields || []);
            setCounts(data.counts || { active: 0, archive: 0, total: 0 });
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
                    <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.person_id_real}" data-action="view-name">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>`
        },
        {
            title: 'الجهة', data: 'sub_department', className: 'text-center font-semibold',
            render: (data: any) => data?.name || '-',
        },
        {
            title: 'تاريخ الإبلاغ', data: 'diseaseReportingDate', className: 'text-center font-bold text-blue-700',
            render: (data: string) => formatDateArabic(data),
        },
        {
            title: 'التشخيص', data: 'medicalCommissionDiagnosis', className: 'text-center font-bold',
            render: (data: string) => data || '-',
        },
        {
            title: 'تاريخ العودة', data: 'returnToWorkDate', className: 'text-center font-bold text-emerald-700',
            render: (data: string) => formatDateArabic(data),
        },
        {
            title: 'السجل', data: 'entries_count', className: 'text-center',
            render: (data: number, _type: any, row: any) => `
                <button class="history-count-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold text-sm transition-all cursor-pointer border border-blue-200 hover:border-blue-300 shadow-sm" data-person-id="${row.person_id_real}">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    ${toArabicNumerals(data || 0)} مرات
                </button>`,
        },
        {
            title: 'الإجراءات', data: null, orderable: false, className: 'text-center w-24',
            render: (_: any, __: any, row: any) => {
                const entryStr = JSON.stringify(row).replace(/'/g, "&apos;");
                return `
                <div class="flex items-center justify-center gap-1">
                    <button class="main-edit-btn p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all cursor-pointer" 
                        data-entry='${entryStr}' 
                        title="تعديل أحدث بلاغ">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                    </button>
                    ${currentTab === 'active' ? `
                    <button class="main-archive-btn p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all cursor-pointer" 
                        data-entry-id="${row.latest_entry_id}" 
                        title="أرشفة البلاغ">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>
                    </button>
                    ` : `
                    <button class="main-unarchive-btn p-2 text-orange-600 hover:bg-orange-50 rounded-xl transition-all cursor-pointer" 
                        data-entry-id="${row.latest_entry_id}" 
                        title="إلغاء أرشفة البلاغ">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
                    </button>
                    `}
                    <button class="main-delete-btn p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer" 
                        data-entry-id="${row.latest_entry_id}" 
                        title="حذف أحدث بلاغ">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                    </button>
                </div>`;
            }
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
                return;
            }

            // Edit history entry from dialog table
            const historyEditBtn = target.closest('.history-edit-btn');
            if (historyEditBtn) {
                const entryData = historyEditBtn.getAttribute('data-entry');
                if (entryData) {
                    try {
                        const entry = JSON.parse(entryData.replace(/&apos;/g, "'"));
                        handleEditEntry(entry);
                    } catch (err) {
                        console.error('Failed to parse entry data', err);
                    }
                }
                return;
            }

            // Delete history entry from dialog table
            const historyDeleteBtn = target.closest('.history-delete-btn');
            if (historyDeleteBtn) {
                const entryId = historyDeleteBtn.getAttribute('data-entry-id');
                if (entryId) {
                    handleDeleteEntry(parseInt(entryId));
                }
                return;
            }

            // View full note dialog
            const noteIcon = target.closest('[data-action="view-note"]');
            if (noteIcon) {
                const note = noteIcon.getAttribute('data-note');
                if (note) {
                    setSelectedNoteText(note);
                    setNoteDialogOpen(true);
                }
                return;
            }

            // Main Table Edit
            const mainEditBtn = target.closest('.main-edit-btn');
            if (mainEditBtn) {
                const entryData = mainEditBtn.getAttribute('data-entry');
                if (entryData) {
                    try {
                        const entry = JSON.parse(entryData.replace(/&apos;/g, "'"));
                        handleEditEntry(entry);
                    } catch (err) {
                        console.error('Failed to parse main entry data', err);
                    }
                }
                return;
            }

            // Main Table Delete
            const mainDeleteBtn = target.closest('.main-delete-btn');
            if (mainDeleteBtn) {
                const entryId = mainDeleteBtn.getAttribute('data-entry-id');
                if (entryId) {
                    handleDeleteEntry(parseInt(entryId));
                }
                return;
            }

            // Main Table Archive
            const mainArchiveBtn = target.closest('.main-archive-btn');
            if (mainArchiveBtn) {
                const entryId = mainArchiveBtn.getAttribute('data-entry-id');
                if (entryId) {
                    setArchivingEntryId(parseInt(entryId));
                    setArchiveDialogOpen(true);
                }
                return;
            }

            // Main Table Unarchive
            const mainUnarchiveBtn = target.closest('.main-unarchive-btn');
            if (mainUnarchiveBtn) {
                const entryId = mainUnarchiveBtn.getAttribute('data-entry-id');
                if (entryId) {
                    handleUnarchive(parseInt(entryId));
                }
                return;
            }
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [personnel, selectedPerson, currentTab]);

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

    const handleArchive = async () => {
        if (!archivingEntryId) return;
        const today = formatDateForInput(new Date());

        try {
            const res = await axios.get(route('ledgers.entries.show', { id: 'disease-reporting-ledger', entryId: archivingEntryId }));
            if (res.data) {
                const entryData = res.data;
                const valuesMap: any = {};
                // returnToWorkDate is the field key that makes it archived if it's past
                valuesMap['returnToWorkDate'] = today;

                const putData = {
                    personId: entryData.personId,
                    notes: entryData.notes,
                    is_archived: true,
                    ...valuesMap
                };

                await axios.put(route('ledgers.entries.update', { id: 'disease-reporting-ledger', entryIndex: archivingEntryId }), putData);
                toast.success('تم أرشفة البلاغ بنجاح');
                await fetchData();
                setArchiveDialogOpen(false);
                setArchivingEntryId(null);
            }
        } catch (err) {
            console.error('Failed to archive', err);
            toast.error('فشل أرشفة البلاغ');
        }
    };

    const handleUnarchive = async (entryId: number) => {
        try {
            const res = await axios.get(route('ledgers.entries.show', { id: 'disease-reporting-ledger', entryId }));
            if (res.data) {
                const entryData = res.data;
                // To unarchive, we clear returnToWorkDate and set is_archived to false
                const putData = {
                    personId: entryData.personId,
                    notes: entryData.notes,
                    is_archived: false,
                    returnToWorkDate: null
                };

                await axios.put(route('ledgers.entries.update', { id: 'disease-reporting-ledger', entryIndex: entryId }), putData);
                toast.success('تم إلغاء أرشفة البلاغ بنجاح');
                await fetchData();
            }
        } catch (err) {
            console.error('Failed to unarchive', err);
            toast.error('فشل إلغاء أرشفة البلاغ');
        }
    };

    // CSV Export
    const handleExportCsv = () => {
        const BOM = '\uFEFF';
        const headers = ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الجهة', 'عدد الإبلاغات', 'أحدث تشخيص', 'تاريخ العودة', 'تاريخ الإبلاغ الأخير'];
        const header = headers.map(h => `"${h}"`).join(',');
        const rows = personnel.map((p, idx) => [
            idx + 1,
            p.rank?.title || '-',
            p.name || '-',
            p.police_number || '-',
            p.sub_department?.name || '-',
            p.entries_count || 0,
            p.medicalCommissionDiagnosis || '-',
            p.returnToWorkDate || '-',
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
        const bodyRows = personnel.map((p, idx) =>
            `<tr>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${p.rank?.title || '-'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:900; font-size:15px; padding-right:8px; white-space:nowrap">${p.name || '-'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${toArabicNumerals(p.police_number || '-')}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${p.sub_department?.name || '-'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${toArabicNumerals(p.entries_count || 0)}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${p.medicalCommissionDiagnosis || '-'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${formatDateArabic(p.returnToWorkDate)}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px">${formatDateArabic(p.diseaseReportingDate)}</td>
            </tr>`
        ).join('');
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html dir="rtl">
                <head>
                    <title>تقرير الإبلاغ بالمرضى</title>
                    <style>
                        @page { size: A4 landscape; margin: 10mm; }
                        @media print { .no-print { display: none !important; } }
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
                    <h2>تقرير الإبلاغ بالمرضى للأفراد</h2>
                    <table dir="rtl">
                        <thead>
                            <tr>
                                <th style="width:4%">م</th>
                                <th style="width:10%">الدرجة</th>
                                <th style="width:20%">الاسم</th>
                                <th style="width:10%">رقم الشرطة</th>
                                <th style="width:12%">الجهة</th>
                                <th style="width:8%">عدد البلاغات</th>
                                <th style="width:14%">أحدث تشخيص</th>
                                <th style="width:11%">تاريخ العودة</th>
                                <th style="width:11%">تاريخ الإبلاغ</th>
                            </tr>
                        </thead>
                        <tbody>${bodyRows}</tbody>
                    </table>
                    <div style="margin-top: 25px; text-align: right; font-size: 14px; font-weight: bold;">
                        <p>تحريراً في: ${formatDateArabic(new Date())}</p>
                    </div>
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

    // Fields to show in modal (custom display)
    const detailFields = fields.filter((f: any) => !['fullName', 'rank', 'policeNumber', 'workUnit'].includes(f.key));

    return (
        <DashboardLayout>
            <Head title="تقرير الإبلاغ بالمرضى للأفراد" />
            <div className="space-y-6 p-2 md:p-6" dir="rtl">
                <PageGradientHeader 
                    title="تقرير الإبلاغ بالمرضى للأفراد" 
                    description="عرض متابعة الحالة الصحية للأفراد مع عداد لكل شخص."
                    pageInfo={{
                        title: "تقرير الإبلاغ بالمرضى",
                        description: "توفر هذه الصفحة متابعة دقيقة للإجازات المرضية والإبلاغ بالمرضى لجميع الأفراد.",
                        sections: [
                            {
                                title: "محتويات التقرير",
                                content: "يتم عرض أسماء الأفراد مع تفاصيل آخر إبلاغ مرضي لهم وإجمالي عدد مرات الإبلاغ."
                            },
                            {
                                title: "التصفية والفلاتر",
                                content: "يمكنك فلترة التقرير حسب حالة الإبلاغ (الكل، أكثر من 3 إبلاغات، المريض حالياً، عاد للعمل)."
                            }
                        ],
                        tips: [
                            "الأفراد الذين تجاوزوا 3 إبلاغات مرضية سيتم إبرازهم في الفلتر المخصص للمتابعة والتدقيق.",
                            "يمكنك النقر على اسم الفرد للذهاب إلى ملفه الشخصي ومراجعة كامل تفاصيل حالته الطبية."
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white">تقرير الإبلاغ بالمرضى للأفراد</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                عرض ومتابعة جميع حالات الإبلاغ بالمرضى للأفراد مع تاريخ الحالة والتشخيص.
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Stethoscope className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>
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
                        <Tabs value={currentTab} onValueChange={(v) => { handleTabChange(v); fetchData(v); }} dir="rtl" className="w-full">
                            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-6">
                                <TabsList className="bg-slate-100 dark:bg-slate-900/50 p-1 h-14 rounded-2xl border border-slate-200 dark:border-slate-800">
                                    <TabsTrigger
                                        value="active"
                                        className={cn(
                                            "rounded-xl px-8 h-12 font-bold transition-all gap-2",
                                            "data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
                                        )}
                                    >
                                        <CheckCircle2 className="w-4 h-4" />
                                        البلاغات السارية
                                        <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-xl text-base mr-1 font-mono font-black">
                                            {toArabicNumerals(counts.active)}
                                        </span>
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="archive"
                                        className={cn(
                                            "rounded-xl px-8 h-12 font-bold transition-all gap-2",
                                            "data-[state=active]:bg-white data-[state=active]:text-slate-600 data-[state=active]:shadow-sm"
                                        )}
                                    >
                                        <History className="w-4 h-4" />
                                        الأرشيف
                                        <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-xl text-base mr-1 font-mono font-black">
                                            {toArabicNumerals(counts.archive)}
                                        </span>
                                    </TabsTrigger>
                                </TabsList>

                                <div className="flex items-center gap-3 w-full md:w-auto">
                                    <div className="relative flex-1 md:w-80 group">
                                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <Search className="w-5 h-5" />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="ابحث في المسجلين..."
                                            className="w-full pr-12 pl-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 transition-all text-slate-700 dark:text-slate-200 outline-none h-12"
                                        />
                                    </div>

                                    <Button
                                        onClick={() => router.visit(route('ledgers.view', ledger.id))}
                                        variant="outline"
                                        className="border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-6 rounded-xl h-12 flex items-center gap-2 shadow-sm transition-all font-bold whitespace-nowrap"
                                    >
                                        <ClipboardList className="w-5 h-5" />
                                        الدفتر كامل
                                    </Button>
                                </div>
                            </div>

                            <TabsContent value="active" className="mt-0 focus-visible:outline-none">
                                {loading ? (
                                    <div className="text-center py-12 text-slate-400">
                                        <div className="animate-spin w-8 h-8 border-4 border-blue-300 border-t-transparent rounded-full mx-auto mb-3"></div>
                                        <p className="font-bold">جاري تحميل البيانات...</p>
                                    </div>
                                ) : personnel.length > 0 ? (
                                    <CustomDataTable
                                        data={personnel}
                                        columns={tableColumns}
                                        options={{
                                            pageLength: 25,
                                            ordering: true,
                                            scrollX: true,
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
                                        <Stethoscope className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                        <p className="text-xl font-bold">لا يوجد حالات سارية حالياً</p>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="archive" className="mt-0 focus-visible:outline-none">
                                {loading ? (
                                    <div className="text-center py-12 text-slate-400">
                                        <div className="animate-spin w-8 h-8 border-4 border-blue-300 border-t-transparent rounded-full mx-auto mb-3"></div>
                                        <p className="font-bold">جاري تحميل البيانات...</p>
                                    </div>
                                ) : personnel.length > 0 ? (
                                    <CustomDataTable
                                        data={personnel}
                                        columns={tableColumns}
                                        options={{
                                            pageLength: 25,
                                            ordering: true,
                                            scrollX: true,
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
                                        <History className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                        <p className="text-xl font-bold">لا يوجد حالات في الأرشيف</p>
                                    </div>
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>

                </Card>

                {/* Details Modal */}
                <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                    <DialogContent
                        aria-describedby={undefined}
                        className="w-full max-h-[96vh] overflow-hidden flex flex-col p-0 rounded-3xl shadow-2xl border-none"
                        style={{ maxWidth: '80vw', width: '80vw' }}
                        dir="rtl"
                    >
                        <DialogHeader className="p-8 pb-5 border-b bg-white/50 backdrop-blur-xl sticky top-0 z-20">
                            <DialogTitle className="text-xl font-bold flex items-center gap-3 text-blue-800">
                                <Stethoscope className="w-6 h-6" />
                                سجل المرضى: {selectedPerson?.rank?.title} / {selectedPerson?.name}
                            </DialogTitle>
                            <DialogDescription className="sr-only">
                                تفاصيل الحالات المرضية السابقة للفرد
                            </DialogDescription>
                        </DialogHeader>

                        {selectedPerson && (
                            <div className="flex-1 overflow-y-auto p-6 pt-2 space-y-8 bg-slate-50/10">
                                {/* Person info bar */}
                                <div className="grid grid-cols-3 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">الجهة</span>
                                        <span className="text-sm font-bold text-blue-700">{selectedPerson.sub_department?.name || '-'}</span>
                                    </div>
                                    <div className="flex flex-col gap-1 border-r pr-4 border-slate-100">
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">رقم الشرطة</span>
                                        <span className="text-sm font-bold text-amber-700">{toArabicNumerals(selectedPerson.police_number)}</span>
                                    </div>
                                    <div className="flex flex-col gap-1 border-r pr-4 border-slate-100">
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">إجمالي الحالات</span>
                                        <span className="text-sm font-bold text-purple-700">{toArabicNumerals(selectedPerson.entries_count)} حالة مسجلة</span>
                                    </div>
                                </div>

                                {/* Entries - Single DataTable for History */}
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6">
                                    <CustomDataTable
                                        data={selectedPerson.all_entries || []}
                                        columns={[
                                            {
                                                title: 'م',
                                                data: null,
                                                className: 'text-center font-bold w-12 bg-slate-50/50',
                                                render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(selectedPerson.entries_count - meta.row),
                                                orderable: false,
                                            },
                                            {
                                                title: 'التشخيص / العرض على القومسيون',
                                                data: 'medicalCommissionDiagnosis',
                                                className: 'text-center min-w-[250px] font-semibold text-slate-800',
                                                render: (data: string) => data || '-',
                                            },
                                            {
                                                title: 'نتيجة المتابعة',
                                                data: 'followUpResult',
                                                className: 'text-center min-w-[200px] text-slate-600',
                                                render: (data: string) => data || '-',
                                            },
                                            {
                                                title: 'العمل الخفيف',
                                                data: 'lightWork',
                                                className: 'text-center min-w-[130px]',
                                                render: (data: string) => data || '-',
                                            },
                                            {
                                                title: 'تاريخ النتيجة',
                                                data: 'medicalDecisionDate',
                                                className: 'text-center min-w-[110px]',
                                                render: (data: string) => formatDateArabic(data),
                                            },
                                            {
                                                title: 'تاريخ الإبلاغ',
                                                data: 'diseaseReportingDate',
                                                className: 'text-center font-bold min-w-[120px] text-blue-700',
                                                render: (data: string) => formatDateArabic(data),
                                            },
                                            {
                                                title: 'تاريخ العودة',
                                                data: 'returnToWorkDate',
                                                className: 'text-center min-w-[110px]',
                                                render: (data: string) => formatDateArabic(data),
                                            },
                                            {
                                                title: 'ملاحظات',
                                                data: 'notes',
                                                className: 'text-center w-16',
                                                render: (data: string) => data ? `
                                                    <div class="flex items-center justify-center">
                                                        <button 
                                                            class="p-2 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all cursor-pointer border border-amber-100/50 shadow-sm"
                                                            data-action="view-note"
                                                            data-note="${data.replace(/"/g, '&quot;')}"
                                                            title="عرض الملاحظات"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                                                        </button>
                                                    </div>
                                                ` : '<span class="text-slate-300">-</span>',
                                            },
                                            {
                                                title: 'الإجراءات',
                                                data: null,
                                                className: 'text-center w-[120px]',
                                                orderable: false,
                                                render: (_: any, __: any, row: any) => `
                                                    <div class="flex items-center justify-center gap-1">
                                                        <button class="history-edit-btn p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all" data-entry='${JSON.stringify(row).replace(/'/g, "&apos;")}'>
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                                                        </button>
                                                        <button class="history-delete-btn p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all" data-entry-id="${row.id}">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                                                        </button>
                                                    </div>
                                                `
                                            }
                                        ]}
                                        options={{
                                            pageLength: 10,
                                            searching: false,
                                            lengthChange: false,
                                            info: true,
                                            scrollY: '500px',
                                            scrollCollapse: true,
                                            ordering: false,
                                        } as any}
                                    />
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

                {/* Notes Dialog */}
                <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
                    <DialogContent className="max-w-md rounded-3xl" dir="rtl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-amber-700">
                                <FileText className="w-5 h-5" />
                                تفاصيل الملاحظات
                            </DialogTitle>
                        </DialogHeader>
                        <div className="p-4 bg-amber-50/30 rounded-2xl border border-amber-100 mt-2">
                            <p className="text-slate-700 leading-relaxed font-medium whitespace-pre-wrap text-right">
                                {selectedNoteText}
                            </p>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <Button variant="outline" onClick={() => setNoteDialogOpen(false)} className="rounded-xl px-6 border-slate-200">
                                إغلاق
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
                <AlertDialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
                    <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                        <AlertDialogHeader className="text-right">
                            <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">أرشفة البلاغ (العودة للعمل)</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">هل أنت متأكد من أرشفة هذا البلاغ؟ سيتم تسجيل تاريخ العودة للعمل بتاريخ اليوم.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                            <AlertDialogAction onClick={handleArchive} className="bg-slate-600 hover:bg-slate-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-slate-500/20 transition-all text-base">نعم، أرشفة</AlertDialogAction>
                            <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base">تراجع</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}

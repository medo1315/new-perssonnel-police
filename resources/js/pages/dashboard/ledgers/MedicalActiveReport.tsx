import { useState, useEffect, useCallback } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { BulkActionsBar } from '@/components/bulk-actions/BulkActionsBar';
import { BulkConfirmDialog } from '@/components/bulk-actions/BulkConfirmDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Activity, ClipboardList, Printer, Plus, Eye, ArrowRight, User, Pencil, Trash2, Archive, History, RotateCcw, CheckCircle, Search, FileText, Stethoscope, X
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import axios from 'axios';
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';
import { usePermissions } from '@/hooks/usePermissions';
import { useBulkSelection } from '@/hooks/useBulkSelection';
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

type BulkActionType = 'archive' | 'restore';

export default function MedicalActiveReport({ ledger }: Props) {
    const { can } = usePermissions();
    const canBulkEdit = can('edit-ledger-entries');
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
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
                }
            }
        };
        if (typeof window !== 'undefined') {
            window.addEventListener('popstate', handlePopState);
            return () => window.removeEventListener('popstate', handlePopState);
        }
    }, [currentTab]);
    const [counts, setCounts] = useState({ active: 0, archive: 0, total: 0 });
    const [selectedPerson, setSelectedPerson] = useState<any>(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    // Edit states
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<any>(null);

    // Delete states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [entryIdToDelete, setEntryIdToDelete] = useState<number | null>(null);

    // Search states
    const [searchTerm, setSearchTerm] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
    const [pendingBulkAction, setPendingBulkAction] = useState<BulkActionType | null>(null);
    const [bulkProcessing, setBulkProcessing] = useState(false);
    const [reasonOpen, setReasonOpen] = useState(false);
    const [currentReason, setCurrentReason] = useState('');
    const bulkSelection = useBulkSelection<any>({
        rowId: (row) => row.latest_entry_id,
        resetDeps: [currentTab, searchQuery],
    });

    const fetchData = async (status = currentTab, search = searchQuery) => {
        setLoading(true);
        try {
            const response = await axios.get(route('reports.medical.data'), {
                params: { status, search }
            });
            if (response.data.success) {
                setData(response.data.data || []);
                if (response.data.counts) {
                    setCounts(response.data.counts);
                }
                return response.data.data || [];
            }
        } catch (err) {
            console.error('Error fetching medical report:', err);
            toast.error('فشل تحميل بيانات التقرير');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchQuery(searchTerm);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        fetchData(currentTab, searchQuery);
    }, [currentTab, searchQuery]);

    const handleDelete = async () => {
        if (!entryIdToDelete) return;
        try {
            const response = await axios.delete(route('ledgers.entries.delete', { id: 'medical-decisions-ledger', entryIndex: entryIdToDelete }));
            if (response.data.success) {
                toast.success('تم حذف القيد بنجاح');
                const newData = await fetchData();
                if (selectedPerson) {
                    const updated = newData.find((p: any) => p.person_id_real === selectedPerson.person_id_real);
                    if (updated) setSelectedPerson(updated);
                    else setDetailsOpen(false);
                }
            }
        } catch (error) {
            toast.error('حدث خطأ أثناء الحذف');
        } finally {
            setDeleteDialogOpen(false);
            setEntryIdToDelete(null);
        }
    };

    const handleArchiveToggle = async (entryId: number, archive: boolean) => {
        try {
            const response = await axios.put(route('ledgers.entries.update', { id: 'medical-decisions-ledger', entryIndex: entryId }), {
                is_archived: archive
            });
            if (response.data.success) {
                toast.success(archive ? 'تم نقل القيد للأرشيف' : 'تم استعادة القيد');
                const newData = await fetchData();
                if (selectedPerson) {
                    const updated = newData.find((p: any) => p.person_id_real === selectedPerson.person_id_real);
                    if (updated) setSelectedPerson(updated);
                }
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء العملية');
        }
    };

    const openBulkDialog = (action: BulkActionType) => {
        if (bulkSelection.selectedCount === 0) {
            toast.error('اختر سجلاً واحداً على الأقل');
            return;
        }

        setPendingBulkAction(action);
        setBulkDialogOpen(true);
    };

    const handleBulkArchiveToggle = async () => {
        if (!pendingBulkAction) return;
        const entryIds = bulkSelection.selectedNumberIds;
        if (entryIds.length === 0) return;

        setBulkProcessing(true);
        try {
            const response = await axios.post(route('ledgers.entries.bulk-archive', { id: 'medical-decisions-ledger' }), {
                entry_ids: entryIds,
                archive: pendingBulkAction === 'archive',
            });

            if (response.data?.success) {
                toast.success(response.data?.message || 'تم تنفيذ العملية بنجاح');
                bulkSelection.clearSelection();
                setBulkDialogOpen(false);
                await fetchData();
            } else {
                toast.error(response.data?.message || 'فشل تنفيذ العملية');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء تنفيذ العملية');
        } finally {
            setBulkProcessing(false);
        }
    };

    const handlePrint = useCallback(() => {
        if (!data || data.length === 0) {
            toast.error('لا توجد بيانات للطباعة');
            return;
        }

        const reportTitle = 'كشف بأسماء الأفراد القائمين بقرارات طبية نشطة';
        const headers = ['م', 'الدرجة', 'الاسم', 'جهة العمل', 'التشخيص الطبي', 'القرار', 'تاريخ القرار', 'المدة', 'تاريخ التجديد', 'الملاحظات'];

        const columnStyles: Record<string, string> = {
            'م': 'width: 40px;',
            'الدرجة': 'width: 90px;',
            'الاسم': 'min-width: 180px;',
            'جهة العمل': 'width: 120px;',
            'التشخيص الطبي': 'min-width: 150px;',
            'القرار': 'min-width: 150px;',
            'تاريخ القرار': 'width: 100px;',
            'المدة': 'width: 80px;',
            'تاريخ التجديد': 'width: 100px;',
            'الملاحظات': 'min-width: 150px;'
        };

        const headerRow = headers.map(h => `<th style="border:1px solid #000;padding:6px 2px;background:#f1f5f9;font-weight:900;font-size:11pt;text-align:center;${columnStyles[h] || ''}">${h}</th>`).join('');

        const bodyRows = data.map((row: any, idx: number) => {
            const rank = row.rank?.title || row.person_rank || '-';
            const name = row.name || row.person_name || '-';
            const subDept = row.sub_department?.name || row.person_sub_dept || '-';
            const durationArr = row.decisionDuration ? toArabicNumerals(String(row.decisionDuration)) + ' شهور' : 'ساري';

            let renewalDateText = row.renewalDate ? formatDateArabic(row.renewalDate) : 'قرار ساري';
            let renewalDateStyle = '';

            if (row.renewalDate) {
                const date = new Date(row.renewalDate);
                if (!isNaN(date.getTime())) {
                    const now = new Date();
                    now.setHours(0, 0, 0, 0);
                    const target = new Date(date);
                    target.setHours(0, 0, 0, 0);
                    const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    if (diffDays <= 5) {
                        renewalDateStyle = 'color: #dc2626; font-weight: bold;';
                    }
                }
            }

            return `<tr>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px">${rank}</td>
                <td style="border:1px solid #000;padding:4px;text-align:right;font-weight:bold;font-size:15px;padding-right:6px;white-space:nowrap">${name}</td>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px">${subDept}</td>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px">${row.commissionResult || '-'}</td>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px">${row.decision || '-'}</td>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px">${row.lastDecisionDate ? formatDateArabic(row.lastDecisionDate) : '-'}</td>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px">${durationArr}</td>
                <td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px;${renewalDateStyle}">${renewalDateText}</td>
                <td style="border:1px solid #000;padding:4px;text-align:right;font-weight:bold;font-size:15px;padding-right:6px">${row.notes || '-'}</td>
            </tr>`;
        }).join('');

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html dir="rtl">
                    <head>
                        <title>${reportTitle}</title>
                        <style>
                            @page { size: landscape; margin: 8mm; }
                            @media print {
                                .no-print { display: none !important; }
                                body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                                table { border: 2px solid #000 !important; }
                                th { background: #f1f5f9 !important; -webkit-print-color-adjust: exact; }
                            }
                            body { font-family: 'Arial', 'Cairo', sans-serif; padding: 15px; background: white; color: black; }
                            .header { text-align: center; margin-bottom: 20px; }
                            .header h1 { margin: 0; font-size: 18pt; font-weight: 900; }
                            table { width: 100%; border-collapse: collapse; border: 2px solid #000; table-layout: fixed; }
                            th { border: 1px solid #000; background: #f1f5f9; padding: 6px 2px; font-weight: 900; font-size: 11pt; text-align: center; }
                            td { border: 1px solid #000; padding: 4px 2px; vertical-align: middle; word-wrap: break-word; overflow-wrap: break-word; }
                            p { margin: 0; }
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
                        <div class="header">
                            <div style="display: flex; justify-content: center; align-items: center; direction: rtl;">
                                <h1 style="text-decoration: none;">${reportTitle}</h1>
                            </div>
                        </div>
                        <table>
                            <thead><tr>${headerRow}</tr></thead>
                            <tbody>${bodyRows}</tbody>
                        </table>
                        <div style="margin-top: 30px; text-align: right; font-weight: bold;">
                            تحريراً في: ${formatDateArabic(new Date())}
                        </div>
                    </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
            }, 500);
        }
    }, [data]);

    const tableColumns = [
        ...(canBulkEdit ? [bulkSelection.selectionColumn] : []),
        {
            title: 'م', data: null, className: 'text-center font-bold w-12',
            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1), orderable: false,
        },
        {
            title: 'الدرجة', data: 'rank', className: 'font-bold text-slate-700 dark:text-slate-300',
            render: (val: any) => val?.title || '-'
        },
        {
            title: 'الاسم', data: 'name', className: 'font-bold min-w-[200px]',
            render: (data: string, _type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-blue-600 hover:text-blue-800 cursor-pointer transition-colors font-bold" data-person-id="${row.person_id_real}">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>`
        },
        {
            title: 'جهة العمل', data: 'sub_department', className: 'text-center',
            render: (val: any) => val?.name || '-'
        },
        {
            title: 'التشخيص', data: 'commissionResult', className: 'text-right min-w-[150px]',
        },
        {
            title: 'القرار', data: 'decision', className: 'text-center',
            render: (data: any) => {
                if (!data) return '<span class="text-slate-300"></span>';
                return `
                    <button 
                        type="button"
                        class="view-reason-btn inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 hover:bg-indigo-200 text-indigo-600 transition-colors shadow-sm"
                        data-reason="${encodeURIComponent(data)}"
                        title="القرار: ${data}"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
                        </svg>
                    </button>
                `;
            }
        },
        {
            title: 'تاريخ القرار', data: 'lastDecisionDate', className: 'text-center',
            render: (val: any) => formatDateArabic(val)
        },
        {
            title: 'تجديد القرار', data: 'renewalDate', className: 'text-center font-bold',
            render: (val: any) => {
                if (!val) return '<span class="text-green-600">قرار ساري</span>';
                
                const date = new Date(val);
                let colorClass = 'text-blue-600';
                
                if (!isNaN(date.getTime())) {
                    const now = new Date();
                    now.setHours(0, 0, 0, 0);
                    const target = new Date(date);
                    target.setHours(0, 0, 0, 0);
                    const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    if (diffDays <= 5) {
                        colorClass = 'text-red-600';
                    }
                }
                
                return `<span class="${colorClass} inline-block font-bold">${formatDateArabic(val)}</span>`;
            }
        },
        {
            title: 'الملاحظات', data: 'notes', className: 'text-center',
            render: (data: any) => {
                if (!data) return '<span class="text-slate-300">-</span>';
                return `
                    <button 
                        type="button"
                        class="view-reason-btn inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shadow-sm"
                        data-reason="${encodeURIComponent(data)}"
                        title="الملاحظات: ${data}"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                        </svg>
                    </button>
                `;
            }
        },
        {
            title: 'السجل',
            data: 'entries_count',
            className: 'text-center',
            render: (data: number, _type: any, row: any) => `
                <button class="history-count-btn px-3 py-1 bg-purple-50 text-purple-700 border border-purple-100 rounded-full font-bold hover:bg-purple-100 transition-all cursor-pointer" data-person-id="${row.person_id_real}">
                    ${toArabicNumerals(data)} قيد
                </button>
            `
        },
        {
            title: 'الإجراءات', data: null, orderable: false, className: 'text-center',
            render: (_: any, __: any, row: any) => {
                return `
                <div class="flex items-center justify-center gap-1">
                    ${row.is_archived_actual ? `
                    <button class="unarchive-entry-btn p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition-colors" data-entry-id="${row.latest_entry_id}" title="استعادة">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                    </button>
                    ` : `
                    <button class="archive-entry-btn p-1.5 rounded-lg hover:bg-amber-50 text-amber-600 transition-colors" data-entry-id="${row.latest_entry_id}" title="أرشفة">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>
                    </button>
                    `}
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

            // Archive
            const archiveBtn = target.closest('.archive-entry-btn');
            if (archiveBtn) {
                handleArchiveToggle(Number(archiveBtn.getAttribute('data-entry-id')), true);
                return;
            }

            // Unarchive
            const unarchiveBtn = target.closest('.unarchive-entry-btn');
            if (unarchiveBtn) {
                handleArchiveToggle(Number(unarchiveBtn.getAttribute('data-entry-id')), false);
                return;
            }

            // View Reason
            const viewReasonBtn = target.closest('.view-reason-btn');
            if (viewReasonBtn) {
                const reason = viewReasonBtn.getAttribute('data-reason');
                if (reason) {
                    setCurrentReason(decodeURIComponent(reason));
                    setReasonOpen(true);
                }
                return;
            }

            // View Profile
            const viewBtn = target.closest('.view-person-btn');
            if (viewBtn) {
                const personId = viewBtn.getAttribute('data-person-id');
                router.visit(`/personnel/view/${personId}`);
                return;
            }

            // History Count Click
            const countBtn = target.closest('.history-count-btn');
            if (countBtn) {
                const personId = countBtn.getAttribute('data-person-id');
                const person = data.find(p => String(p.person_id_real) === personId);
                if (person) {
                    setSelectedPerson(person);
                    setDetailsOpen(true);
                }
                return;
            }

            // History Edit from modal
            const historyEditBtn = target.closest('.history-edit-btn');
            if (historyEditBtn) {
                const entryData = JSON.parse(historyEditBtn.getAttribute('data-entry') || '{}');
                setSelectedEntry(entryData);
                setEditDialogOpen(true);
                return;
            }

            // History Delete from modal
            const historyDeleteBtn = target.closest('.history-delete-btn');
            if (historyDeleteBtn) {
                setEntryIdToDelete(Number(historyDeleteBtn.getAttribute('data-entry-id')));
                setDeleteDialogOpen(true);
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
    }, [data, selectedPerson]);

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
                            {can('add-ledger-entries') && (
                                <Button
                                    onClick={() => setRegisterDialogOpen(true)}
                                    className="bg-green-600 hover:bg-green-700 gap-2 shadow-sm transition-all active:scale-95"
                                >
                                    <Plus className="w-4 h-4" />
                                    إضافة قيد
                                </Button>
                            )}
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
                        <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
                                <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl h-auto">
                                    <TabsTrigger
                                        value="active"
                                        className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-blue-600 data-[state=active]:shadow-sm transition-all flex items-center gap-2"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        ساري
                                        <Badge variant="secondary" className="mr-2 bg-blue-50 text-blue-600 border-none px-2 h-5">
                                            {toArabicNumerals(counts.active)}
                                        </Badge>
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="archive"
                                        className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-amber-600 data-[state=active]:shadow-sm transition-all flex items-center gap-2"
                                    >
                                        <Archive className="w-4 h-4" />
                                        الأرشيف
                                        <Badge variant="secondary" className="mr-2 bg-amber-50 text-amber-600 border-none px-2 h-5">
                                            {toArabicNumerals(counts.archive)}
                                        </Badge>
                                    </TabsTrigger>
                                </TabsList>

                                <div className="relative w-full md:w-80">
                                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="text"
                                        className="w-full h-11 pr-10 pl-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
                                        placeholder="ابحث بالاسم أو رقم الشرطة..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                    {searchTerm && (
                                        <button
                                            onClick={() => setSearchTerm('')}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
                                        >
                                            <X className="w-3.5 h-3.5 text-slate-400" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {canBulkEdit && (
                                <BulkActionsBar
                                    selectedCount={bulkSelection.selectedCount}
                                    onClear={bulkSelection.clearSelection}
                                    onSelectAll={() => bulkSelection.selectIds(data.map((row) => row.latest_entry_id))}
                                    selectAllLabel="تحديد كل نتائج الفلترة"
                                    actions={[
                                        {
                                            key: currentTab === 'active' ? 'archive' : 'restore',
                                            label: currentTab === 'active' ? 'أرشفة المحدد' : 'استعادة المحدد',
                                            icon: currentTab === 'active' ? <Archive className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />,
                                            variant: 'secondary',
                                            onClick: () => openBulkDialog(currentTab === 'active' ? 'archive' : 'restore'),
                                        },
                                    ]}
                                />
                            )}

                            <TabsContent value="active" className="mt-0">
                                <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
                                    <CustomDataTable
                                        columns={tableColumns}
                                        data={data}
                                        onDraw={bulkSelection.syncSelectionControls}
                                        options={{
                                            pageLength: 25,
                                            searching: false,
                                            order: [[canBulkEdit ? 8 : 7, 'asc']], // Order by renewal date
                                            drawCallback: function (settings: any) {
                                                const api = this.api();
                                                api.column(0, { search: 'applied', order: 'applied' }).nodes().each(function (cell: HTMLElement, i: number) {
                                                    cell.innerHTML = toArabicNumerals(i + 1);
                                                });
                                            }
                                        }}
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value="archive" className="mt-0">
                                <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
                                    <CustomDataTable
                                        columns={tableColumns}
                                        data={data}
                                        onDraw={bulkSelection.syncSelectionControls}
                                        options={{
                                            pageLength: 25,
                                            searching: false,
                                            order: [[canBulkEdit ? 8 : 7, 'desc']], // Order by renewal date
                                            drawCallback: function (settings: any) {
                                                const api = this.api();
                                                api.column(0, { search: 'applied', order: 'applied' }).nodes().each(function (cell: HTMLElement, i: number) {
                                                    cell.innerHTML = toArabicNumerals(i + 1);
                                                });
                                            }
                                        }}
                                    />
                                </div>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>

            {/* History Details Modal */}
            <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                <DialogContent
                    className="w-full max-h-[96vh] overflow-hidden flex flex-col p-0 rounded-3xl shadow-2xl border-none"
                    style={{ maxWidth: '85vw', width: '85vw' }}
                    dir="rtl"
                >
                    <DialogHeader className="p-8 pb-5 border-b bg-white dark:bg-slate-900 sticky top-0 z-20">
                        <DialogTitle className="text-xl font-bold flex items-center gap-3 text-blue-800 dark:text-blue-400">
                            <Activity className="w-6 h-6" />
                            سجل القرارات الطبية: {selectedPerson?.rank?.title} / {selectedPerson?.name}
                        </DialogTitle>
                        <DialogDescription className="sr-only">
                            تفاصيل القرارات الطبية السابقة للفرد
                        </DialogDescription>
                    </DialogHeader>

                    {selectedPerson && (
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 dark:bg-slate-950/50">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Card className="p-4 flex items-center gap-4 bg-white dark:bg-slate-900 border-none shadow-sm">
                                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase">الرقم العسكري</p>
                                        <p className="font-bold text-slate-700 dark:text-slate-200">{toArabicNumerals(selectedPerson.police_number)}</p>
                                    </div>
                                </Card>
                                <Card className="p-4 flex items-center gap-4 bg-white dark:bg-slate-900 border-none shadow-sm">
                                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-2xl">
                                        <ArrowRight className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase">جهة العمل</p>
                                        <p className="font-bold text-slate-700 dark:text-slate-200">{selectedPerson.sub_department?.name || '-'}</p>
                                    </div>
                                </Card>
                                <Card className="p-4 flex items-center gap-4 bg-white dark:bg-slate-900 border-none shadow-sm">
                                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-2xl">
                                        <ClipboardList className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase">إجمالي الحالات</p>
                                        <p className="font-bold text-slate-700 dark:text-slate-200">{toArabicNumerals(selectedPerson.entries_count)} قرار مسجل</p>
                                    </div>
                                </Card>
                            </div>

                            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-xl">
                                <CustomDataTable
                                    data={selectedPerson.all_entries || []}
                                    columns={[
                                        {
                                            title: 'م', data: null, className: 'text-center font-bold w-12',
                                            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(selectedPerson.entries_count - meta.row),
                                        },
                                        {
                                            title: 'التشخيص / نتيجة القومسيون', data: 'commissionResult', className: 'text-right min-w-[150px]',
                                        },
                                        {
                                            title: 'القرار', data: 'decision', className: 'text-center',
                                            render: (data: any) => {
                                                if (!data) return '-';
                                                return `
                                                    <button 
                                                        type="button"
                                                        class="view-reason-btn inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-100 hover:bg-indigo-200 text-indigo-600 transition-colors shadow-sm"
                                                        data-reason="${encodeURIComponent(data)}"
                                                        title="القرار: ${data}"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                                            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
                                                        </svg>
                                                    </button>
                                                `;
                                            }
                                        },
                                        {
                                            title: 'تاريخ القرار', data: 'lastDecisionDate', className: 'text-center',
                                            render: (val: any) => formatDateArabic(val)
                                        },
                                        {
                                            title: 'المدة', data: 'decisionDuration', className: 'text-center',
                                            render: (val: any) => val ? `${toArabicNumerals(val)} شهر` : 'قرار ساري'
                                        },
                                        {
                                            title: 'تجديد القرار', data: 'renewalDate', className: 'text-center font-bold',
                                            render: (val: any) => {
                                                if (!val) return '<span class="text-green-600">قرار ساري</span>';
                                                
                                                const date = new Date(val);
                                                let colorClass = 'text-blue-600';
                                                
                                                if (!isNaN(date.getTime())) {
                                                    const now = new Date();
                                                    now.setHours(0, 0, 0, 0);
                                                    const target = new Date(date);
                                                    target.setHours(0, 0, 0, 0);
                                                    const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                                                    if (diffDays <= 5) {
                                                        colorClass = 'text-red-600';
                                                    }
                                                }
                                                
                                                return `<span class="${colorClass}">${formatDateArabic(val)}</span>`;
                                            }
                                        },
                                        {
                                            title: 'الرقم الصادر', data: 'serialNumber', className: 'text-center',
                                        },
                                        {
                                            title: 'الملاحظات', data: 'notes', className: 'text-center',
                                            render: (data: any) => {
                                                if (!data) return '-';
                                                return `
                                                    <button 
                                                        type="button"
                                                        class="view-reason-btn inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shadow-sm"
                                                        data-reason="${encodeURIComponent(data)}"
                                                        title="الملاحظات: ${data}"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                                                        </svg>
                                                    </button>
                                                `;
                                            }
                                        },
                                        {
                                            title: 'الحالة', data: null, className: 'text-center',
                                            render: (_: any, __: any, row: any) => {
                                                if (row.is_archived) return '<span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold">مؤرشف</span>';
                                                return '<span class="px-2 py-0.5 bg-green-100 text-green-700 rounded text-[10px] font-bold">ساري</span>';
                                            }
                                        },
                                        {
                                            title: 'الإجراءات', data: null, orderable: false, className: 'text-center',
                                            render: (_: any, __: any, row: any) => `
                                                <div class="flex items-center justify-center gap-1">
                                                    <button class="history-edit-btn p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors" data-entry='${JSON.stringify(row)}'>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                                                    </button>
                                                    <button class="history-delete-btn p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors" data-entry-id="${row.id}">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                                                    </button>
                                                </div>
                                            `
                                        }
                                    ]}
                                    options={{
                                        pageLength: 5,
                                        searching: false,
                                        lengthChange: false,
                                        ordering: false,
                                    } as any}
                                />
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            {ledger && (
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
                        const newData = await fetchData();
                        if (selectedPerson) {
                            const updated = newData.find((p: any) => p.person_id_real === selectedPerson.person_id_real);
                            if (updated) setSelectedPerson(updated);
                        }
                    }}
                />
            )}

            {/* Register Dialog */}
            {ledger && (
                <LedgerRegisterDialog
                    open={registerDialogOpen}
                    ledger={ledger}
                    onClose={() => setRegisterDialogOpen(false)}
                    onRefresh={fetchData}
                />
            )}

            {/* Delete Confirmation */}
            <BulkConfirmDialog
                open={bulkDialogOpen}
                onOpenChange={setBulkDialogOpen}
                title={pendingBulkAction === 'archive' ? 'تأكيد أرشفة القرارات المحددة' : 'تأكيد استعادة القرارات المحددة'}
                description={`سيتم ${pendingBulkAction === 'archive' ? 'أرشفة' : 'استعادة'} ${toArabicNumerals(bulkSelection.selectedCount)} قرار طبي.`}
                confirmLabel={pendingBulkAction === 'archive' ? 'أرشفة المحدد' : 'استعادة المحدد'}
                processing={bulkProcessing}
                onConfirm={handleBulkArchiveToggle}
            />

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            هذا الإجراء سيقوم بحذف القرار من سجل الفرد نهائياً.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">تأكيد الحذف</AlertDialogAction>
                        <AlertDialogCancel onClick={() => setEntryIdToDelete(null)}>إلغاء</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Reason Display Dialog */}
            <Dialog open={reasonOpen} onOpenChange={setReasonOpen}>
                <DialogContent className="max-w-md rounded-2xl p-6 shadow-2xl border-none" dir="rtl">
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-xl font-bold flex items-center gap-2 text-indigo-700">
                            <FileText className="w-5 h-5" />
                            تفاصيل القرار
                        </DialogTitle>
                    </DialogHeader>
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap font-medium">
                            {currentReason}
                        </p>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <Button onClick={() => setReasonOpen(false)} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8">
                            إغلاق
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import kfrawyImg from '@/assets/kfrawy.png';
import { CustomDataTable } from '@/components/ui/data-table';
import { BulkActionsBar } from '@/components/bulk-actions/BulkActionsBar';
import { BulkConfirmDialog } from '@/components/bulk-actions/BulkConfirmDialog';
import { CheckCircle2, History, Plus, Search, ShieldAlert, Archive, Printer, RotateCw, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toArabicNumerals, formatDateArabic, formatDateForInput } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { useBulkSelection } from '@/hooks/useBulkSelection';
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import { LedgerRegisterDialog } from '@/pages/dashboard/ledgers/components/LedgerRegisterDialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { router } from '@inertiajs/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface LedgerEntry {
    id: number;
    personId: number;
    fullName: string;
    rank: string;
    policeNumber: string;
    banDate: string;
    banReason: string;
    duration: string;
    liftDate: string;
    notes: string;
}

interface WeaponsBanManagementProps {
    type: 'medical' | 'criminal' | 'political';
    onRefreshCounts?: () => void;
    print_settings?: Partial<import('@/types').Department>;
}

type BulkActionType = 'archive' | 'restore' | 'delete';

export function WeaponsBanManagement({ type, onRefreshCounts, print_settings }: WeaponsBanManagementProps) {
    const { can } = usePermissions();
    const canAdd = can('add-ledger-entries');
    const canEdit = can('edit-ledger-entries');
    const canDelete = can('delete-ledger-entries');
    const canBulkActions = canEdit || canDelete;

    const [ledgerId, setLedgerId] = useState<string | null>(null);
    const [ledgerName, setLedgerName] = useState<string>('');
    const [ledger, setLedger] = useState<any>(null);
    const [counts, setCounts] = useState({ active: 0, archive: 0, total: 0 });
    const [currentTab, setCurrentTab] = useState('active');

    const [editingEntry, setEditingEntry] = useState<any>(null);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [ledgerRegisterOpen, setLedgerRegisterOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [currentNotes, setCurrentNotes] = useState('');
    const [reasonDialogOpen, setReasonDialogOpen] = useState(false);
    const [currentReason, setCurrentReason] = useState('');
    const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
    const [archivingEntryId, setArchivingEntryId] = useState<string | null>(null);
    const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
    const [pendingBulkAction, setPendingBulkAction] = useState<BulkActionType | null>(null);
    const [bulkProcessing, setBulkProcessing] = useState(false);
    const [selectAllLoading, setSelectAllLoading] = useState(false);
    const bulkSelection = useBulkSelection<LedgerEntry>({ resetDeps: [ledgerId, currentTab] });

    const tableRef = useRef<any>(null);

    const idMap = {
        medical: 'weapons-ban-medical-ledger',
        criminal: 'weapons-ban-criminal-ledger',
        political: 'weapons-ban-political-ledger'
    };

    const nameMap = {
        medical: 'منع سلاح طبي',
        criminal: 'منع سلاح جنائي',
        political: 'منع سلاح سياسي'
    };

    useEffect(() => {
        const id = idMap[type];
        setLedgerId(id);
        setLedgerName(nameMap[type]);

        axios.get(`/api/ledgers/${id}/definition`)
            .then(res => {
                if (res.data.success) {
                    setLedger(res.data.ledger);
                }
            })
            .catch(err => console.error('Failed to fetch ledger definition', err));
    }, [type]);

    const fetchCounts = useCallback(() => {
        if (!ledgerId) return;
        axios.get(`/api/ledgers/${ledgerId}/status-counts`)
            .then(res => setCounts(res.data))
            .catch(err => console.error('Failed to fetch counts', err));
    }, [ledgerId]);

    useEffect(() => {
        fetchCounts();
    }, [fetchCounts]);

    const handleDelete = useCallback(() => {
        if (!selectedEntryId || !ledgerId) return;
        axios.delete(`/api/ledgers/${ledgerId}/entries/${selectedEntryId}`)
            .then(response => {
                if (response.data?.success) {
                    tableRef.current?.getApi?.()?.ajax.reload(null, false);
                    fetchCounts();
                    onRefreshCounts?.();
                    toast.success(response.data?.message || 'تم حذف السجل بنجاح');
                } else {
                    toast.error(response.data?.message || 'فشل حذف السجل');
                }
            })
            .catch(() => toast.error('حدث خطأ أثناء الاتصال بالسيرفر'))
            .finally(() => setDeleteDialogOpen(false));
    }, [selectedEntryId, ledgerId, fetchCounts, onRefreshCounts]);

    const handleCloseDialog = useCallback(() => {
        setLedgerRegisterOpen(false);
        setEditingEntry(null);
        setEditingIndex(null);
        tableRef.current?.getApi?.()?.ajax.reload(null, false);
        fetchCounts();
        onRefreshCounts?.();
    }, [fetchCounts, onRefreshCounts]);

    const handleArchive = useCallback(() => {
        if (!archivingEntryId || !ledgerId) return;

        axios.put(`/api/ledgers/${ledgerId}/entries/${archivingEntryId}`, { is_archived: true })
            .then(() => {
                toast.success('تم أرشفة القيد بنجاح');
                tableRef.current?.getApi?.()?.ajax.reload(null, false);
                fetchCounts();
                onRefreshCounts?.();
                setArchiveDialogOpen(false);
                setArchivingEntryId(null);
            })
            .catch(() => toast.error('فشل أرشفة القيد'));
    }, [archivingEntryId, ledgerId, fetchCounts, onRefreshCounts]);

    const handleSelectAllMatching = useCallback(async () => {
        if (!ledgerId) return;

        setSelectAllLoading(true);
        try {
            const api = tableRef.current?.getApi?.();
            const searchValue = api?.search?.() || '';
            const params = new URLSearchParams({
                status: currentTab,
                length: '-1',
            });
            if (searchValue) params.set('search[value]', searchValue);

            const response = await axios.get(`/api/ledgers/${ledgerId}/entries?${params.toString()}`);
            const rows = response.data?.data || [];
            bulkSelection.selectIds(rows.map((row: LedgerEntry) => row.id));
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'فشل تحديد كل النتائج المطابقة');
        } finally {
            setSelectAllLoading(false);
        }
    }, [bulkSelection, currentTab, ledgerId]);

    const openBulkDialog = useCallback((action: BulkActionType) => {
        if (bulkSelection.selectedCount === 0) {
            toast.error('اختر سجلاً واحداً على الأقل');
            return;
        }

        setPendingBulkAction(action);
        setBulkDialogOpen(true);
    }, [bulkSelection.selectedCount]);

    const handleBulkAction = useCallback(async () => {
        if (!ledgerId || !pendingBulkAction) return;
        const entryIds = bulkSelection.selectedNumberIds;
        if (entryIds.length === 0) return;

        setBulkProcessing(true);
        try {
            const endpoint = pendingBulkAction === 'delete'
                ? `/api/ledgers/${ledgerId}/entries/bulk-delete`
                : `/api/ledgers/${ledgerId}/entries/bulk-archive`;
            const payload = pendingBulkAction === 'delete'
                ? { entry_ids: entryIds }
                : { entry_ids: entryIds, archive: pendingBulkAction === 'archive' };

            const response = await axios.post(endpoint, payload);
            if (response.data?.success) {
                toast.success(response.data?.message || 'تم تنفيذ العملية بنجاح');
                bulkSelection.clearSelection();
                tableRef.current?.getApi?.()?.ajax.reload(null, false);
                fetchCounts();
                onRefreshCounts?.();
                setBulkDialogOpen(false);
            } else {
                toast.error(response.data?.message || 'فشل تنفيذ العملية');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء تنفيذ العملية');
        } finally {
            setBulkProcessing(false);
        }
    }, [bulkSelection, fetchCounts, ledgerId, onRefreshCounts, pendingBulkAction]);

    const handleDrawCallback = () => {
        bulkSelection.syncSelectionControls();

        // 1. Connect Edit buttons
        document.querySelectorAll('[data-action="view-name"]').forEach((span: any) => {
            span.onclick = () => {
                const personId = span.getAttribute('data-person-id');
                if (personId) router.visit(`/personnel/view/${personId}`);
            };
        });

        document.querySelectorAll('.ledger-entry-edit').forEach((btn: any) => {
            btn.onclick = () => {
                const entryId = btn.getAttribute('data-entry-id');
                if (entryId) {
                    axios.get(`/api/ledgers/${ledgerId}/entries/${entryId}`)
                        .then(res => {
                            if (res.data) {
                                setEditingEntry(res.data);
                                setEditingIndex(parseInt(entryId));
                                setLedgerRegisterOpen(true);
                            }
                        }).catch(() => toast.error('فشل تحميل البيانات'));
                }
            };
        });

        document.querySelectorAll('.ledger-entry-delete').forEach((btn: any) => {
            btn.onclick = () => {
                const entryId = btn.getAttribute('data-entry-id');
                if (entryId) {
                    setSelectedEntryId(entryId);
                    setDeleteDialogOpen(true);
                }
            };
        });

        document.querySelectorAll('.view-notes-btn').forEach((btn: any) => {
            btn.onclick = () => {
                const notes = btn.getAttribute('data-notes');
                if (notes) {
                    try {
                        setCurrentNotes(decodeURIComponent(notes));
                        setNotesDialogOpen(true);
                    } catch (e) {
                        console.error('Error decoding notes data', e);
                    }
                }
            };
        });

        document.querySelectorAll('.view-reason-btn').forEach((btn: any) => {
            btn.onclick = () => {
                const reason = btn.getAttribute('data-reason');
                if (reason) {
                    try {
                        setCurrentReason(decodeURIComponent(reason));
                        setReasonDialogOpen(true);
                    } catch (e) {
                        console.error('Error decoding reason data', e);
                    }
                }
            };
        });

        document.querySelectorAll('.ledger-entry-archive').forEach((btn: any) => {
            btn.onclick = () => {
                const entryId = btn.getAttribute('data-entry-id');
                if (entryId) {
                    setArchivingEntryId(entryId);
                    setArchiveDialogOpen(true);
                }
            };
        });

        document.querySelectorAll('.ledger-entry-unarchive').forEach((btn: any) => {
            btn.onclick = () => {
                const entryId = btn.getAttribute('data-entry-id');
                if (entryId && ledgerId) {
                    axios.put(`/api/ledgers/${ledgerId}/entries/${entryId}`, { is_archived: false })
                        .then(() => {
                            toast.success('تم إلغاء أرشفة القيد بنجاح');
                            tableRef.current?.getApi?.()?.ajax.reload(null, false);
                            fetchCounts();
                            onRefreshCounts?.();
                        })
                        .catch(() => toast.error('فشل إلغاء أرشفة القيد'));
                }
            };
        });
    };

    const handlePrint = useCallback(() => {
        const api = tableRef.current?.getApi?.();
        if (!api) return;

        // Get the current data from the table (respects filtering and pagination logic if needed)
        // Usually, DataTables ajax response contains 'data'
        const data = api.ajax.json()?.data || [];
        if (data.length === 0) {
            toast.error('لا توجد بيانات للطباعة');
            return;
        }

        const reportTitle = type === 'medical'
            ? 'كشف بأسماء الممنوعين من حمل السلاح بقرارات طبية'
            : type === 'criminal'
                ? 'كشف بأسماء الممنوعين من حمل السلاح (جنائي)'
                : 'كشف بأسماء الممنوعين من حمل السلاح (سياسي)';

        const headers = ['م', 'الدرجة', 'الاسم', 'جهة العمل الفرعية', 'التشخيص', 'تاريخ اخر قرار', 'مده القرار', 'تاريخ تجديد القرار'];

        const columnStyles: Record<string, string> = {
            'م': 'width: 40px;',
            'الدرجة': 'width: 100px;',
            'الاسم': 'min-width: 180px;',
            'جهة العمل الفرعية': 'width: 130px;',
            'التشخيص': 'min-width: 180px;',
            'تاريخ اخر قرار': 'width: 110px;',
            'مده القرار': 'width: 100px;',
            'تاريخ تجديد القرار': 'width: 110px;'
        };

        const headerRow = headers.map(h => `<th style="border:1px solid #000;padding:6px;background:#f1f5f9;font-weight:bold;font-size:14px;text-align:center;${columnStyles[h] || ''}">${h}</th>`).join('');

        const bodyRows = data.map((row: any, idx: number) => {
            const rank = row.rank || row.person_rank_title || '-';
            const name = row.fullName || row.person_name || '-';
            const subDept = row.person_sub_department_name || '-';
            const diagnosis = row.banReason || '-';
            const lastDecisionDate = formatDateArabic(row.banDate) || '-';
            const durationVal = parseInt(row.duration);
            const durationArr = (durationVal && durationVal > 0)
                ? toArabicNumerals(String(durationVal))
                : 'قرار ساري';
            let renewalDate = row.liftDate ? formatDateArabic(row.liftDate) : 'قرار ساري';
            let renewalDateStyle = '';

            if (row.liftDate) {
                const date = new Date(row.liftDate);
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
                <td style="border:1px solid #000;padding:8px;text-align:center;font-weight:bold;width:40px;">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;width:100px;">${rank}</td>
                <td style="border:1px solid #000;padding:8px;text-align:right;font-weight:bold;padding-right:10px;">${name}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;width:130px;">${subDept}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;padding-right:5px;padding-left:5px;">${diagnosis}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;width:110px;">${lastDecisionDate}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;width:100px;">${durationArr}</td>
                <td style="border:1px solid #000;padding:8px;text-align:center;width:110px;${renewalDateStyle}">${renewalDate}</td>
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
                            body { font-family: 'Amiri', 'Traditional Arabic', serif; padding: 8mm; margin: 0; background-color: #fff; }
                            .print-container { max-width: 100%; margin: 0 auto; }
                            .header { text-align: center; margin-bottom: 20px; padding-bottom: 10px; }
                            .header h2 { margin: 0; font-size: 18px; font-weight: bold; color: #000; margin-bottom: 5px; }
                            .header h1 { margin: 0; font-size: 20px; font-weight: bold; color: #000; }
                            table { width: 100%; border-collapse: collapse; margin-top: 15px; table-layout: auto; border: 2px solid #000; }
                            th, td { border: 1px solid #000; font-size: 13px; word-wrap: break-word; font-weight: bold; padding: 6px 4px; }
                            th { background-color: #f1f5f9 !important; -webkit-print-color-adjust: exact; font-size: 14px; }
                            .date-footer { margin-top: 25px; text-align: right; font-size: 14px; font-weight: bold; }
                            @media print {
                                @page { size: landscape; margin: 5mm; }
                                body { padding: 0; }
                            }
                        </style>
                    </head>
                    <body>
                        <div class="print-container">
                            <div class="header">
                                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; direction: rtl;">
                                   
                                    <div style="text-align: center; flex: 1;">
                                        ${print_settings?.header_center_text ? `<h3 style="font-size: 16px; margin: 0 0 5px 0;">${print_settings.header_center_text}</h3>` : ''}
                                        <h1 style="font-size: 22px; margin: 0;">${reportTitle}</h1>
                                    </div>
                                   
                                </div>
                            </div>
                            <table>
                                <thead><tr>${headerRow}</tr></thead>
                                <tbody>${bodyRows}</tbody>
                            </table>
                            
                            ${print_settings?.footer_text ? `<div style="margin-top: 20px; text-align: center; color: #555;">${print_settings.footer_text}</div>` : ''}

                            <div class="date-footer">
                                <p>تحريراً في: ${formatDateArabic(new Date())}</p>
                            </div>
                            
                            
                        </div>
                    </body>
                </html>
            `);
            printWindow.document.close();
            // Give image/font resources a tiny bit of time if needed, though here it's mostly text
            setTimeout(() => {
                printWindow.print();
                // printWindow.close(); // Optional, some users prefer it open
            }, 500);
        }
    }, [type]);

    const columns = [
        ...(canBulkActions ? [bulkSelection.selectionColumn] : []),
        { title: 'م', data: 'DT_RowIndex', className: 'text-center font-bold w-12', orderable: false, searchable: false, render: (d: any) => toArabicNumerals(d) },
        { title: 'الدرجة', data: 'rank', className: 'text-center', searchable: false, render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d}</span>` },
        {
            title: 'الاسم',
            data: 'fullName',
            className: 'text-right whitespace-nowrap w-fit',
            searchable: false,
            render: (d: any, _type: any, row: any) => `<span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors whitespace-nowrap" data-person-id="${row.personId}" data-action="view-name">${d}</span>`
        },
        { title: 'الجهة', data: 'person_sub_department_name', className: 'text-center font-semibold', searchable: false, render: (d: any) => d || '-' },
        { title: 'تاريخ المنع', data: 'banDate', className: 'text-center', searchable: false, render: (d: any) => formatDateArabic(d) },
        {
            title: 'السبب',
            data: 'banReason',
            className: 'text-center',
            searchable: false,
            render: (data: any) => {
                if (!data) return '-';
                return `<button class="view-reason-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm" data-reason="${encodeURIComponent(data)}" title="عرض سبب المنع"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg></button>`;
            }
        },
        { title: 'المدة', data: 'duration', className: 'text-center font-bold', searchable: false, render: (d: any) => toArabicNumerals(String(parseInt(d) || 0)) },
        {
            title: 'تاريخ الرفع',
            data: 'liftDate',
            className: 'text-center',
            searchable: false,
            render: (d: any) => {
                if (!d || d === '-') return '-';
                const date = new Date(d);
                if (isNaN(date.getTime())) return formatDateArabic(d);

                const now = new Date();
                now.setHours(0, 0, 0, 0);
                const target = new Date(date);
                target.setHours(0, 0, 0, 0);

                const diffTime = target.getTime() - now.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                const formattedDate = formatDateArabic(d);
                if (currentTab === 'active' && diffDays <= 5) {
                    return `<span class="text-red-600 font-bold">${formattedDate}</span>`;
                }
                return formattedDate;
            }
        },
        {
            title: 'ملاحظات',
            data: 'notes',
            className: 'text-center',
            render: (data: any) => {
                if (!data) return '-';
                return `<button class="view-notes-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm" data-notes="${encodeURIComponent(data)}" title="عرض الملاحظات"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg></button>`;
            }
        },
        {
            title: 'الإجراءات',
            data: null,
            orderable: false,
            searchable: false,
            className: 'text-center whitespace-nowrap w-[100px]',
            render: (_data: unknown, _type: unknown, _row: any) => `
                <div class="flex items-center justify-center gap-1.5">
                    ${canEdit ? `<button class="ledger-entry-edit inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm" data-entry-id="${_row.id}" title="تعديل"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg></button>` : ''}
                    ${canEdit && currentTab === 'active' ? `<button class="ledger-entry-archive inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm" data-entry-id="${_row.id}" title="أرشفة (رفع المنع)"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-archive"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg></button>` : ''}
                    ${canEdit && currentTab === 'archive' ? `<button class="ledger-entry-unarchive inline-flex items-center justify-center w-8 h-8 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white transition-all shadow-sm" data-entry-id="${_row.id}" title="إلغاء الأرشفة (تفعيل المنع)"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-cw"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></button>` : ''}
                    ${canDelete ? `<button class="ledger-entry-delete inline-flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-sm" data-entry-id="${_row.id}" title="حذف"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></button>` : ''}
                </div>
            `,
        },
    ];

    const pendingBulkActionLabel = pendingBulkAction === 'archive'
        ? 'أرشفة'
        : pendingBulkAction === 'restore'
            ? 'استعادة'
            : 'حذف';

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-800">
                <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                    <CardTitle className="flex items-center justify-between flex-row gap-3 text-slate-800 dark:text-slate-100">
                        <span className="text-right font-mono font-semibold">{ledgerName}</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-5 pt-4 sm:pt-6">
                    <Tabs value={currentTab} onValueChange={setCurrentTab} dir="rtl" className="w-full">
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
                                    المنع الساري
                                    <span style={{fontSize: '12px !important'}} className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-lg text-md mr-1">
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
                                    <span style={{fontSize: '12px !important'}} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg text-md mr-1">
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
                                        onChange={(e) => tableRef.current?.getApi?.().search(e.target.value).draw()}
                                        placeholder="ابحث في المسجلين..."
                                        className="w-full pr-12 pl-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 transition-all text-slate-700 dark:text-slate-200 outline-none h-12"
                                    />
                                </div>

                                <Button
                                    onClick={handlePrint}
                                    className="bg-slate-700 hover:bg-slate-800 text-white px-6 rounded-xl h-12 flex items-center gap-2 shadow-lg transition-all font-bold"
                                >
                                    <Printer className="w-5 h-5" />
                                    طباعة
                                </Button>

                                <Button
                                    onClick={() => router.visit(`/ledgers/${ledgerId}`)}
                                    variant="outline"
                                    className="border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-6 rounded-xl h-12 flex items-center gap-2 shadow-sm transition-all font-bold"
                                >
                                    <ClipboardList className="w-5 h-5" />
                                    الدفتر الكامل
                                </Button>

                                {canAdd && (
                                    <Button
                                        onClick={() => {
                                            if (type === 'medical') {
                                                router.visit('/ledgers/medical-decisions-ledger?add=1');
                                                return;
                                            }

                                            setEditingEntry(null);
                                            setEditingIndex(null);
                                            setLedgerRegisterOpen(true);
                                        }}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-xl h-12 flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all font-bold"
                                    >
                                        <Plus className="w-5 h-5" />
                                        إضافة قيد
                                    </Button>
                                )}
                            </div>
                        </div>

                        {canBulkActions && (
                            <BulkActionsBar
                                selectedCount={bulkSelection.selectedCount}
                                onClear={bulkSelection.clearSelection}
                                onSelectAll={handleSelectAllMatching}
                                selectAllLoading={selectAllLoading}
                                actions={[
                                    ...(canEdit ? [{
                                        key: currentTab === 'active' ? 'archive' : 'restore',
                                        label: currentTab === 'active' ? 'أرشفة المحدد' : 'استعادة المحدد',
                                        icon: currentTab === 'active' ? <Archive className="h-4 w-4" /> : <RotateCw className="h-4 w-4" />,
                                        variant: 'secondary' as const,
                                        onClick: () => openBulkDialog(currentTab === 'active' ? 'archive' : 'restore'),
                                    }] : []),
                                    ...(canDelete ? [{
                                        key: 'delete',
                                        label: 'حذف المحدد',
                                        icon: <ShieldAlert className="h-4 w-4" />,
                                        variant: 'destructive' as const,
                                        onClick: () => openBulkDialog('delete'),
                                    }] : []),
                                ]}
                            />
                        )}

                        <TabsContent value="active" className="mt-0 focus-visible:outline-none">
                            <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                                <div className="p-1">
                                    {ledgerId && currentTab === 'active' && (
                                        <CustomDataTable
                                            ref={tableRef}
                                            ajax={`/api/ledgers/${ledgerId}/entries?status=active`}
                                            columns={columns}
                                            onDraw={handleDrawCallback}
                                        />
                                    )}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="archive" className="mt-0 focus-visible:outline-none">
                            <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                                <div className="p-1">
                                    {ledgerId && currentTab === 'archive' && (
                                        <CustomDataTable
                                            ref={tableRef}
                                            ajax={`/api/ledgers/${ledgerId}/entries?status=archive`}
                                            columns={columns}
                                            onDraw={handleDrawCallback}
                                        />
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            {ledger && (
                <LedgerRegisterDialog open={ledgerRegisterOpen} ledger={ledger} entry={editingEntry} entryIndex={editingIndex} onClose={handleCloseDialog} onRefresh={handleCloseDialog} />
            )}

            <BulkConfirmDialog
                open={bulkDialogOpen}
                onOpenChange={setBulkDialogOpen}
                title={`تأكيد ${pendingBulkActionLabel} القيود المحددة`}
                description={`سيتم ${pendingBulkActionLabel} ${toArabicNumerals(bulkSelection.selectedCount)} قيد من ${ledgerName}. ${pendingBulkAction === 'delete' ? 'لا يمكن التراجع عن الحذف.' : ''}`}
                confirmLabel={`${pendingBulkActionLabel} المحدد`}
                destructive={pendingBulkAction === 'delete'}
                processing={bulkProcessing}
                onConfirm={handleBulkAction}
            />

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">تأكيد حذف القيد؟</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">سيتم حذف هذا القيد نهائياً من الدفتر.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-red-500/20 active:scale-95 transition-all text-base">نعم، أحذف القيد</AlertDialogAction>
                        <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base">تراجع</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
                <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">الملاحظات التفصيلية</DialogTitle>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">{currentNotes || 'لا توجد ملاحظات مسجلة.'}</p>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={reasonDialogOpen} onOpenChange={setReasonDialogOpen}>
                <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-orange-600 dark:text-orange-400">سبب المنع التفصيلي</DialogTitle>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">{currentReason || 'لا يوجد سبب مسجل.'}</p>
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">أرشفة القيد (رفع المنع)</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">هل أنت متأكد من أرشفة هذا القيد؟ سيتم نقل القيد إلى الأرشيف مع الحفاظ على كافة بياناته.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                        <AlertDialogAction onClick={handleArchive} className="bg-slate-600 hover:bg-slate-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-slate-500/20 transition-all text-base">نعم، أرشفة</AlertDialogAction>
                        <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base">تراجع</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

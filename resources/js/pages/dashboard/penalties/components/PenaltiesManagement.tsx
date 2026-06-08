import { useRef, useState, useEffect, useCallback } from 'react';
declare const $: any;
import { CustomDataTable } from '@/components/ui/data-table';
import { BulkActionsBar } from '@/components/bulk-actions/BulkActionsBar';
import { BulkConfirmDialog } from '@/components/bulk-actions/BulkConfirmDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Printer, FileSpreadsheet, Trash2 } from 'lucide-react';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { usePermissions } from '@/hooks/usePermissions';
import { useBulkSelection } from '@/hooks/useBulkSelection';
import { LedgerRegisterDialog } from '../../ledgers/components/LedgerRegisterDialog';
import type { LedgerDefinition, LedgerEntry } from '@/types';
import axios from 'axios';
import { toast } from 'sonner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface PenaltiesManagementProps {
    type: 'minor' | 'major';
    print_settings?: Partial<import('@/types').Department>;
}

export function PenaltiesManagement({ type, print_settings }: PenaltiesManagementProps) {
    const { can } = usePermissions();
    const canAdd = can('add-ledger-entries');
    const canEdit = can('edit-ledger-entries');
    const canDelete = can('delete-ledger-entries');

    const tableRef = useRef<any>(null);
    const ledgerId = type === 'minor' ? 'minor-penalties-ledger' : 'major-penalties-ledger';
    const ledgerName = type === 'minor' ? 'دفتر الجزاءات الصغرى' : 'دفتر الجزاءات الكبرى';
    const [ledger, setLedger] = useState<LedgerDefinition | null>(null);
    const [ledgerRegisterOpen, setLedgerRegisterOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [violationDialogOpen, setViolationDialogOpen] = useState(false);
    const [currentNotes, setCurrentNotes] = useState('');
    const [currentViolation, setCurrentViolation] = useState('');
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [bulkProcessing, setBulkProcessing] = useState(false);
    const bulkSelection = useBulkSelection<LedgerEntry>({ resetDeps: [ledgerId] });

    // Fetch ledger definition once to get fields for the dialog
    useEffect(() => {
        fetch(`/api/ledgers/${ledgerId}/export/fields`)
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setLedger({
                        id: data.ledger_id,
                        name: data.ledger_name,
                        fields: data.fields
                    });
                }
            })
            .catch(err => console.error('Failed to fetch ledger:', err));
    }, [ledgerId]);

    const handleDelete = useCallback(() => {
        if (!selectedEntryId || !ledgerId) return;

        axios.delete(`/api/ledgers/${ledgerId}/entries/${selectedEntryId}`)
            .then((response) => {
                if (response.data?.success) {
                    tableRef.current?.getApi?.().ajax.reload(null, false);
                    toast.success(response.data?.message || 'تم حذف السجل بنجاح');
                } else {
                    toast.error(response.data?.message || 'فشل حذف السجل');
                }
                setDeleteDialogOpen(false);
                setSelectedEntryId(null);
            })
            .catch((error) => {
                toast.error(error.response?.data?.message || 'حدث خطأ أثناء حذف السجل');
                setDeleteDialogOpen(false);
                setSelectedEntryId(null);
            });
    }, [selectedEntryId, ledgerId]);

    const handleSelectAllMatching = useCallback(() => {
        const api = tableRef.current?.getApi?.();
        const rows = api?.rows?.({ search: 'applied' })?.data?.()?.toArray?.() || [];
        bulkSelection.selectIds(rows.map((row: LedgerEntry) => row.id));
    }, [bulkSelection]);

    const handleBulkDelete = useCallback(async () => {
        const entryIds = bulkSelection.selectedNumberIds;
        if (entryIds.length === 0) return;

        setBulkProcessing(true);
        try {
            const response = await axios.post(`/api/ledgers/${ledgerId}/entries/bulk-delete`, { entry_ids: entryIds });
            if (response.data?.success) {
                toast.success(response.data?.message || 'تم حذف القيود المحددة بنجاح');
                bulkSelection.clearSelection();
                tableRef.current?.getApi?.().ajax.reload(null, false);
                setBulkDeleteOpen(false);
            } else {
                toast.error(response.data?.message || 'فشل حذف القيود المحددة');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء حذف القيود المحددة');
        } finally {
            setBulkProcessing(false);
        }
    }, [bulkSelection, ledgerId]);

    const handleCloseDialog = useCallback(() => {
        setLedgerRegisterOpen(false);
        setEditingEntry(null);
        setEditingIndex(null);
        tableRef.current?.getApi?.().ajax.reload(null, false);
    }, []);

    const handlePrint = () => {
        const api = tableRef.current?.getApi?.();
        if (!api) return;

        // Get filtered data
        const data = api.rows({ search: 'applied' }).data().toArray();
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error('يرجى السماح بالنوافذ المنبثقة للطباعة');
            return;
        }

        const todayDateFormatted = toArabicNumerals(formatDateArabic(new Date()));

        // --- 1. Header Construction ---
        let headerHtml = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px;">
                <div style="text-align: right; width: 33%;">
                    <h3 style="margin: 0; font-size: 11pt; font-weight: 500;">وزارة الداخلية</h3>
                    <h3 style="margin: 2px 0; font-size: 11pt; font-weight: 500;">قطاع التدريب</h3>
                    <h4 style="margin: 0; font-size: 10pt; font-weight: 500;">قسم الأفراد</h4>
                </div>
                <div style="text-align: center; flex: 1;">
                    <h1 style="font-size: 20pt; font-weight: bold; margin: 0; text-decoration: underline;">${ledgerName}</h1>
                </div>
                <div style="width: 33%; text-align: left; font-size: 9pt;">
                    <p style="margin: 0;">يومية الأفراد</p>
                </div>
            </div>
        `;

        if (print_settings) {
            const leftPart = print_settings.header_left_type === 'text'
                ? `<div style="font-weight:500;font-size:11pt">${print_settings.header_left_content || ''}</div>`
                : (print_settings.header_left_content ? `<img src="/storage/${print_settings.header_left_content}" style="height:90px;object-fit:contain" />` : '');

            const rightPart = print_settings.header_right_type === 'text'
                ? `<div style="font-weight:500;font-size:11pt">${print_settings.header_right_content || ''}</div>`
                : (print_settings.header_right_content ? `<img src="/storage/${print_settings.header_right_content}" style="height:80px;object-fit:contain" />` : '');

            headerHtml = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;padding-bottom:10px;border-bottom:2px solid #000">
                    <div style="width:30%;text-align:right">${rightPart}</div>
                    <div style="flex:1;text-align:center">
                        <div style="font-size:14pt;font-weight:500;margin-bottom:10px">${print_settings.header_center_text || ''}</div>
                        <h2 style="font-size: 20pt; font-weight: bold; margin: 0; text-decoration: underline;">${ledgerName}</h2>
                    </div>
                    <div style="width:30%;text-align:left">${leftPart}</div>
                </div>
            `;
        }

        // --- 2. Table Construction ---
        const tableRows = data.map((row: any, index: number) => `
            <tr>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(index + 1)}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:13px">${row.person_rank_title || '-'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:14px; padding-right:8px; white-space:nowrap">${row.fullName}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:12px">${row.workUnit || '-'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:12px">${type === 'minor' ? 'صغرى' : 'كبرى'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:13px">${row.penalty || '-'}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:12px; line-height:1.3">${type === 'minor' ? (row.penaltySignature || '-') : (row.violationDescription || '-')}</td>
                <td style="border:1px solid #000; padding:8px 4px; text-align:center; font-weight:bold; font-size:12px; line-height:1.3">${row.notes || '-'}</td>
            </tr>
        `).join('');

        // --- 3. Footer Construction ---
        let footerHtml = `
            <div style="margin-top: 40px; display: flex; justify-content: space-between; padding: 0 40px; flex-direction: row-reverse;">
                <div style="text-align: center;">
                    <p style="font-weight: 900; margin-bottom: 60px; font-size: 16pt;">مدير الإدارة</p>
                    <p style="font-size: 14pt; font-weight: 900;">...........................................</p>
                </div>
                <div style="text-align: center;">
                    <p style="font-weight: 900; margin-bottom: 60px; font-size: 16pt;">رئيس القسم</p>
                    <p style="font-size: 14pt; font-weight: 900;">...........................................</p>
                </div>
                <div style="text-align: center;">
                    <p style="font-weight: 900; margin-bottom: 60px; font-size: 16pt;">المراجع</p>
                    <p style="font-size: 14pt; font-weight: 900;">...........................................</p>
                </div>
            </div>
        `;

        if (print_settings) {
            let sigsHtml = '';
            if (print_settings.signatures) {
                const sigs = print_settings.signatures;
                sigsHtml = `
                    <div style="display:flex;justify-content:space-between;flex-direction:row-reverse;width:100%;margin-top:40px;padding: 0 40px;">
                        ${sigs.right?.name ? `
                            <div style="text-align:center">
                                <div style="font-weight:900;font-size:16pt;margin-bottom:60px">${sigs.right.name}</div>
                                <div style="font-size:14pt;font-weight:bold">${sigs.right.label}</div>
                            </div>
                        ` : ''}
                        ${sigs.left?.name ? `
                            <div style="text-align:center">
                                <div style="font-weight:900;font-size:16pt;margin-bottom:60px">${sigs.left.name}</div>
                                <div style="font-size:14pt;font-weight:bold">${sigs.left.label}</div>
                            </div>
                        ` : ''}
                    </div>
                `;
            }
            footerHtml = `
                <div style="margin-top:30px;font-weight:bold">
                    ${print_settings.footer_text ? `<div style="text-align:center;font-size:14pt;margin-bottom:20px;color:#333">${print_settings.footer_text}</div>` : ''}
                    ${sigsHtml}
                </div>
            `;
        }

        // --- 4. Final Document ---
        printWindow.document.write(`
            <html dir="rtl">
            <head>
                <title>${ledgerName}</title>
                <style>
                    @page { size: A4 landscape; margin: 10mm; }
                    @media print {
                        .no-print { display: none !important; }
                    }
                    body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; direction: rtl; }
                    table { width: 100%; border-collapse: collapse; border: 2px solid #000; table-layout: fixed; font-size: 14px; }
                    th { border: 1px solid #000; background-color: #eeeeee !important; padding: 10px 4px; font-weight: bold; font-size: 14px; text-align: center; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                    td { border: 1px solid #000; padding: 8px 4px; vertical-align: middle; word-wrap: break-word; overflow-wrap: break-word; }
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
                ${headerHtml}
                <table>
                    <thead>
                        <tr>
                            <th style="width:30px">م</th>
                            <th style="width:70px">الدرجة</th>
                            <th style="width:220px">الاسم</th>
                            <th style="width:110px">الجهة</th>
                            <th style="width:70px">النوع</th>
                            <th style="width:100px">الجزاء</th>
                            <th style="width:180px">${type === 'minor' ? 'توقيع الجزاء' : 'وصف المخالفة'}</th>
                            <th>ملاحظات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
                ${footerHtml}
                <div style="margin-top: 25px; text-align: right; font-size: 14px; font-weight: bold;">
                    <p>تحريراً في: ${todayDateFormatted}</p>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); }, 600);
    };


    const handleExportExcel = () => {
        tableRef.current?.getApi?.().button('.buttons-excel').trigger();
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-800">
                <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                    <CardTitle className="flex items-center justify-between flex-row-reverse gap-3 text-slate-800 dark:text-slate-100">
                        <div className="flex items-center gap-2 flex-row-reverse">
                            {canAdd && (
                                <Button
                                    onClick={() => {
                                        setEditingEntry(null);
                                        setEditingIndex(null);
                                        setLedgerRegisterOpen(true);
                                    }}
                                    size="sm"
                                    className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-lg shadow-green-500/30 flex-row-reverse gap-2 px-4 h-9"
                                >
                                    <Plus className="w-4 h-4" />
                                    إضافة قيد جديد
                                </Button>
                            )}
                            <Button
                                onClick={handleExportExcel}
                                variant="outline"
                                size="sm"
                                className="border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 gap-2 h-9"
                            >
                                <FileSpreadsheet className="w-4 h-4" />
                                <span>إكسيل</span>
                            </Button>
                            <Button
                                onClick={handlePrint}
                                variant="outline"
                                size="sm"
                                className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 gap-2 h-9"
                            >
                                <Printer className="w-4 h-4" />
                                <span>طباعة</span>
                            </Button>
                        </div>
                        <span className="text-right font-mono font-semibold">
                            {ledgerName}
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-5 pt-4 sm:pt-6">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                        <div className="relative flex-1 group">
                            <Input
                                type="text"
                                placeholder="ابحث في المسجلين بالدفتر (بالاسم، رقم الشرطة، أو نوع الجزاء)..."
                                onChange={(e) => {
                                    tableRef.current?.getApi?.().search(e.target.value).draw();
                                }}
                                className="h-11 sm:h-11 md:h-12 text-sm sm:text-base"
                            />
                        </div>
                    </div>

                    {canDelete && (
                        <BulkActionsBar
                            selectedCount={bulkSelection.selectedCount}
                            onClear={bulkSelection.clearSelection}
                            onSelectAll={handleSelectAllMatching}
                            actions={[
                                {
                                    key: 'delete',
                                    label: 'حذف المحدد',
                                    icon: <Trash2 className="h-4 w-4" />,
                                    variant: 'destructive',
                                    onClick: () => setBulkDeleteOpen(true),
                                },
                            ]}
                        />
                    )}

                    <div className="overflow-x-auto">
                        <CustomDataTable
                            ref={tableRef}
                            ajax={`/api/ledgers/${ledgerId}/entries`}
                            onDraw={bulkSelection.syncSelectionControls}
                            options={{
                                processing: true,
                                serverSide: false,
                                scrollX: true,
                                buttons: [
                                    'excel',
                                    'pdf',
                                ],
                                drawCallback: function () {
                                    // Connect Name View links
                                    document.querySelectorAll('[data-action="view-name"]').forEach((span: any) => {
                                        span.onclick = () => {
                                            const personId = span.getAttribute('data-person-id');
                                            if (personId) {
                                                router.visit(`/personnel/view/${personId}`);
                                            }
                                        };
                                    });

                                    // Connect Edit buttons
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
                                                    })
                                                    .catch(() => toast.error('فشل تحميل البيانات'));
                                            }
                                        };
                                    });

                                    // Connect Delete buttons
                                    document.querySelectorAll('.ledger-entry-delete').forEach((btn: any) => {
                                        btn.onclick = () => {
                                            const entryId = btn.getAttribute('data-entry-id');
                                            if (entryId) {
                                                setSelectedEntryId(entryId);
                                                setDeleteDialogOpen(true);
                                            }
                                        };
                                    });

                                    // Connect Notes buttons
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

                                    // Connect Violation buttons
                                    document.querySelectorAll('.view-violation-btn').forEach((btn: any) => {
                                        btn.onclick = () => {
                                            const violation = btn.getAttribute('data-violation');
                                            if (violation) {
                                                try {
                                                    setCurrentViolation(decodeURIComponent(violation));
                                                    setViolationDialogOpen(true);
                                                } catch (e) {
                                                    console.error('Error decoding violation data', e);
                                                }
                                            }
                                        };
                                    });
                                }
                            } as any}
                            columns={[
                                ...(canDelete ? [bulkSelection.selectionColumn] : []),
                                { title: 'م', data: 'serialNumber', className: 'text-center font-bold w-12', render: (d: any) => toArabicNumerals(d) },
                                { title: 'الدرجة', data: 'person_rank_title', className: 'text-center', render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d || '-'}</span>` },
                                {
                                    title: 'الاسم',
                                    data: 'fullName',
                                    className: 'min-w-[200px] text-center',
                                    render: (d: any, _type: any, row: any) => `<span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.personId}" data-action="view-name">${d}</span>`
                                },
                                { title: 'الجهة', data: 'workUnit', className: 'text-center', render: (d: any) => d || '-' },
                                { title: 'نوع الجزاء', data: null, className: 'text-center font-bold', defaultContent: type === 'minor' ? 'جزاء صغرى' : 'جزاء كبرى', render: () => `<span class="${type === 'minor' ? 'text-amber-700 dark:text-amber-300' : 'text-red-700 dark:text-red-300'}">${type === 'minor' ? 'جزاء صغرى' : 'جزاء كبرى'}</span>` },
                                { title: 'الجزاء', data: 'penalty', className: 'text-center font-bold', render: (d: any) => d || '-' },
                                type === 'minor' ? {
                                    title: 'توقيع الجزاء',
                                    data: 'penaltySignature',
                                    className: 'text-center',
                                    render: (d: any, type: string) => {
                                        if (!d) return '-';
                                        return d;
                                    }
                                } : {
                                    title: 'وصف المخالفة',
                                    data: 'violationDescription',
                                    className: 'text-center',
                                    render: (data: any, type: string) => {
                                        if (!data) return '-';
                                        if (type === 'export' || type === 'print') {
                                            return data;
                                        }
                                        return `<button class="view-violation-btn p-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 transition-colors shadow-sm" data-violation="${encodeURIComponent(data)}" title="عرض وصف المخالفة"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-warning"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg></button>`;
                                    }
                                },

                                {
                                    title: 'ملاحظات',
                                    data: 'notes',
                                    className: 'text-center',
                                    render: (data: any, type: string) => {
                                        if (!data) return '-';
                                        if (type === 'export' || type === 'print') {
                                            return data;
                                        }
                                        return `<button class="view-notes-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm" data-notes="${encodeURIComponent(data)}" title="عرض الملاحظات"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg></button>`;
                                    }
                                },
                                {
                                    title: 'الإجراءات',
                                    data: null,
                                    orderable: false,
                                    searchable: false,
                                    className: 'text-center whitespace-nowrap min-w-[150px]',
                                    render: (_data: unknown, _type: unknown, _row: LedgerEntry) => `
                                        <div class="flex items-center justify-center gap-2">
                                            ${canEdit ? `
                                            <button class="ledger-entry-edit inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm text-xs font-bold" data-entry-id="${_row.id}">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                                                تعديل
                                            </button>` : ''}
                                            ${canDelete ? `
                                            <button class="ledger-entry-delete inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-sm text-xs font-bold" data-entry-id="${_row.id}">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                                                حذف
                                            </button>` : ''}
                                        </div>
                                    `,
                                },
                            ]}
                        />
                    </div>
                </CardContent>
            </Card>

            {ledger && (
                <LedgerRegisterDialog
                    open={ledgerRegisterOpen}
                    ledger={ledger}
                    entry={editingEntry}
                    entryIndex={editingIndex}
                    onClose={handleCloseDialog}
                    onRefresh={() => (tableRef.current as any)?.getApi().ajax.reload()}
                />
            )}

            <BulkConfirmDialog
                open={bulkDeleteOpen}
                onOpenChange={setBulkDeleteOpen}
                title="تأكيد حذف القيود المحددة"
                description={`سيتم حذف ${toArabicNumerals(bulkSelection.selectedCount)} قيد من ${ledgerName} نهائياً. لا يمكن التراجع عن هذا الإجراء.`}
                confirmLabel="حذف المحدد"
                destructive
                processing={bulkProcessing}
                onConfirm={handleBulkDelete}
            />

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">
                            تأكيد حذف القيد؟
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                            سيتم حذف هذا القيد نهائياً من الدفتر. هل أنت متأكد من رغبتك في المتابعة؟
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-red-500/20 active:scale-95 transition-all text-base"
                        >
                            نعم، أحذف القيد
                        </AlertDialogAction>
                        <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base">
                            تراجع
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
                <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-text">
                                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
                            </svg>
                            الملاحظات التفصيلية
                        </DialogTitle>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">
                            {currentNotes || 'لا توجد ملاحظات مسجلة.'}
                        </p>
                    </div>
                    <div className="flex justify-end mt-4">
                        <Button
                            variant="outline"
                            onClick={() => setNotesDialogOpen(false)}
                            className="rounded-xl px-8"
                        >
                            إغلاق
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={violationDialogOpen} onOpenChange={setViolationDialogOpen}>
                <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-red-600 dark:text-red-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-warning">
                                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M12 9v4" /><path d="M12 17h.01" />
                            </svg>
                            وصف المخالفة (الجزاءات الكبرى)
                        </DialogTitle>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-red-50/30 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-900/20 min-h-[200px] max-h-[60vh] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words font-bold">
                            {currentViolation || 'لا يوجد وصف مسجل للمخالفة.'}
                        </p>
                    </div>
                    <div className="flex justify-end mt-4">
                        <Button
                            variant="outline"
                            onClick={() => setViolationDialogOpen(false)}
                            className="rounded-xl px-8"
                        >
                            إغلاق
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

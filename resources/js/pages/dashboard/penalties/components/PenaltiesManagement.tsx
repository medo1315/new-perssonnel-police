import { useRef, useState, useEffect, useCallback } from 'react';
declare const $: any;
import { CustomDataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Printer, FileSpreadsheet } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { usePermissions } from '@/hooks/usePermissions';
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
}

export function PenaltiesManagement({ type }: PenaltiesManagementProps) {
    const { can } = usePermissions();
    const canAdd = can('add-ledger-entries');
    const canEdit = can('edit-ledger-entries');
    const canDelete = can('delete-ledger-entries');

    const tableRef = useRef<any>(null);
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

    const ledgerId = type === 'minor' ? 'minor-penalties-ledger' : 'major-penalties-ledger';
    const ledgerName = type === 'minor' ? 'دفتر الجزاءات الصغرى' : 'دفتر الجزاءات الكبرى';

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

    const handleCloseDialog = useCallback(() => {
        setLedgerRegisterOpen(false);
        setEditingEntry(null);
        setEditingIndex(null);
        tableRef.current?.getApi?.().ajax.reload(null, false);
    }, []);

    const handlePrint = () => {
        tableRef.current?.getApi?.().button('.buttons-print').trigger();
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

                    <div className="overflow-x-auto">
                        <CustomDataTable
                            ref={tableRef}
                            ajax={`/api/ledgers/${ledgerId}/entries`}
                            options={{
                                processing: true,
                                serverSide: false,
                                scrollX: true,
                                buttons: [
                                    'excel',
                                    'pdf',
                                    {
                                        extend: 'print',
                                        text: 'طباعة',
                                        title: '',
                                        autoPrint: true,
                                        orientation: 'landscape',
                                        pageSize: 'A4',
                                        exportOptions: {
                                            columns: ':not(:last-child)', // Exclude Actions column
                                            orthogonal: 'export'
                                        },
                                        customize: function (win: any) {
                                            const $body = $(win.document.body);

                                            // Set RTL and general body styles
                                            $body.attr('dir', 'rtl').css({
                                                'text-align': 'right',
                                                'font-family': 'Cairo, DejaVu Sans, sans-serif',
                                                'margin': '0',
                                                'padding': '5px'
                                            });

                                            // Add Print CSS for A4 Landscape and Clean Borders
                                            const style = document.createElement('style');
                                            style.innerHTML = `
                                                @page { border: none; size: landscape; margin: 0; }
                                                @media print {
                                                    @page { size: A4 landscape !important; margin: 8mm !important; }
                                                    html, body {
                                                        height: auto;
                                                        width: 100%;
                                                        margin: 0 !important;
                                                        padding: 0 !important;
                                                        background-color: white !important;
                                                        -webkit-print-color-adjust: exact !important;
                                                        print-color-adjust: exact !important;
                                                    }
                                                    table { 
                                                        border-collapse: collapse !important; 
                                                        width: 100% !important; 
                                                        border: 2.5px solid #000 !important; 
                                                        table-layout: fixed !important;
                                                        margin-bottom: 20px !important;
                                                    }
                                                    th, td { 
                                                        border: 1.5px solid #000 !important; 
                                                        padding: 8px 4px !important; 
                                                        vertical-align: top !important; 
                                                        word-wrap: break-word !important; 
                                                        overflow-wrap: break-word !important; 
                                                    }
                                                    th { 
                                                        background-color: #f2f2f2 !important; 
                                                        font-weight: 900 !important; 
                                                        font-size: 15px !important; 
                                                        color: #000 !important; 
                                                        text-align: center !important; 
                                                        -webkit-print-color-adjust: exact;
                                                    }
                                                    td { 
                                                        font-size: 13.5px !important; 
                                                        font-weight: 700 !important; 
                                                        color: #000 !important; 
                                                        line-height: 1.4 !important; 
                                                        vertical-align: middle !important;
                                                    }
                                                    .text-right { text-align: right !important; padding-right: 10px !important; white-space: pre-wrap !important; }
                                                    .text-center { text-align: center !important; }
                                                    .notes-cell { 
                                                        font-size: 12px !important; 
                                                        line-height: 1.3 !important; 
                                                        vertical-align: top !important;
                                                        padding-top: 8px !important;
                                                    }
                                                }
                                            `;
                                            win.document.head.appendChild(style);

                                            // Official Heading (Ministry style)
                                            $body.prepend(`
                                                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; border-bottom: 3px double #000; padding-bottom: 10px;">
                                                    <div style="text-align: center; width: 250px;">
                                                        <h3 style="margin: 0; font-size: 14pt; font-weight: bold;">وزارة الداخلية</h3>
                                                        <h3 style="margin: 5px 0; font-size: 14pt; font-weight: bold;">قطاع التدريب</h3>
                                                        <h4 style="margin: 0; font-size: 12pt; font-weight: bold;">قسم الأفراد</h4>
                                                    </div>
                                                    <div style="text-align: center; flex: 1;">
                                                        <h1 style="font-size: 26pt; font-weight: 900; margin: 10px 0; text-decoration: underline;">${ledgerName}</h1>
                                                        <p style="font-size: 11pt; margin-top: 5px;">كشف مستخرج بتاريخ: ${new Date().toLocaleDateString('ar-EG')}</p>
                                                    </div>
                                                    <div style="width: 250px; text-align: left; font-weight: bold;">
                                                        <p style="margin: 0;">الرقم المسلسل: ${Math.floor(Math.random() * 10000)}</p>
                                                    </div>
                                                </div>
                                            `);

                                            // Professional Table Adjustments
                                            const $table = $(win.document.body).find('table');

                                            // Set balanced widths for Landscape A4 (total ~1000px active area)
                                            const headerCells = $table.find('thead th');
                                            headerCells.each(function (this: HTMLElement) {
                                                const $th = $(this);
                                                const text = $th.text().trim();
                                                $th.addClass('text-center');

                                                if (text === 'م') $th.css('width', '35px');
                                                else if (text === 'الدرجة') $th.css('width', '80px');
                                                else if (text === 'الاسم') $th.css('width', '200px');
                                                else if (text === 'الجهة') $th.css('width', '90px');
                                                else if (text === 'نوع الجزاء') $th.css('width', '90px');
                                                else if (text === 'الجزاء') $th.css('width', '100px');
                                                else if (text === 'توقيع الجزاء') $th.css('width', '140px');
                                                else if (text === 'وصف المخالفة') $th.css('width', '200px');
                                                else if (text === 'ملاحظات') $th.css('width', '350px');
                                            });

                                            $table.find('tbody tr').each(function (this: HTMLElement) {
                                                $(this).find('td').each(function (this: HTMLElement, index: number) {
                                                    const headerText = $table.find('thead th').eq(index).text().trim();
                                                    if (headerText === 'الاسم' || headerText === 'ملاحظات' || headerText === 'وصف المخالفة' || headerText === 'توقيع الجزاء') {
                                                        $(this).addClass('text-right');
                                                        if (headerText === 'ملاحظات' || headerText === 'وصف المخالفة') {
                                                            $(this).addClass('notes-cell');
                                                        }
                                                    } else {
                                                        $(this).addClass('text-center');
                                                    }
                                                });
                                            });

                                            // Official Footer
                                            $body.append(`
                                                <div style="margin-top: 40px; display: flex; justify-content: space-between; padding: 0 40px;">
                                                    <div style="text-align: center;">
                                                        <p style="font-weight: bold; margin-bottom: 50px; text-decoration: underline; font-size: 13pt;">يعتمد مدير الإدارة</p>
                                                        <p style="font-size: 12pt; font-weight: bold;">...........................................</p>
                                                    </div>
                                                    <div style="text-align: center;">
                                                        <p style="font-weight: bold; margin-bottom: 50px; text-decoration: underline; font-size: 13pt;">توقيع رئيس القسم</p>
                                                        <p style="font-size: 12pt; font-weight: bold;">...........................................</p>
                                                    </div>
                                                    <div style="text-align: center;">
                                                        <p style="font-weight: bold; margin-bottom: 50px; text-decoration: underline; font-size: 13pt;">المراجع</p>
                                                        <p style="font-size: 12pt; font-weight: bold;">...........................................</p>
                                                    </div>
                                                </div>
                                                <div style="position: fixed; bottom: 10px; left: 0; right: 0; text-align: center; font-size: 9pt; border-top: 1px solid #000; padding-top: 5px;">
                                                    نظام إدارة شؤون الأفراد والجزاءات - صفحة (1) من (1)
                                                </div>
                                            `);
                                        }
                                    }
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
                                { title: 'م', data: 'serialNumber', className: 'text-center font-bold w-12', render: (d: any) => toArabicNumerals(d) },
                                { title: 'الدرجة', data: 'person_rank_title', className: 'text-center', render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d || '-'}</span>` },
                                {
                                    title: 'الاسم',
                                    data: 'fullName',
                                    className: 'min-w-[200px] text-right',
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

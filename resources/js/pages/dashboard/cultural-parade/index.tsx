import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CustomDataTable } from '@/components/ui/data-table';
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
import { toast } from 'sonner';
import { FileDown, BookOpen, Users, Search, PlusCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import axios from 'axios';
import type { LedgerDefinition, LedgerEntry } from '@/types';
import { LedgerRegisterDialog } from '../ledgers/components/LedgerRegisterDialog';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { router, usePage, Head } from '@inertiajs/react';
import { generateTableColumns, generateCsvString, exportCsvFile } from '@/utils/ledgerFieldRenderers';
import { toArabicNumerals } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { PageGradientHeader } from '@/components/PageGradientHeader';

export default function CulturalParadePage() {
    const { can } = usePermissions();
    const canAdd = can('add-ledger-entries');
    const canEdit = can('edit-ledger-entries');
    const canDelete = can('delete-ledger-entries');

    const { props } = usePage();
    const ledger = (props as any).ledger as LedgerDefinition;

    const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
    const [participantsDialogOpen, setParticipantsDialogOpen] = useState(false);
    const [currentParticipants, setCurrentParticipants] = useState<any[]>([]);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [currentNotes, setCurrentNotes] = useState('');
    const [reasonDialogOpen, setReasonDialogOpen] = useState(false);
    const [currentReason, setCurrentReason] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const tableRef = useRef<any>(null);
    const searchRef = useRef('');

    useEffect(() => {
        searchRef.current = searchQuery;
    }, [searchQuery]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (api) {
                api.ajax.reload(null, false);
            }
        }, 400);

        return () => window.clearTimeout(timeoutId);
    }, [searchQuery]);

    const reloadTable = useCallback(() => {
        try {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (api && api.ajax?.reload) {
                api.ajax.reload(null, false);
            }
        } catch (error) {
            console.error('Error reloading table:', error);
        }
    }, []);

    const ajaxOptions = useMemo(() => {
        if (!ledger) return {};
        return {
            url: `/api/ledgers/${ledger.id}/entries`,
            type: 'GET',
            data: (d: any) => {
                d['search[value]'] = searchRef.current;

                // جلب person_id من الرابط لفلترة النتائج عند الدخول من ملف الفرد
                const urlParams = new URLSearchParams(window.location.search);
                const personId = urlParams.get('person_id');
                if (personId) {
                    d.person_id = personId;
                }

                return d;
            }
        };
    }, [ledger]);

    const tableColumns = useMemo(() => {
        if (!ledger || !ledger.fields) return [];

        const baseColumns = generateTableColumns(ledger);

        if (!canEdit && !canDelete) return baseColumns;

        return [
            ...baseColumns,
            {
                title: 'الإجراءات',
                data: null,
                orderable: false,
                searchable: false,
                className: 'text-center whitespace-nowrap min-w-[150px]',
                render: (_data: unknown, _type: unknown, _row: LedgerEntry, meta: { row: number }) => `
          <div class="flex items-center justify-center gap-2" data-entry-index="${meta.row}">
            ${canEdit ? `
            <button
              class="ledger-entry-edit inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm text-xs font-bold"
              data-entry-id="${_row.id}"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
              تعديل
            </button>` : ''}
            ${canDelete ? `
            <button
              class="ledger-entry-delete inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-sm text-xs font-bold"
              data-entry-id="${_row.id}"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
              حذف
            </button>` : ''}
          </div>
        `,
            },
        ];
    }, [ledger, canEdit, canDelete]);

    const handleOpenNewEntry = useCallback(() => {
        setEditingEntry(null);
        setEditingIndex(null);
        setRegisterDialogOpen(true);
    }, []);

    const handleExportCsv = useCallback(() => {
        if (!ledger || !ledger.fields) return;
        const params = new URLSearchParams();
        params.append('length', '-1');
        fetch(`/api/ledgers/${ledger.id}/entries?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                const allEntries = data.data || [];
                const csvContent = generateCsvString(allEntries, ledger.fields, ledger.id);
                const filename = `${ledger.name.replace(/[()\/]/g, '_')}.csv`;
                exportCsvFile(csvContent, filename);
            })
            .catch(() => toast.error('فشل تصدير البيانات'));
    }, [ledger]);

    const handleCloseDialog = useCallback(() => {
        setRegisterDialogOpen(false);
        setEditingEntry(null);
        setEditingIndex(null);
        reloadTable();
    }, [reloadTable]);

    const handleDelete = useCallback(() => {
        if (!selectedEntryId || !ledger) return;

        axios.delete(`/api/ledgers/${ledger.id}/entries/${selectedEntryId}`)
            .then((response) => {
                if (response.data?.success) {
                    reloadTable();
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
    }, [selectedEntryId, ledger, reloadTable]);

    useEffect(() => {
        if (!ledger) return;
        const handleActionClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            const editButton = target.closest<HTMLButtonElement>('.ledger-entry-edit');
            if (editButton) {
                const entryId = editButton.getAttribute('data-entry-id');
                if (entryId) {
                    axios.get(`/api/ledgers/${ledger.id}/entries/${entryId}`)
                        .then(res => {
                            if (res.data) {
                                setEditingEntry(res.data);
                                setEditingIndex(parseInt(entryId));
                                setRegisterDialogOpen(true);
                            }
                        })
                        .catch(() => toast.error('فشل تحميل البيانات'));
                }
                return;
            }

            const deleteButton = target.closest<HTMLButtonElement>('.ledger-entry-delete');
            if (deleteButton) {
                const entryId = deleteButton.getAttribute('data-entry-id');
                if (entryId) {
                    setSelectedEntryId(entryId);
                    setDeleteDialogOpen(true);
                }
                return;
            }

            const viewParticipantsBtn = target.closest<HTMLButtonElement>('.view-participants-btn');
            if (viewParticipantsBtn) {
                const dataStr = viewParticipantsBtn.getAttribute('data-participants');
                if (dataStr) {
                    try {
                        const data = JSON.parse(decodeURIComponent(dataStr));
                        setCurrentParticipants(data);
                        setParticipantsDialogOpen(true);
                    } catch (e) { console.error('Error parsing participants data', e); }
                }
                return;
            }

            const viewNotesBtn = target.closest<HTMLButtonElement>('.view-notes-btn');
            if (viewNotesBtn) {
                const notes = viewNotesBtn.getAttribute('data-notes');
                if (notes) {
                    try {
                        setCurrentNotes(decodeURIComponent(notes));
                        setNotesDialogOpen(true);
                    } catch (e) { console.error('Error decoding notes data', e); }
                }
                return;
            }

            const viewReasonBtn = target.closest<HTMLButtonElement>('.view-reason-btn');
            if (viewReasonBtn) {
                const reason = viewReasonBtn.getAttribute('data-reason');
                if (reason) {
                    try {
                        setCurrentReason(decodeURIComponent(reason));
                        setReasonDialogOpen(true);
                    } catch (e) { console.error('Error decoding reason data', e); }
                }
                return;
            }
        };
        document.addEventListener('click', handleActionClick);
        return () => document.removeEventListener('click', handleActionClick);
    }, [ledger]);

    if (!can('view-cultural-parade')) {
        return (
            <DashboardLayout>
                <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الطابور الثقافي</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Head title="الطابور الثقافي" />
            <div className="space-y-6" dir="rtl">
                {/* Teams-style Page Header */}
                <PageGradientHeader
                    title="الطابور الثقافي"
                    description="نظام متابعة الأنشطة التوعوية والمحاضرات الثقافية للأفراد"
                    pageInfo={{
                        title: 'دفتر الطابور الثقافي',
                        description: 'هذه الصفحة مخصصة لتوثيق وأرشفة كافة المحاضرات، الندوات، والأنشطة التوعوية التي يتم عقدها للأفراد.',
                        sections: [
                            {
                                title: 'هيكلة البيانات المعروضة',
                                items: [
                                    'موضوع الطابور: عنوان المحاضرة أو النشاط الثقافي.',
                                    'تاريخ الانعقاد: موعد تنفيذ النشاط.',
                                    'المشاركون: القادة والأفراد الذين حضروا المحاضرة.',
                                    'التفاصيل والملاحظات: ملخص للبرنامج الثقافي ومخرجاته.'
                                ]
                            },
                            {
                                title: 'العمليات والأدوات',
                                items: [
                                    'زر "تسجيل نشاط": لإضافة بيانات طابور ثقافي جديد وتوثيق الحضور.',
                                    'أزرار العرض (تفاصيل / مشاركين): تتيح لك الاطلاع السريع على القائمة الكاملة للحضور ومحاور المحاضرة في نافذة منبثقة دون مغادرة الصفحة.',
                                    'الفلترة السريعة: ابحث باسم الموضوع، القائد، أو التاريخ لسهولة استرجاع السجلات القديمة.',
                                    'زر الاستخراج (Excel): يُمكّنك من سحب الكشف بالكامل للطباعة أو الإرسال.'
                                ]
                            }
                        ],
                        tips: [
                            'إذا كنت قادماً من "ملف فرد معين"، سيعرض لك النظام تلقائياً السجلات التي تخص هذا الفرد فقط، مع إتاحة زر للرجوع المباشر لملفه.'
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">الطابور الثقافي</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                نظام متابعة الأنشطة التوعوية والمحاضرات الثقافية للأفراد
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <BookOpen className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                    <div className="flex gap-4 w-full">
                        <Input
                            type="text"
                            placeholder="ابحث بموضوع الطابور، القادة، أو التاريخ..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-11 sm:h-11 md:h-12 text-sm sm:text-base border-slate-200"
                        />
                    </div>
                    {canAdd && (
                        <Button
                            onClick={handleOpenNewEntry}
                            className="bg-blue-600 hover:bg-blue-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base px-6 rounded-md font-bold whitespace-nowrap"
                        >
                            <PlusCircle className="w-4 h-4" />
                            تسجيل نشاط
                        </Button>
                    )}
                    <Button
                        className="bg-green-600 hover:bg-green-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base px-6 rounded-md font-bold whitespace-nowrap"
                        onClick={() => {
                            const api = tableRef.current?.getApi?.();
                            if (api) {
                                api.button('.buttons-excel').trigger();
                            }
                        }}
                    >
                        <span>إستخراج Excel</span>
                        <FileDown className="w-4 h-4" />
                    </Button>
                    {(new URLSearchParams(window.location.search).get('person_id')) && (
                        <Button
                            variant="outline"
                            className="gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base px-6 rounded-md font-bold whitespace-nowrap border-slate-300"
                            onClick={() => window.history.back()}
                        >
                            <ArrowRight className="w-4 h-4 rotate-180" />
                            <span>رجوع للملف</span>
                        </Button>
                    )}
                </div>

                {/* Content Section with CardHeader Actions */}
                <div className="grid grid-cols-1 gap-6 pb-20">
                    <Card className="border-0 shadow-lg bg-white dark:bg-slate-800 rounded-3xl overflow-hidden">
                        <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                            <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                                <div className="flex items-center gap-2 flex-row-reverse">
                                    <BookOpen className="w-5 h-5 text-blue-600" />
                                    <span className="text-right font-bold">سجل الطابور الثقافي</span>
                                </div>
                            </CardTitle>
                        </CardHeader>
                        <div className="p-4 md:p-6">
                            {/* Data Table */}
                            <div className="w-full rounded-2xl overflow-hidden border border-slate-50 dark:border-slate-900 bg-white">
                                <CustomDataTable
                                    ref={tableRef}
                                    columns={tableColumns}
                                    ajax={ajaxOptions}
                                    options={{
                                        processing: true,
                                        serverSide: true,
                                        scrollX: true,
                                        searching: false,
                                        ordering: true,
                                        layout: {
                                            topStart: 'buttons',
                                        },
                                        buttons: [
                                            'copy',
                                            'csv',
                                            'excel',
                                            'pdf',
                                            'print',
                                            'colvis',
                                        ],
                                        language: {
                                            emptyTable: `<div class="text-center py-10 text-slate-500 font-bold">لا توجد سجلات حالية للبرنامج الثقافي</div>`,
                                            zeroRecords: "لم يتم العثور على نتائج تطابق هذا البحث",
                                            info: "عرض _START_ إلى _END_ من أصل _TOTAL_ نشاط",
                                            infoEmpty: "عرض 0 إلى 0 من أصل 0 سجل",
                                            infoFiltered: "(تمت التصفية من إجمالي _MAX_ نشاط)",
                                            lengthMenu: "عرض _MENU_",
                                            search: "بحث:",
                                            loadingRecords: "جاري التحميل...",
                                            processing: "جاري المعالجة...",
                                            paginate: {
                                                first: "الأول",
                                                last: "الأخير",
                                                next: "التالي",
                                                previous: "السابق"
                                            }
                                        },
                                        drawCallback: function () {
                                            const searchTerm = searchRef.current;
                                            if (!searchTerm || searchTerm.trim().length === 0) return;

                                            let tbody: HTMLElement | null = null;
                                            try {
                                                tbody = (this as any).api().table().body() as HTMLElement;
                                            } catch (e) {
                                                try {
                                                    tbody = tableRef.current?.getApi?.()?.table?.()?.body?.() as HTMLElement;
                                                } catch (e2) { }
                                            }
                                            if (!tbody) return;

                                            const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                            const regex = new RegExp(`(${escaped})`, 'gi');

                                            tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
                                                if (td.querySelector('.ledger-entry-edit, .ledger-entry-delete')) return;

                                                const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
                                                const textNodes: Text[] = [];
                                                while (walker.nextNode()) {
                                                    textNodes.push(walker.currentNode as Text);
                                                }

                                                textNodes.forEach((node) => {
                                                    const text = node.textContent || '';
                                                    if (!regex.test(text)) return;
                                                    regex.lastIndex = 0;

                                                    const span = document.createElement('span');
                                                    span.innerHTML = text.replace(
                                                        regex,
                                                        '<mark class="bg-yellow-200 dark:bg-yellow-500/40 text-slate-900 dark:text-slate-100 rounded-sm px-0.5 font-bold shadow-sm">$1</mark>'
                                                    );
                                                    node.parentNode?.replaceChild(span, node);
                                                });
                                            });
                                        },
                                    } as any}
                                    className="ledger-table cultural-parade-table"
                                    search={searchQuery}
                                />
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Dialog for adding/editing entries */}
            <LedgerRegisterDialog
                open={registerDialogOpen}
                ledger={registerDialogOpen ? ledger : null}
                entry={editingEntry}
                entryIndex={editingIndex}
                onClose={handleCloseDialog}
                onRefresh={reloadTable}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">
                            تأكيد حذف السجل؟
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                            سيتم حذف هذا السجل الثقافي نهائياً. هل أنت متأكد من رغبتك في المتابعة؟
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-red-500/20 active:scale-95 transition-all text-base"
                        >
                            نعم، أحذف السجل
                        </AlertDialogAction>
                        <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base">
                            تراجع
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Participants List Dialog */}
            <Dialog open={participantsDialogOpen} onOpenChange={setParticipantsDialogOpen}>
                <DialogContent className="max-w-md" dir="rtl">
                    <DialogHeader>
                        <DialogTitle className="text-right text-xl font-bold text-slate-800 dark:text-slate-100">
                            الأفراد المشاركون ({toArabicNumerals(currentParticipants.length)})
                        </DialogTitle>
                    </DialogHeader>
                    <div className="max-h-[60vh] overflow-y-auto mt-4 px-1 custom-scrollbar">
                        {currentParticipants && currentParticipants.length > 0 ? (
                            <ul className="space-y-2">
                                {currentParticipants.map((p: any, idx: number) => (
                                    <li key={idx} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 group hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs ring-2 ring-white dark:ring-slate-900 shadow-sm">
                                            {toArabicNumerals(idx + 1)}
                                        </div>
                                        <span
                                            className="text-sm font-semibold text-slate-700 dark:text-slate-200 text-right flex-1 cursor-pointer hover:text-blue-600 hover:underline transition-colors"
                                            onClick={() => {
                                                const id = p.value || p.id;
                                                if (id) router.visit(`/personnel/view/${id}`);
                                            }}
                                        >
                                            {p.label || p.name || 'غير معرف'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-8 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                                <p>لا يوجد مشاركين مسجلين</p>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Notes View Dialog */}
            <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
                <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-file-text">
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

            {/* Reason View Dialog */}
            <Dialog open={reasonDialogOpen} onOpenChange={setReasonDialogOpen}>
                <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-file-text">
                                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
                            </svg>
                            التفاصيل
                        </DialogTitle>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">
                            {currentReason || 'لا توجد تفاصيل مسجلة.'}
                        </p>
                    </div>
                    <div className="flex justify-end mt-4">
                        <Button
                            variant="outline"
                            onClick={() => setReasonDialogOpen(false)}
                            className="rounded-xl px-8"
                        >
                            إغلاق
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}

import { useRef, useState, useEffect } from 'react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Search, Plus, X } from 'lucide-react';
import { toArabicNumerals, formatDateArabic, formatDateTimeArabic } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { LedgerRegisterDialog } from '../../ledgers/components/LedgerRegisterDialog';
import type { LedgerDefinition, LedgerEntry } from '../../../../types';
import { usePermissions } from '@/hooks/usePermissions';
import axios from 'axios';
import { router } from '@inertiajs/react'; // Add router import
import { route } from 'ziggy-js';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface MissionsManagementProps {
    type: 'internal_mission' | 'external_mission' | 'un_mission' | 'daily_mission';
    onRefreshCounts?: () => void;
    countMode?: 'active' | 'all';
}

export function MissionsManagement({ type, onRefreshCounts, countMode = 'active' }: MissionsManagementProps) {
    const { can } = usePermissions();
    const canAdd = can('add-missions') || can('add-ledger-entries');
    const canEdit = can('edit-missions') || can('edit-ledger-entries');
    const canDelete = can('delete-missions') || can('delete-ledger-entries');
    const [searchValue, setSearchValue] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    });
    const [ledger, setLedger] = useState<LedgerDefinition | null>(null);
    const [ledgerRegisterOpen, setLedgerRegisterOpen] = useState(false);
    const [editingLedgerEntry, setEditingLedgerEntry] = useState<LedgerEntry | null>(null);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [currentNotes, setCurrentNotes] = useState('');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<any>(null);

    const handleOpenNewEntry = () => {
        setEditingLedgerEntry(null);
        setLedgerRegisterOpen(true);
    };

    // Dynamic ledger mapping based on mission type
    const ledgerIdMap = {
        'un_mission': 'peacekeeping-mission-ledger',
        'internal_mission': 'internal-mission-ledger',
        'external_mission': 'external-mission-ledger',
        'daily_mission': 'daily-mission-ledger'
    };
    const currentLedgerId = ledgerIdMap[type];

    // Fetch ledger definition once
    useEffect(() => {
        fetch(`/api/ledgers/${currentLedgerId}/export/fields`)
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
    }, [currentLedgerId]);

    const countModeRef = useRef(countMode);
    const typeRef = useRef(type);
    const searchRef = useRef(searchValue);
    const ledgerTableRef = useRef<any>(null);

    // Sync refs with props
    useEffect(() => {
        countModeRef.current = countMode;
        typeRef.current = type;
        searchRef.current = searchValue;
    }, [countMode, type, searchValue]);

    // Force table reload when countMode or type changes
    useEffect(() => {
        if (ledgerTableRef.current) {
            const api = ledgerTableRef.current.getApi?.() || ledgerTableRef.current.dt?.();
            if (api && api.ajax?.reload) {
                // If the type (ledger) changed, we should update the URL too
                const newUrl = `/api/ledgers/${ledgerIdMap[typeRef.current]}/entries`;
                if (api.ajax.url() !== newUrl) {
                    api.ajax.url(newUrl).load(null, false);
                } else {
                    api.ajax.reload(null, false);
                }
            }
        }
    }, [countMode, type]);

    const handleClearSearch = () => {
        setSearchValue('');
        searchRef.current = '';

        // Remove search param from URL without refreshing
        const url = new URL(window.location.href);
        url.searchParams.delete('search');
        window.history.replaceState({}, '', url);

        ledgerTableRef.current?.getApi?.().ajax.reload(null, false);
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-800">
                <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                    <CardTitle className="flex items-center justify-between flex-row-reverse gap-3 text-slate-800 dark:text-slate-100">
                        <div className="flex items-center gap-2 flex-row-reverse">
                            {canAdd && (
                                <Button
                                    size="sm"
                                    className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-lg shadow-green-500/30 flex-row-reverse gap-2 px-4 h-9"
                                    onClick={handleOpenNewEntry}
                                >
                                    <Plus className="w-4 h-4" />
                                    إضافة قيد جديد
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.visit(`/ledgers/${currentLedgerId}`)}
                                className="flex-row-reverse gap-2 h-9 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                            >
                                <Search className="w-4 h-4" />
                                عرض الدفتر
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.history.back()}
                                className="flex-row-reverse gap-2 h-9 border-slate-200 dark:border-slate-700"
                            >
                                <ArrowRight className="w-4 h-4" />
                                رجوع
                            </Button>
                        </div>
                        <span className="text-right font-mono font-semibold">
                            {ledger?.name || 'تحميل البيانات...'}
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-5 pt-4 sm:pt-6">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                        <div className="relative flex-1 group">
                            <Input
                                type="text"
                                placeholder="ابحث في المسجلين بالدفتر (بالاسم، رقم الشرطة، أو المكان)..."
                                value={searchValue}
                                onChange={(e) => {
                                    setSearchValue(e.target.value);
                                    searchRef.current = e.target.value;
                                }}
                                className="h-11 sm:h-11 md:h-12 text-sm sm:text-base pr-10"
                            />
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            {searchValue && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleClearSearch}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 h-8 px-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                >
                                    <X className="w-4 h-4 ml-1" />
                                    إلغاء الفلتر
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <CustomDataTable
                            ref={ledgerTableRef}
                            ajax={{
                                url: `/api/ledgers/${currentLedgerId}/entries`,
                                data: (d: any) => {
                                    d.search = { value: searchRef.current, regex: false };
                                    if (countModeRef.current === 'active') {
                                        d.active_today = 'true';
                                    }
                                    d.status = 'active'; // Default to active for these dashboard views
                                }
                            }}
                            onInit={(e: any) => {
                                // Event Delegation for Table Actions
                                const api = (ledgerTableRef.current as any)?.getApi();
                                const tbody = api?.table().body();

                                if (tbody) {
                                    tbody.addEventListener('click', (event: MouseEvent) => {
                                        const target = event.target as HTMLElement;

                                        // Edit Button
                                        const editBtn = target.closest('.ledger-edit-btn');
                                        if (editBtn) {
                                            const index = editBtn.getAttribute('data-index');
                                            const rowData = api.row(index).data();
                                            setEditingLedgerEntry(rowData);
                                            setLedgerRegisterOpen(true);
                                            return;
                                        }

                                        // Delete Button
                                        const deleteBtn = target.closest('.ledger-delete-btn');
                                        if (deleteBtn) {
                                            const index = deleteBtn.getAttribute('data-index');
                                            const rowData = api.row(index).data();
                                            setItemToDelete(rowData);
                                            setDeleteDialogOpen(true);
                                            return;
                                        }

                                        // Name View Link
                                        const nameLink = target.closest('[data-action="view-name"]');
                                        if (nameLink) {
                                            const personId = nameLink.getAttribute('data-person-id');
                                            if (personId) {
                                                router.visit(`/personnel/view/${personId}`);
                                            }
                                            return;
                                        }

                                        // View Notes Button
                                        const notesBtn = target.closest('.view-notes-btn');
                                        if (notesBtn) {
                                            const notes = notesBtn.getAttribute('data-notes');
                                            if (notes) {
                                                setCurrentNotes(decodeURIComponent(notes));
                                                setNotesDialogOpen(true);
                                            }
                                            return;
                                        }
                                    });
                                }
                            }}
                            options={{
                                processing: true,
                                serverSide: true,
                                scrollX: true,
                                searching: false,
                                buttons: ['excel', 'pdf', 'print'],
                                drawCallback: function () {
                                    const dtApi = (this as any).api();
                                    const tbody = dtApi.table().body();
                                    if (!tbody) return;

                                    // Highlight search text
                                    const searchTerm = searchRef.current;

                                    // 1. First cleanup: Remove any existing highlight spans from previous draws
                                    tbody.querySelectorAll('span[data-hl="1"]').forEach((span: Element) => {
                                        const parent = span.parentNode;
                                        if (parent) {
                                            const textNode = document.createTextNode(span.textContent || '');
                                            parent.replaceChild(textNode, span);
                                            parent.normalize();
                                        }
                                    });

                                    // 2. Apply new highlights if there's a search term
                                    if (!searchTerm || searchTerm.trim().length === 0) return;

                                    const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                    const regex = new RegExp(`(${escaped})`, 'gi');

                                    tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
                                        // Skip cells with action buttons to avoid breaking icons
                                        if (td.querySelector('.action-btn') || td.querySelector('button') || td.querySelector('svg')) return;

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
                            columns={type === 'un_mission' ? [
                                { title: 'م', data: 'DT_RowIndex', className: 'text-center font-bold w-12', orderable: false, searchable: false, render: (d: any) => toArabicNumerals(d) },
                                { title: 'الدرجة', data: 'person_rank_title', className: 'text-center', render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d || '-'}</span>`, searchable: false },
                                {
                                    title: 'الاسم',
                                    data: 'person_name_full',
                                    className: 'min-w-[200px] text-right',
                                    render: (d: any, _type: any, row: any) => `<span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.personId}" data-action="view-name">${d || (row.fullName || '-')}</span>`,
                                    searchable: false
                                },
                                { title: 'رقم الشرطة', data: 'person_police_number', className: 'text-center font-semibold', render: (d: any) => toArabicNumerals(d || '-'), searchable: false },
                                { title: 'الدولة', data: 'country', className: 'text-center font-bold', searchable: false },
                                { title: 'الجهة الموفد إليها', data: 'destinationEntity', className: 'text-center font-bold', searchable: false },
                                { title: 'تاريخ السفر', data: 'travelDate', className: 'text-center font-semibold', render: (d: any) => formatDateArabic(d), searchable: false },
                                { title: 'تاريخ العودة', data: 'returnDate', className: 'text-center font-semibold', render: (d: any) => formatDateArabic(d), searchable: false },
                                {
                                    title: 'ملاحظات',
                                    data: 'notes',
                                    className: 'text-center',
                                    searchable: false,
                                    render: (data: any) => {
                                        if (!data) return '-';
                                        return `<button class="view-notes-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm" data-notes="${encodeURIComponent(data)}" title="عرض الملاحظات"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg></button>`;
                                    }
                                },
                                { title: 'القرار الوزاري', data: 'ministerialDecisionNumber', className: 'text-center font-black text-blue-600', render: (d: any) => d ? toArabicNumerals(d) : '-', searchable: false },
                                ...(canEdit || canDelete ? [{
                                    title: 'الإجراءات',
                                    data: null,
                                    className: 'text-center w-24',
                                    render: (_: any, __: any, ___: any, meta: any) => `
                                        <div class="flex items-center justify-center gap-1">
                                            ${canEdit ? `
                                            <button class="ledger-edit-btn action-btn px-2 py-1.5 rounded-lg hover:bg-amber-50 text-amber-600 hover:text-amber-700 border border-amber-200 hover:border-amber-300 transition-all shadow-sm" data-index="${meta.row}" title="تعديل">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                            </button>` : ''}
                                            ${canDelete ? `
                                            <button class="ledger-delete-btn action-btn px-2 py-1.5 rounded-lg hover:bg-red-50 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 transition-all shadow-sm" data-index="${meta.row}" title="حذف">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>` : ''}
                                        </div>
                                    `
                                }] : [])
                            ] : [
                                { title: 'م', data: 'DT_RowIndex', className: 'text-center font-bold w-12', orderable: false, searchable: false, render: (d: any) => toArabicNumerals(d) },
                                { title: 'الدرجة', data: 'person_rank_title', className: 'text-center', render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d || '-'}</span>`, searchable: false },
                                {
                                    title: 'الاسم',
                                    data: 'person_name_full',
                                    className: 'min-w-[200px] text-right',
                                    render: (d: any, _type: any, row: any) => `<span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.personId}" data-action="view-name">${d || (row.fullName || '-')}</span>`,
                                    searchable: false
                                },
                                { title: 'رقم الشرطة', data: 'person_police_number', className: 'text-center font-semibold', render: (d: any) => toArabicNumerals(d || '-'), searchable: false },
                                { title: 'جهة العمل', data: 'workUnit', className: 'text-center min-w-[120px]', searchable: false },
                                { title: 'المكان', data: 'location', className: 'text-center font-bold', searchable: false },
                                { title: 'تاريخ القيام', data: 'travelDate', className: 'text-center font-semibold', render: (d: any) => formatDateArabic(d), searchable: false },
                                { title: 'تاريخ العودة', data: 'returnDate', className: 'text-center font-semibold', render: (d: any) => formatDateArabic(d), searchable: false },
                                ...(type === 'daily_mission' ? [
                                    { title: 'الإجراءات', data: 'actionsTaken', className: 'text-center', searchable: false }
                                ] : []),
                                {
                                    title: 'ملاحظات',
                                    data: 'notes',
                                    className: 'text-center',
                                    searchable: false,
                                    render: (data: any) => {
                                        if (!data) return '-';
                                        return `<button class="view-notes-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm" data-notes="${encodeURIComponent(data)}" title="عرض الملاحظات"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg></button>`;
                                    }
                                },
                                ...(canEdit || canDelete ? [{
                                    title: 'إدارة',
                                    data: null,
                                    className: 'text-center w-24',
                                    render: (_: any, __: any, ___: any, meta: any) => `
                                        <div class="flex items-center justify-center gap-1">
                                            ${canEdit ? `
                                            <button class="ledger-edit-btn action-btn px-2 py-1.5 rounded-lg hover:bg-amber-50 text-amber-600 hover:text-amber-700 border border-amber-200 hover:border-amber-300 transition-all shadow-sm" data-index="${meta.row}" title="تعديل">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                            </button>` : ''}
                                            ${canDelete ? `
                                            <button class="ledger-delete-btn action-btn px-2 py-1.5 rounded-lg hover:bg-red-50 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 transition-all shadow-sm" data-index="${meta.row}" title="حذف">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>` : ''}
                                        </div>
                                    `
                                }] : [])
                            ]}
                        />
                    </div>
                </CardContent>
            </Card>

            {ledger && (
                <LedgerRegisterDialog
                    open={ledgerRegisterOpen}
                    ledger={ledger}
                    entry={editingLedgerEntry}
                    entryIndex={editingLedgerEntry?.id || null}
                    onClose={() => {
                        setLedgerRegisterOpen(false);
                        setEditingLedgerEntry(null);
                    }}
                    onRefresh={() => {
                        (ledgerTableRef.current as any)?.getApi().ajax.reload();
                        onRefreshCounts?.();
                    }}
                />
            )}

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-right">هل أنت متأكد من حذف هذا القيد؟</AlertDialogTitle>
                        <AlertDialogDescription className="text-right">
                            لا يمكن التراجع عن هذا الإجراء وسيتم حذف البيانات بشكل نهائي من الدفتر.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                        <AlertDialogAction
                            onClick={() => {
                                if (itemToDelete) {
                                    axios.delete(`/api/ledgers/${currentLedgerId}/entries/${itemToDelete.id}`)
                                        .then(() => {
                                            toast.success('تم حذف القيد بنجاح');
                                            (ledgerTableRef.current as any).getApi().ajax.reload();
                                            onRefreshCounts?.();
                                        })
                                        .catch(() => toast.error('حدث خطأ أثناء الحذف'))
                                        .finally(() => {
                                            setItemToDelete(null);
                                            setDeleteDialogOpen(false);
                                        });
                                }
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            نعم، احذف
                        </AlertDialogAction>
                        <AlertDialogCancel onClick={() => setItemToDelete(null)}>
                            إلغاء
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
                <DialogContent aria-describedby={undefined} className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">الملاحظات التفصيلية</DialogTitle>
                        <DialogDescription className="text-right sr-only">
                            تفاصيل الملاحظات المسجلة لهذا القيد
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">{currentNotes || 'لا توجد ملاحظات مسجلة.'}</p>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

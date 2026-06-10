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
import { FileDown, Users, Search, PlusCircle, ShieldAlert, TrendingUp, ArrowRight, Printer, Clock, PauseCircle } from 'lucide-react';
import axios from 'axios';
import type { LedgerDefinition, LedgerEntry } from '@/types';
import { LedgerRegisterDialog } from '../ledgers/components/LedgerRegisterDialog';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { router, usePage, Head } from '@inertiajs/react';
import { generateTableColumns, generateCsvString, exportCsvFile } from '@/utils/ledgerFieldRenderers';
import { toArabicNumerals, formatDateForInput, formatDateArabic } from '@/lib/utils';
import { route } from 'ziggy-js';
import { usePermissions } from '@/hooks/usePermissions';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { Label } from '@/components/ui/label';
import { Calendar } from 'lucide-react';
import { ReminderSection } from '@/components/ReminderSection';

export default function PromotionsPage() {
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
    const [searchQuery, setSearchQuery] = useState('');
    const tableRef = useRef<any>(null);
    const eligibleTable6Ref = useRef<any>(null);
    const eligibleTable12Ref = useRef<any>(null);
    const searchRef = useRef('');

    const [eligibleLoading, setEligibleLoading] = useState(false);
    const [eligiblePersonnel6, setEligiblePersonnel6] = useState<any[]>([]);
    const [eligiblePersonnel12, setEligiblePersonnel12] = useState<any[]>([]);
    const [promotionConfirmOpen, setPromotionConfirmOpen] = useState(false);
    const [selectedForPromotion, setSelectedForPromotion] = useState<any>(null);
    const [selectedPromotionDate, setSelectedPromotionDate] = useState<string>('');
    const [decisionNumber, setDecisionNumber] = useState<string>('');
    const [activeTab, setActiveTab] = useState(() => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('tab') || 'eligible-6';
    });

    const [enableReminder, setEnableReminder] = useState(false);
    const [remindAt, setRemindAt] = useState('');
    const [remindTime, setRemindTime] = useState('');
    const [frequency, setFrequency] = useState('once');

    // Postpone dialog state
    const [postponeDialogOpen, setPostponeDialogOpen] = useState(false);
    const [selectedForPostpone, setSelectedForPostpone] = useState<any>(null);
    const [postponeReason, setPostponeReason] = useState('');
    const [postponeUntil, setPostponeUntil] = useState('');
    const [postponeNotes, setPostponeNotes] = useState('');
    const [postponeLoading, setPostponeLoading] = useState(false);
    const [selectedPersonnelIds, setSelectedPersonnelIds] = useState<Set<string>>(new Set());
    const [selectedHistoryEntryIds, setSelectedHistoryEntryIds] = useState<Set<string>>(new Set());
    const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
    const [bulkPostponeOpen, setBulkPostponeOpen] = useState(false);
    const [bulkPostponeReason, setBulkPostponeReason] = useState('');
    const [bulkPostponeUntil, setBulkPostponeUntil] = useState('');
    const [bulkPostponeNotes, setBulkPostponeNotes] = useState('');
    const [bulkPostponeLoading, setBulkPostponeLoading] = useState(false);
    const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
    const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);
    const [isPrinting, setIsPrinting] = useState(false);
    const selectedPersonnelIdsRef = useRef(selectedPersonnelIds);
    const selectedHistoryEntryIdsRef = useRef(selectedHistoryEntryIds);

    useEffect(() => {
        selectedPersonnelIdsRef.current = selectedPersonnelIds;
    }, [selectedPersonnelIds]);

    useEffect(() => {
        selectedHistoryEntryIdsRef.current = selectedHistoryEntryIds;
    }, [selectedHistoryEntryIds]);

    useEffect(() => {
        setSelectedPersonnelIds(new Set());
        setSelectedHistoryEntryIds(new Set());
    }, [activeTab]);
    // Calculate nearest cutoff month (June 2 or December 2) — same logic as backend
    const promotionMonth = useMemo(() => {
        const now = new Date();
        const year = now.getFullYear();
        const candidates = [
            new Date(year, 5, 2),     // June 2 this year
            new Date(year, 11, 2),    // Dec 2 this year
            new Date(year + 1, 5, 2), // June 2 next year
            new Date(year + 1, 11, 2) // Dec 2 next year
        ];
        let nearest = candidates.find(c => c >= now);
        if (!nearest) nearest = candidates[2];
        return nearest.getMonth() === 5 ? 6 : 12;
    }, []);

    const fetchEligible = useCallback(() => {
        setEligibleLoading(true);
        Promise.all([
            axios.get(route('api.promotions.eligible', { month: 6 })),
            axios.get(route('api.promotions.eligible', { month: 12 }))
        ])
            .then(([res6, res12]) => {
                const arr6 = Array.isArray(res6.data) ? res6.data : (res6.data.data || []);
                const arr12 = Array.isArray(res12.data) ? res12.data : (res12.data.data || []);
                setEligiblePersonnel6(arr6);
                setEligiblePersonnel12(arr12);
                setEligibleLoading(false);
            })
            .catch(() => {
                toast.error('فشل تحميل قائمة المستحقين');
                setEligibleLoading(false);
            });
    }, []);

    useEffect(() => {
        fetchEligible();
    }, [fetchEligible]);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const tab = urlParams.get('tab');
        if (tab && tab !== activeTab) {
            setActiveTab(tab);
        }
    }, [window.location.search]);

    useEffect(() => {
        const containerId = activeTab === 'eligible-6' ? '#eligible-table-6-container' : '#eligible-table-12-container';
        const container = document.querySelector(containerId);
        if (container) {
            const checkboxes = container.querySelectorAll<HTMLInputElement>('.eligible-row-checkbox');
            checkboxes.forEach(cb => {
                const pid = cb.getAttribute('data-person-id');
                if (pid) {
                    cb.checked = selectedPersonnelIds.has(pid);
                }
            });
            const allCheckboxes = container.querySelectorAll('.eligible-row-checkbox');
            const checkedCheckboxes = container.querySelectorAll('.eligible-row-checkbox:checked');
            const selectAllCb = container.querySelector('#select-all-eligible-6, #select-all-eligible-12') as HTMLInputElement;
            if (selectAllCb) {
                selectAllCb.checked = allCheckboxes.length > 0 && allCheckboxes.length === checkedCheckboxes.length;
            }
        }
    }, [selectedPersonnelIds, activeTab]);

    const handleTabChange = (value: string) => {
        if (value === activeTab) return;
        setActiveTab(value);

        const url = new URL(window.location.href);
        url.searchParams.set('tab', value);
        window.history.pushState(window.history.state, '', url.toString());
    };

    useEffect(() => {
        const handlePopState = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const tab = urlParams.get('tab') || 'eligible';
            setActiveTab(tab);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    useEffect(() => {
        searchRef.current = searchQuery;
    }, [searchQuery]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (api) {
                api.ajax.reload(null, false);
            }
            const eApi6 = eligibleTable6Ref.current?.getApi?.() || eligibleTable6Ref.current?.dt?.() || eligibleTable6Ref.current?.api?.();
            if (eApi6) {
                eApi6.ajax.reload(null, false);
            }
            const eApi12 = eligibleTable12Ref.current?.getApi?.() || eligibleTable12Ref.current?.dt?.() || eligibleTable12Ref.current?.api?.();
            if (eApi12) {
                eApi12.ajax.reload(null, false);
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
                d.q = searchRef.current;
                return d;
            }
        };
    }, [ledger]);

    const tableColumns = useMemo(() => {
        if (!ledger || !ledger.fields) return [];

        const baseColumns = generateTableColumns(ledger);
        const finalColumns = [...baseColumns];

        if (canDelete) {
            finalColumns.unshift({
                title: '<input type="checkbox" id="select-all-history" class="rounded border-slate-300 cursor-pointer" />',
                data: null,
                orderable: false,
                searchable: false,
                className: 'text-center w-[40px] checkbox-column no-print no-export select-col',
                width: '40px',
                render: (data: any, type: any, row: any) => {
                    return `<input type="checkbox" class="history-row-checkbox rounded border-slate-300 cursor-pointer" data-entry-id="${row.id}" />`;
                }
            });
        }

        if (!canEdit && !canDelete) return finalColumns;

        return [
            ...finalColumns,
            {
                title: 'الإجراءات',
                data: null,
                orderable: false,
                searchable: false,
                className: 'text-center whitespace-nowrap min-w-[150px] no-print no-export',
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

    const getEligibleColumns = useCallback((targetMonth: number) => [
        {
            title: `<input type="checkbox" id="select-all-eligible-${targetMonth}" class="rounded border-slate-300 cursor-pointer" />`,
            data: null,
            orderable: false,
            searchable: false,
            className: 'text-center w-[40px] checkbox-column no-print no-export select-col',
            width: '40px',
            render: (data: any, type: any, row: any) => {
                return `<input type="checkbox" class="eligible-row-checkbox rounded border-slate-300 cursor-pointer" data-person-id="${row.id}" data-due-date="${row.due_date || ''}" />`;
            }
        },
        {
            title: 'م',
            data: 'DT_RowIndex',
            orderable: false,
            searchable: false,
            className: 'text-center font-bold',
            render: (data: string) => toArabicNumerals(data),
            width: '35px',
        },
        {
            title: 'الدرجة الحالية',
            data: 'current_rank.title',
            className: 'text-center w-[1%] whitespace-nowrap',
            searchable: false,
            orderable: true,
            width: '90px',
            render: (data: string, type: any, row: any) => {
                const rankTitle = data || (row.current_rank && row.current_rank.title) || (row.rank && row.rank.title) || '-';
                return `
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-blue-200 text-blue-700 bg-blue-50">
                    ${rankTitle}
                </span>
            `;
            }
        },
        {
            title: 'الاسم',
            data: 'name',
            className: 'text-right min-w-[150px]',
            searchable: false,
            orderable: true,
            width: '180px',
            render: (data: string, type: any, row: any) => {
                const name = data || row.name || '-';
                const policeNumber = row.police_number || (row.personnel && row.personnel.police_number) || '-';
                const personId = row.id || (row.personnel && row.personnel.id);
                const viewUrl = personId ? `/personnel/view/${personId}` : '#';

                return `
                <div>
                    <a href="${viewUrl}" class="font-bold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline transition-colors cursor-pointer">${name}</a>
                    <div class="text-[10px] text-slate-400">رقم الشرطة: ${toArabicNumerals(policeNumber)}</div>
                </div>
            `;
            }
        },
        {
            title: 'المدة الفعلية (منذ آخر ترقية)',
            data: 'actual_years',
            className: 'text-center w-[1%] whitespace-nowrap',
            searchable: false,
            orderable: true,
            width: '130px',
            render: (data: string, type: any, row: any) => {
                const parts = [];
                if (row.actual_years > 0) parts.push(`${toArabicNumerals(row.actual_years)} سنة`);
                if (row.actual_months > 0) parts.push(`${toArabicNumerals(row.actual_months)} شهر`);
                if (row.actual_days > 0) parts.push(`${toArabicNumerals(row.actual_days)} يوم`);

                return parts.length > 0
                    ? `<span class="font-bold text-sm text-slate-800 dark:text-slate-100">${parts.join(' و ')}</span>`
                    : '<span class="text-slate-400">-</span>';
            }
        },
        {
            title: targetMonth === 6
                ? `مدة الخدمة حتى شهر ${toArabicNumerals('6')}`
                : `مدة الخدمة حتى شهر ${toArabicNumerals('12')}`,
            data: 'years_service',
            className: 'text-right w-[1%] whitespace-nowrap',
            searchable: false,
            orderable: true,
            width: '130px',
            render: (data: string, type: any, row: any) => {
                const parts = [];
                if (row.years_service > 0) parts.push(`${toArabicNumerals(row.years_service)} سنة`);
                if (row.months_service > 0) parts.push(`${toArabicNumerals(row.months_service)} شهر`);
                if (row.days_service > 0) parts.push(`${toArabicNumerals(row.days_service)} يوم`);

                const durationText = parts.length > 0
                    ? `<span class="font-bold text-slate-800 dark:text-slate-200">${parts.join(' و ')}</span>`
                    : '<span class="text-slate-400">أقل من يوم</span>';

                return `
                    <div>
                        ${durationText}
                    </div>
                `;
            }
        },
        {
            title: 'تاريخ الاستحقاق',
            data: 'due_date',
            className: 'text-center font-bold w-[1%] whitespace-nowrap',
            searchable: false,
            orderable: true,
            width: '95px',
            render: (data: string) => {
                if (!data || data === '-') return '/';
                const parts = data.split(/[-/]/);
                if (parts.length === 3) {
                    const y = parts[0].length === 4 ? parts[0] : parts[2];
                    const d = parts[0].length === 4 ? parts[2] : parts[0];
                    const m = parts[1];
                    return `<span dir="ltr" class="font-bold text-slate-800 dark:text-slate-200">${toArabicNumerals(`${y}/${m}/${d}`)}</span>`;
                }
                return `<span dir="ltr" class="font-bold text-slate-800 dark:text-slate-200">${toArabicNumerals(data.replace(/-/g, '/'))}</span>`;
            }
        },
        {
            title: 'تاريخ التعيين',
            data: 'hire_date_formatted',
            className: 'text-center w-[1%] whitespace-nowrap',
            searchable: false,
            orderable: true,
            width: '95px',
            render: (data: string) => {
                if (!data || data === '-') return '<span class="text-slate-400">/</span>';
                const parts = data.split(/[-/]/);
                if (parts.length === 3) {
                    const y = parts[0].length === 4 ? parts[0] : parts[2];
                    const d = parts[0].length === 4 ? parts[2] : parts[0];
                    const m = parts[1];
                    return `<span dir="ltr" class="inline-block">${toArabicNumerals(`${y}/${m}/${d}`)}</span>`;
                }
                return `<span dir="ltr" class="inline-block">${toArabicNumerals(data.replace(/-/g, '/'))}</span>`;
            }
        },
        {
            title: 'الدرجة القادمة',
            data: 'next_rank.title',
            className: 'text-center w-[1%] whitespace-nowrap',
            searchable: false,
            orderable: true,
            width: '90px',
            render: (data: string, type: any, row: any) => {
                const nextTitle = data || (row.next_rank && row.next_rank.title) || '-';
                return `
                <span class="inline-flex items-center px-3 py-1 rounded-md text-xs font-black bg-green-600 text-white shadow-sm">
                    ${nextTitle}
                </span>
            `;
            }
        },
        {
            title: 'الإجراء',
            data: null,
            orderable: false,
            searchable: false,
            className: 'text-center w-[1%] whitespace-nowrap no-print no-export',
            width: '175px',
            render: (data: any, type: any, row: any) => {
                const nextRankId = row.next_rank?.id || '';
                const nextRankTitle = row.next_rank?.title || '';
                const currentRankTitle = row.current_rank?.title || row.rank?.title || '';
                const personnelName = row.name || '';

                return `
                <div class="flex items-center justify-center gap-1.5">
                    <button
                        class="promote-now-btn inline-flex items-center justify-center h-8 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-md shadow-blue-500/10 text-[11px]"
                        data-personnel-id="${row.id}"
                        data-next-rank-id="${nextRankId}"
                        data-personnel-name="${personnelName}"
                        data-current-rank-title="${currentRankTitle}"
                        data-next-rank-title="${nextRankTitle}"
                        data-due-date="${row.due_date || ''}"
                    >
                        ترقية الآن
                    </button>
                    <button
                        class="postpone-promotion-btn inline-flex items-center justify-center h-8 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold transition-all shadow-md shadow-amber-500/10 text-[11px]"
                        data-personnel-id="${row.id}"
                        data-next-rank-id="${nextRankId}"
                        data-personnel-name="${personnelName}"
                        data-current-rank-title="${currentRankTitle}"
                        data-next-rank-title="${nextRankTitle}"
                        data-due-date="${row.due_date || ''}"
                    >
                        تأجيل الترقية
                    </button>
                </div>
            `;
            }
        }
    ], []);

    const eligible6Columns = useMemo(() => getEligibleColumns(6), [getEligibleColumns]);
    const eligible12Columns = useMemo(() => getEligibleColumns(12), [getEligibleColumns]);

    const eligible6AjaxOptions = useMemo(() => ({
        url: route('api.promotions.eligible', { month: 6 }),
        type: 'GET',
        data: (d: any) => {
            d.q = searchRef.current;
            return d;
        }
    }), []);

    const eligible12AjaxOptions = useMemo(() => ({
        url: route('api.promotions.eligible', { month: 12 }),
        type: 'GET',
        data: (d: any) => {
            d.q = searchRef.current;
            return d;
        }
    }), []);

    const reloadEligibleTable = useCallback(() => {
        try {
            const api6 = eligibleTable6Ref.current?.getApi?.() || eligibleTable6Ref.current?.dt?.() || eligibleTable6Ref.current?.api?.();
            if (api6 && api6.ajax?.reload) {
                api6.ajax.reload(null, false);
            }
            const api12 = eligibleTable12Ref.current?.getApi?.() || eligibleTable12Ref.current?.dt?.() || eligibleTable12Ref.current?.api?.();
            if (api12 && api12.ajax?.reload) {
                api12.ajax.reload(null, false);
            }
        } catch (error) {
            console.error('Error reloading eligible tables:', error);
        }
    }, []);

    const handleOpenNewEntry = useCallback(() => {
        setEditingEntry(null);
        setEditingIndex(null);
        setRegisterDialogOpen(true);
    }, []);

    const handleExportCsv = useCallback(() => {
        const ref = activeTab === 'eligible-6'
            ? eligibleTable6Ref
            : activeTab === 'eligible-12'
                ? eligibleTable12Ref
                : tableRef;
        const api = ref.current?.getApi?.();
        if (api) {
            api.button('.buttons-excel').trigger();
        }
    }, [activeTab]);

    const handleCloseDialog = useCallback(() => {
        setRegisterDialogOpen(false);
        setEditingEntry(null);
        setEditingIndex(null);
        reloadTable();
    }, [reloadTable]);

    const handlePromote = useCallback(() => {
        if (!selectedForPromotion) return;

        axios.post(route('api.promotions.promote'), {
            personnel_id: selectedForPromotion.personnel.id,
            next_rank_id: selectedForPromotion.next_rank.id,
            promotion_date: selectedPromotionDate,
            decision_number: decisionNumber,
            enableReminder,
            remindAt: enableReminder ? `${remindAt}T${remindTime}:00` : null,
            frequency: enableReminder ? frequency : null,
        })
            .then(res => {
                if (res.data.success) {
                    toast.success(res.data.message);
                    fetchEligible();
                    reloadTable();
                    reloadEligibleTable();
                    setPromotionConfirmOpen(false);
                    setSelectedForPromotion(null);
                    setDecisionNumber('');
                    setEnableReminder(false);
                    setRemindAt('');
                    setRemindTime('');
                    setFrequency('once');
                }
            })
            .catch(err => {
                toast.error(err.response?.data?.message || 'فشل تنفيذ الترقية');
            });
    }, [selectedForPromotion, selectedPromotionDate, decisionNumber, enableReminder, remindAt, remindTime, frequency, fetchEligible, reloadTable, reloadEligibleTable]);

    const handlePostpone = useCallback(() => {
        if (!selectedForPostpone || !postponeUntil) return;
        setPostponeLoading(true);
        axios.post(route('api.promotions.postpone'), {
            personnel_id: selectedForPostpone.personnel_id,
            next_rank_id: selectedForPostpone.next_rank_id,
            postpone_reason: postponeReason,
            postpone_until: postponeUntil,
            notes: postponeNotes || null,
        })
            .then(res => {
                if (res.data.success) {
                    toast.success(res.data.message);
                    fetchEligible();
                    reloadEligibleTable();
                    setPostponeDialogOpen(false);
                    setSelectedForPostpone(null);
                    setPostponeReason('');
                    setPostponeUntil('');
                    setPostponeNotes('');
                }
            })
            .catch(err => {
                toast.error(err.response?.data?.message || 'فشل تسجيل التأجيل');
            })
            .finally(() => setPostponeLoading(false));
    }, [selectedForPostpone, postponeReason, postponeUntil, postponeNotes, fetchEligible, reloadEligibleTable]);

    const handleOpenBulkPromoteDialog = useCallback(() => {
        setSelectedPromotionDate(formatDateForInput(new Date()));
        setDecisionNumber('');
        setBulkConfirmOpen(true);
    }, []);

    const handleBulkPromote = useCallback(() => {
        if (selectedPersonnelIds.size === 0) return;

        axios.post(route('api.promotions.bulk-promote'), {
            personnel_ids: Array.from(selectedPersonnelIds),
            promotion_date: selectedPromotionDate,
            decision_number: decisionNumber,
        })
            .then(res => {
                if (res.data.success) {
                    toast.success(res.data.message);
                    fetchEligible();
                    reloadTable();
                    reloadEligibleTable();
                    setBulkConfirmOpen(false);
                    setSelectedPersonnelIds(new Set());
                    setDecisionNumber('');
                }
            })
            .catch(err => {
                toast.error(err.response?.data?.message || 'فشل تنفيذ الترقية الجماعية');
            });
    }, [selectedPersonnelIds, selectedPromotionDate, decisionNumber, fetchEligible, reloadTable, reloadEligibleTable]);

    const handleOpenBulkPostponeDialog = useCallback(() => {
        let target_date = new Date();
        let parsedYear = target_date.getFullYear();
        let parsedMonth = target_date.getMonth() + 1;

        const checkedCheckboxes = document.querySelectorAll<HTMLInputElement>('.eligible-row-checkbox:checked');
        if (checkedCheckboxes.length > 0) {
            const firstCheckbox = checkedCheckboxes[0];
            const dueDate = firstCheckbox.getAttribute('data-due-date');
            if (dueDate) {
                const parts = dueDate.split(/[-/]/);
                if (parts.length === 3) {
                    let d, m, y;
                    if (parts[0].length === 4) {
                        y = parseInt(parts[0]);
                        m = parseInt(parts[1]);
                        d = parseInt(parts[2]);
                    } else {
                        d = parseInt(parts[0]);
                        m = parseInt(parts[1]);
                        y = parseInt(parts[2]);
                    }
                    if (!isNaN(y) && !isNaN(m)) {
                        parsedYear = y;
                        parsedMonth = m;
                    }
                }
            }
        } else {
            parsedMonth = activeTab === 'eligible-6' ? 6 : 12;
            if (activeTab === 'eligible-12') {
                const currentMonth = target_date.getMonth() + 1;
                if (currentMonth < 12) {
                    parsedYear = target_date.getFullYear() - 1;
                }
            }
        }

        if (parsedMonth >= 1 && parsedMonth <= 6) {
            target_date = new Date(parsedYear, 11, 1);
        } else {
            target_date = new Date(parsedYear + 1, 5, 1);
        }
        const y = target_date.getFullYear();
        const m = String(target_date.getMonth() + 1).padStart(2, '0');
        const d = String(target_date.getDate()).padStart(2, '0');

        setBulkPostponeUntil(`${y}-${m}-${d}`);
        setBulkPostponeReason('');
        setBulkPostponeNotes('');
        setBulkPostponeOpen(true);
    }, [activeTab]);

    const handleBulkPostpone = useCallback(() => {
        if (selectedPersonnelIds.size === 0 || !bulkPostponeUntil) return;
        setBulkPostponeLoading(true);

        axios.post(route('api.promotions.bulk-postpone'), {
            personnel_ids: Array.from(selectedPersonnelIds),
            postpone_reason: bulkPostponeReason,
            postpone_until: bulkPostponeUntil,
            notes: bulkPostponeNotes || null,
        })
            .then(res => {
                if (res.data.success) {
                    toast.success(res.data.message);
                    fetchEligible();
                    reloadEligibleTable();
                    setBulkPostponeOpen(false);
                    setSelectedPersonnelIds(new Set());
                    setBulkPostponeReason('');
                    setBulkPostponeUntil('');
                    setBulkPostponeNotes('');
                }
            })
            .catch(err => {
                toast.error(err.response?.data?.message || 'فشل تنفيذ التأجيل الجماعي');
            })
            .finally(() => setBulkPostponeLoading(false));
    }, [selectedPersonnelIds, bulkPostponeReason, bulkPostponeUntil, bulkPostponeNotes, fetchEligible, reloadEligibleTable]);

    const handleDelete = useCallback(() => {
        if (!selectedEntryId || !ledger) return;

        axios.delete(`/api/ledgers/${ledger.id}/entries/${selectedEntryId}`)
            .then((response) => {
                if (response.data?.success) {
                    reloadTable();
                    fetchEligible();
                    reloadEligibleTable();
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
    }, [selectedEntryId, ledger, reloadTable, fetchEligible, reloadEligibleTable]);

    const handleOpenBulkDeleteDialog = useCallback(() => {
        setBulkDeleteDialogOpen(true);
    }, []);

    const handleCustomPrint = async () => {
        setIsPrinting(true);
        try {
            const isEligible = activeTab === 'eligible-6' || activeTab === 'eligible-12';
            const month = activeTab === 'eligible-6' ? 6 : 12;
            const title = isEligible
                ? `كشف بأسماء الأفراد المستحقين للترقية لشهر ${toArabicNumerals(month)}`
                : 'سجل الترقيات ';

            let url = '';
            const params = new URLSearchParams();
            params.append('length', '-1');
            params.append('start', '0');
            params.append('draw', '1');
            params.append('sort_by_rank', '1');
            if (searchQuery) {
                params.append('search[value]', searchQuery);
            }

            // Get active datatable ordering if available
            try {
                const api = activeTab === 'eligible-6' 
                    ? (eligibleTable6Ref.current?.getApi?.() || eligibleTable6Ref.current?.dt?.() || eligibleTable6Ref.current?.api?.())
                    : activeTab === 'eligible-12'
                    ? (eligibleTable12Ref.current?.getApi?.() || eligibleTable12Ref.current?.dt?.() || eligibleTable12Ref.current?.api?.())
                    : (tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.());

                if (api) {
                    const order = api.order();
                    if (order && order.length > 0) {
                        const colIndex = order[0][0];
                        const dir = order[0][1];
                        const colName = api.column(colIndex).dataSrc();
                        if (colName) {
                            params.append('order[0][column]', String(colIndex));
                            params.append('order[0][dir]', dir);
                            params.append(`columns[${colIndex}][data]`, colName);
                        }
                    }
                }
            } catch (e) {
                console.warn('Failed to get active table order:', e);
            }

            if (isEligible) {
                url = route('api.promotions.eligible', { month }) + '?' + params.toString();
            } else {
                url = `/api/ledgers/${ledger.id}/entries?` + params.toString();
            }

            const response = await fetch(url, {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include',
            });

            if (!response.ok) throw new Error('فشل جلب البيانات');

            const json = await response.json();
            const data: any[] = json.data || [];

            const tdStyle = 'border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:13.5px';
            const tdNameStyle = 'border:1px solid #000; padding:6px 4px; text-align:center; font-weight:900; font-size:14.5px; padding-right:8px; white-space:nowrap';

            let tableRows = '';
            let tableHeaders = '';

            if (isEligible) {
                tableHeaders = `
                    <tr>
                        <th style="width:30px">م</th>
                        <th style="width:85px">الدرجة الحالية</th>
                        <th style="width:200px">الاسم</th>
                        <th style="width:100px">الجهة</th>
                        <th style="width:125px">المدة الفعلية</th>
                        <th style="width:125px">مدة الخدمة</th>
                        <th style="width:85px">تاريخ الاستحقاق</th>
                        <th style="width:85px">تاريخ التعيين</th>
                        <th style="width:85px">الدرجة القادمة</th>
                    </tr>
                `;

                tableRows = data.map((row, index) => {
                    const name = row.name || '-';
                    const policeNumber = row.police_number || '-';
                    const currentRank = row.current_rank?.title || row.rank?.title || row.rank_title || '-';
                    const nextRank = row.next_rank?.title || '-';
                    
                    let workUnit = '-';
                    if (row.sub_department) {
                        if (row.sub_department.parent) {
                            workUnit = `${row.sub_department.parent.name} - ${row.sub_department.name}`;
                        } else {
                            workUnit = row.sub_department.name;
                        }
                    } else if (row.department) {
                        workUnit = row.department.name;
                    }
                    const formattedWorkUnit = toArabicNumerals(workUnit);

                    const hireDate = row.hire_date_formatted ? formatDateArabic(row.hire_date_formatted) : '-';
                    const dueDate = row.due_date ? formatDateArabic(row.due_date) : '-';

                    const actualParts: string[] = [];
                    if (row.actual_years > 0) actualParts.push(`${row.actual_years} سنة`);
                    if (row.actual_months > 0) actualParts.push(`${row.actual_months} شهر`);
                    if (row.actual_days > 0) actualParts.push(`${row.actual_days} يوم`);
                    const actualStr = actualParts.length > 0 ? actualParts.join(' و ') : '-';

                    const serviceParts: string[] = [];
                    if (row.years_service > 0) serviceParts.push(`${row.years_service} سنة`);
                    if (row.months_service > 0) serviceParts.push(`${row.months_service} شهر`);
                    if (row.days_service > 0) serviceParts.push(`${row.days_service} يوم`);
                    const serviceStr = serviceParts.length > 0 ? serviceParts.join(' و ') : 'أقل من يوم';

                    return `
                        <tr>
                          <td style="${tdStyle}">${toArabicNumerals(index + 1)}</td>
                          <td style="${tdStyle}">${currentRank}</td>
                          <td style="${tdNameStyle}">${name}<br/><span style="font-size:11px; font-weight:normal; color:#555">رقم الشرطة: ${toArabicNumerals(policeNumber)}</span></td>
                          <td style="${tdStyle}">${formattedWorkUnit}</td>
                          <td style="${tdStyle}">${toArabicNumerals(actualStr)}</td>
                          <td style="${tdStyle}">${toArabicNumerals(serviceStr)}</td>
                          <td style="${tdStyle}">${dueDate}</td>
                          <td style="${tdStyle}">${hireDate}</td>
                          <td style="${tdStyle}">${nextRank}</td>
                        </tr>
                    `;
                }).join('');
            } else {
                const sorted = [...ledger.fields]
                    .sort((a, b) => a.sort_order - b.sort_order)
                    .filter((f: any) => f.key !== 'old_promotion_date' && f.key !== 'serialNumber' && f.type !== 'attachment');

                const fullNameIndex = sorted.findIndex((f: any) => f.key === 'fullName');
                const workUnitIndex = sorted.findIndex((f: any) => f.key === 'workUnit');
                if (fullNameIndex !== -1 && workUnitIndex !== -1) {
                    const [workUnitField] = sorted.splice(workUnitIndex, 1);
                    const newFullNameIndex = sorted.findIndex((f: any) => f.key === 'fullName');
                    sorted.splice(newFullNameIndex + 1, 0, workUnitField);
                }
                const visibleFields = sorted;

                tableHeaders = `
                    <tr>
                        <th style="width:35px">م</th>
                        ${visibleFields.map((f: any) => `<th>${f.key === 'workUnit' ? 'الجهة' : f.label}</th>`).join('')}
                    </tr>
                `;

                tableRows = data.map((row, index) => {
                    const cols = visibleFields.map((f: any) => {
                        let val = row[f.key] || '-';
                        if (val !== '-' && typeof val === 'string') {
                            if (/^\d{4}-\d{2}-\d{2}$/.test(val) || /^\d{2}-\d{2}-\d{4}$/.test(val) || /^\d{4}\/\d{2}\/\d{2}$/.test(val) || /^\d{2}\/\d{2}\/\d{4}$/.test(val)) {
                                return `<td style="${f.key === 'fullName' ? tdNameStyle : tdStyle}">${formatDateArabic(val)}</td>`;
                            }
                        }
                        const formattedVal = val !== '-' ? toArabicNumerals(String(val)) : '-';
                        const style = f.key === 'fullName' ? tdNameStyle : tdStyle;
                        return `<td style="${style}">${formattedVal}</td>`;
                    }).join('');

                    return `
                        <tr>
                          <td style="${tdStyle}">${toArabicNumerals(index + 1)}</td>
                          ${cols}
                        </tr>
                    `;
                }).join('');
            }

            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            printWindow.document.write(`
                <html dir="rtl">
                <head>
                  <title>${title}</title>
                  <style>
                    @page { size: A4 landscape; margin: 10mm; }
                    @media print {
                      .no-print { display: none !important; }
                      th { background-color: #f2f2f2 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    }
                    body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; direction: rtl; }
                    h2 { text-align: center; margin-bottom: 15px; font-size: 18px; font-weight: 900; }
                    table { width: 100%; border-collapse: collapse; border: 2px solid #000; font-size: 13.5px; }
                    th { border: 1px solid #000; background-color: #f2f2f2 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; padding: 8px 4px; font-weight: bold; font-size: 13.5px; text-align: center; }
                    td { border: 1px solid #000; padding: 5px 4px; }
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
                  <h2>${title}</h2>
                  <table dir="rtl">
                    <thead>
                      ${tableHeaders}
                    </thead>
                    <tbody>
                      ${tableRows}
                    </tbody>
                  </table>
                </body>
                </html>
            `);

            printWindow.document.close();
            printWindow.focus();
            window.setTimeout(() => {
                printWindow.print();
            }, 500);

        } catch (error) {
            console.error('Print error:', error);
            toast.error('حدث خطأ أثناء تجهيز الطباعة');
        } finally {
            setIsPrinting(false);
        }
    };

    const handleBulkDelete = useCallback(() => {
        if (selectedHistoryEntryIds.size === 0 || !ledger) return;

        setBulkDeleteLoading(true);
        axios.post(`/api/ledgers/${ledger.id}/entries/bulk-delete`, {
            entry_ids: Array.from(selectedHistoryEntryIds).map(id => parseInt(id)),
        })
            .then(res => {
                if (res.data.success) {
                    toast.success(res.data.message || 'تم حذف السجلات المحددة بنجاح');
                    setSelectedHistoryEntryIds(new Set());
                    reloadTable();
                    fetchEligible();
                    reloadEligibleTable();
                } else {
                    toast.error(res.data.message || 'فشل حذف السجلات المحددة');
                }
                setBulkDeleteDialogOpen(false);
            })
            .catch(err => {
                toast.error(err.response?.data?.message || 'حدث خطأ أثناء حذف السجلات المحددة');
                setBulkDeleteDialogOpen(false);
            })
            .finally(() => {
                setBulkDeleteLoading(false);
            });
    }, [selectedHistoryEntryIds, ledger, reloadTable, fetchEligible, reloadEligibleTable]);

    useEffect(() => {
        const handleActionClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement;

            // Postpone Promotion button
            const postponeBtn = target.closest<HTMLButtonElement>('.postpone-promotion-btn');
            if (postponeBtn) {
                const pid = postponeBtn.getAttribute('data-personnel-id');
                const nextId = postponeBtn.getAttribute('data-next-rank-id');
                const pName = postponeBtn.getAttribute('data-personnel-name');
                const cRank = postponeBtn.getAttribute('data-current-rank-title');
                const nRank = postponeBtn.getAttribute('data-next-rank-title');
                if (pid && nextId) {
                    setSelectedForPostpone({
                        personnel_id: pid,
                        next_rank_id: nextId,
                        name: pName,
                        current_rank: cRank,
                        next_rank: nRank,
                    });
                    // Dynamic postpone_until: if activeTab is eligible-6 (June), postpone to Dec 1.
                    // If activeTab is eligible-12 (December), postpone to June 1.
                    let target_date = new Date();
                    let parsedYear = target_date.getFullYear();
                    let parsedMonth = target_date.getMonth() + 1; // 1-12

                    const dueDate = postponeBtn.getAttribute('data-due-date');
                    if (dueDate) {
                        const parts = dueDate.split(/[-/]/);
                        if (parts.length === 3) {
                            let d, m, y;
                            if (parts[0].length === 4) {
                                y = parseInt(parts[0]);
                                m = parseInt(parts[1]);
                                d = parseInt(parts[2]);
                            } else {
                                d = parseInt(parts[0]);
                                m = parseInt(parts[1]);
                                y = parseInt(parts[2]);
                            }
                            if (!isNaN(y) && !isNaN(m)) {
                                parsedYear = y;
                                parsedMonth = m;
                            }
                        }
                    }

                    // القاعدة:
                    // استحقاق يناير → يونيو  (شهر 1-6)  → تأجيل لـ 1/12 من نفس السنة
                    // استحقاق يوليو → ديسمبر (شهر 7-12) → تأجيل لـ 1/6  من السنة القادمة
                    if (parsedMonth >= 1 && parsedMonth <= 6) {
                        target_date = new Date(parsedYear, 11, 1); // ديسمبر = index 11
                    } else {
                        target_date = new Date(parsedYear + 1, 5, 1); // يونيو = index 5 للسنة القادمة
                    }
                    const y = target_date.getFullYear();
                    const m = String(target_date.getMonth() + 1).padStart(2, '0');
                    const d = String(target_date.getDate()).padStart(2, '0');
                    setPostponeUntil(`${y}-${m}-${d}`);
                    setPostponeReason('');
                    setPostponeNotes('');
                    setPostponeDialogOpen(true);
                }
                return;
            }

            // Promote Now button
            const promoteBtn = target.closest<HTMLButtonElement>('.promote-now-btn');
            if (promoteBtn) {
                const pid = promoteBtn.getAttribute('data-personnel-id');
                const nextId = promoteBtn.getAttribute('data-next-rank-id');
                const pName = promoteBtn.getAttribute('data-personnel-name');
                const cRank = promoteBtn.getAttribute('data-current-rank-title');
                const nRank = promoteBtn.getAttribute('data-next-rank-title');

                if (pid && nextId) {
                    setSelectedForPromotion({
                        personnel: { id: pid, name: pName },
                        current_rank: { title: cRank },
                        next_rank: { id: nextId, title: nRank },
                        due_date: promoteBtn.getAttribute('data-due-date')
                    });

                    const dueDate = promoteBtn.getAttribute('data-due-date');
                    if (dueDate) {
                        // If it's d-m-Y, convert to YYYY-MM-DD for the date picker
                        if (/^\d{2}-\d{2}-\d{4}$/.test(dueDate)) {
                            const [d, m, y] = dueDate.split('-');
                            setSelectedPromotionDate(`${y}-${m}-${d}`);
                        } else {
                            setSelectedPromotionDate(dueDate);
                        }
                    } else {
                        setSelectedPromotionDate(formatDateForInput(new Date()));
                    }

                    setDecisionNumber('');
                    setPromotionConfirmOpen(true);
                } else {
                    console.error('Promote button missing data:', { pid, nextId, pName, cRank, nRank });
                    toast.error('بيانات الترقية غير مكتملة لهذا الفرد');
                }
                return;
            }

            if (!ledger) return;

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
        };

        const handleCheckboxChange = (event: Event) => {
            const target = event.target as HTMLInputElement;
            if (target.classList.contains('eligible-row-checkbox')) {
                const personId = target.getAttribute('data-person-id');
                if (personId) {
                    setSelectedPersonnelIds(prev => {
                        const newSet = new Set(prev);
                        if (target.checked) {
                            newSet.add(personId);
                        } else {
                            newSet.delete(personId);
                        }
                        return newSet;
                    });
                }
            } else if (target.classList.contains('history-row-checkbox')) {
                const entryId = target.getAttribute('data-entry-id');
                if (entryId) {
                    setSelectedHistoryEntryIds(prev => {
                        const newSet = new Set(prev);
                        if (target.checked) {
                            newSet.add(entryId);
                        } else {
                            newSet.delete(entryId);
                        }
                        return newSet;
                    });
                }
            } else if (target.id === 'select-all-eligible-6' || target.id === 'select-all-eligible-12') {
                const isChecked = target.checked;
                const containerId = activeTab === 'eligible-6' ? '#eligible-table-6-container' : '#eligible-table-12-container';
                const container = document.querySelector(containerId);
                if (container) {
                    const checkboxes = container.querySelectorAll<HTMLInputElement>('.eligible-row-checkbox');
                    setSelectedPersonnelIds(prev => {
                        const newSet = new Set(prev);
                        checkboxes.forEach(cb => {
                            cb.checked = isChecked;
                            const pid = cb.getAttribute('data-person-id');
                            if (pid) {
                                if (isChecked) {
                                    newSet.add(pid);
                                } else {
                                    newSet.delete(pid);
                                }
                            }
                        });
                        return newSet;
                    });
                }
            } else if (target.id === 'select-all-history') {
                const isChecked = target.checked;
                const container = document.querySelector('#history-table-container');
                if (container) {
                    const checkboxes = container.querySelectorAll<HTMLInputElement>('.history-row-checkbox');
                    setSelectedHistoryEntryIds(prev => {
                        const newSet = new Set(prev);
                        checkboxes.forEach(cb => {
                            cb.checked = isChecked;
                            const eid = cb.getAttribute('data-entry-id');
                            if (eid) {
                                if (isChecked) {
                                    newSet.add(eid);
                                } else {
                                    newSet.delete(eid);
                                }
                            }
                        });
                        return newSet;
                    });
                }
            }
        };

        document.addEventListener('click', handleActionClick);
        document.addEventListener('change', handleCheckboxChange);
        return () => {
            document.removeEventListener('click', handleActionClick);
            document.removeEventListener('change', handleCheckboxChange);
        };
    }, [ledger, activeTab]);

    if (!can('view-ledgers')) {
        return (
            <DashboardLayout>
                <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الترقيات</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Head title="الترقيات" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="سجل الترقيات"
                    description="نظام متابعة ترقيات الأفراد وتحديث درجاتهم العسكرية تلقائياً"
                    pageInfo={{
                        title: 'نظام إدارة الترقيات',
                        description: 'هذه الواجهة مسؤولة عن حصر وإدارة ترقيات كافة الأفراد. يقوم النظام آلياً باحتساب مدة الخدمة ومواعيد الاستحقاق لفرز المستحقين.',
                        sections: [
                            {
                                title: 'هيكلة التبويبات',
                                items: [
                                    'مستحقي ترقية شهر ٦: يعرض قائمة بالأسماء المستحقة للترقية في دورة يونيو.',
                                    'مستحقي ترقية شهر ١٢: يعرض قائمة بالأسماء المستحقة في دورة ديسمبر.',
                                    'سجل الترقيات: أرشيف متكامل لجميع الترقيات التي تم تنفيذها مسبقاً.'
                                ]
                            },
                            {
                                title: 'العمليات المتاحة',
                                items: [
                                    'الترقية الفردية: يمكن ترقية فرد واحد بالضغط على زر "ترقية الآن" بجوار اسمه.',
                                    'التأجيل: في حالة وجود موانع، يمكن "تأجيل" ترقية الفرد للدورة القادمة مع ذكر السبب.',
                                    'الترقية الجماعية: حدد مجموعة من الأفراد باستخدام المربعات الجانبية، ثم نفذ ترقية جماعية بقرار وزاري واحد.',
                                    'الطباعة والتصدير: يمكن استخراج كشوف المستحقين بصيغة Excel أو طباعتها رسمياً.'
                                ]
                            }
                        ],
                        tips: [
                            'بمجرد تنفيذ الترقية، سيقوم النظام آلياً بتحديث درجة الفرد في جميع سجلاته دون الحاجة لتدخل يدوي.',
                            'الأفراد الذين يتم تأجيلهم لن يظهروا في قوائم الاستحقاق حتى يحل موعد الدورة الجديدة المُحددة لهم.'
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">سجل الترقيات</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                نظام متابعة ترقيات الأفراد وتحديث درجاتهم العسكرية تلقائياً
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <TrendingUp className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                    <div className="flex gap-4 w-full">
                        <div className="relative flex-1">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                type="text"
                                placeholder="ابحث في سجلات الترقيات..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-11 sm:h-11 md:h-12 pr-10 text-sm sm:text-base border-slate-200"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {canAdd && (
                            <Button
                                onClick={handleOpenNewEntry}
                                className="bg-blue-600 hover:bg-blue-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base px-6 rounded-md font-bold whitespace-nowrap"
                            >
                                <PlusCircle className="w-4 h-4" />
                                إضافة ترقية
                            </Button>
                        )}
                        <Button
                            className="bg-slate-700 hover:bg-slate-800 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base px-6 rounded-md font-bold whitespace-nowrap"
                            onClick={handleCustomPrint}
                            disabled={isPrinting}
                        >
                            <span>{isPrinting ? 'جاري التجهيز...' : 'طباعة الكشف'}</span>
                            <Printer className="w-4 h-4" />
                        </Button>
                        <Button
                            className="bg-amber-600 hover:bg-amber-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base px-6 rounded-md font-bold whitespace-nowrap text-white"
                            onClick={() => router.visit('/ledgers/postponed-promotions-ledger')}
                        >
                            <span>مؤجلات الترقية</span>
                            <Clock className="w-4 h-4" />
                        </Button>

                    </div>
                </div>

                <Tabs value={activeTab} className="w-full" onValueChange={handleTabChange}>
                    <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl mb-6">
                        <TabsTrigger value="eligible-6" className="rounded-xl px-8 font-bold data-[state=active]:bg-white data-[state=active]:text-blue-600 shadow-sm">
                            مستحقي ترقية شهر ٦
                            {eligiblePersonnel6.length > 0 && (
                                <Badge className="mr-2 bg-red-500 text-white border-0">
                                    {toArabicNumerals(eligiblePersonnel6.length)}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="eligible-12" className="rounded-xl px-8 font-bold data-[state=active]:bg-white data-[state=active]:text-blue-600 shadow-sm">
                            مستحقي ترقية شهر ١٢
                            {eligiblePersonnel12.length > 0 && (
                                <Badge className="mr-2 bg-red-500 text-white border-0">
                                    {toArabicNumerals(eligiblePersonnel12.length)}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="history" className="rounded-xl px-8 font-bold data-[state=active]:bg-white data-[state=active]:text-blue-600 shadow-sm">
                            سجل الترقيات
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="eligible-6">
                        <Card className="border-0 shadow-lg bg-white dark:bg-slate-800 rounded-3xl overflow-hidden">
                            <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-blue-50/50 to-white dark:from-slate-800 dark:to-slate-800">
                                <CardTitle className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Users className="w-5 h-5 text-blue-600" />
                                        <span className="font-bold">كشف بأسماء الأفراد المستحقين للترقية لشهر ٦</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {selectedPersonnelIds.size > 0 && (
                                            <>
                                                <Button
                                                    onClick={handleOpenBulkPromoteDialog}
                                                    className="bg-green-600 hover:bg-green-700 gap-2 rounded-xl font-bold"
                                                    size="sm"
                                                >
                                                    ترقية المحددين ({toArabicNumerals(selectedPersonnelIds.size)})
                                                </Button>
                                                <Button
                                                    onClick={handleOpenBulkPostponeDialog}
                                                    className="bg-amber-500 hover:bg-amber-600 gap-2 rounded-xl font-bold text-white"
                                                    size="sm"
                                                >
                                                    تأجيل المحددين ({toArabicNumerals(selectedPersonnelIds.size)})
                                                </Button>
                                            </>
                                        )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                fetchEligible();
                                                reloadEligibleTable();
                                            }}
                                            disabled={eligibleLoading}
                                            className="rounded-xl"
                                        >
                                            تحديث البيانات
                                        </Button>
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 md:p-6">
                                <div id="eligible-table-6-container" className="w-full rounded-2xl overflow-hidden border border-slate-50 dark:border-slate-900 bg-white">
                                    <CustomDataTable
                                        ref={eligibleTable6Ref}
                                        columns={eligible6Columns}
                                        ajax={eligible6AjaxOptions}
                                        options={{
                                            processing: true,
                                            serverSide: true,
                                            scrollX: true,
                                            autoWidth: false,
                                            searching: false,
                                            ordering: true,
                                            order: [[2, 'asc']],
                                            layout: {
                                                topStart: 'buttons',
                                            },
                                            buttons: [
                                                'copy',
                                                'csv',
                                                {
                                                    extend: 'excel',
                                                    className: 'hidden buttons-excel',
                                                },
                                                'pdf',
                                                {
                                                    extend: 'print',
                                                    text: 'طباعة',
                                                    className: 'hidden buttons-print',
                                                    title: '',
                                                    exportOptions: {
                                                        stripHtml: false,
                                                        columns: [1, 2, 3, 4, 5, 6, 7, 8]
                                                    },
                                                    customize: function (win: any) {
                                                        win.document.body.style.direction = 'rtl';
                                                        win.document.body.style.textAlign = 'right';

                                                        // Hide default h1
                                                        const h1s = win.document.querySelectorAll('h1');
                                                        h1s.forEach((h1: any) => h1.style.display = 'none');

                                                        // Clean Text Header exactly like Secondments
                                                        const header = win.document.createElement('div');
                                                        header.style.textAlign = 'center';
                                                        header.style.marginBottom = '20px';
                                                        header.innerHTML = `<h1 style="font-family: Cairo, Arial, sans-serif; font-size: 24px; font-weight: bold; border-bottom: 2px solid #333; padding-bottom: 10px; display: inline-block;">كشف بأسماء الأفراد المستحقين للترقية لشهر ٦</h1>`;
                                                        win.document.body.insertBefore(header, win.document.body.firstChild);

                                                        // Apply compact table styling exactly like Secondments
                                                        const table = win.document.body.querySelector('table');
                                                        if (table) {
                                                            table.classList.add('compact');
                                                            table.style.fontSize = '8pt';
                                                            table.style.width = '100%';
                                                            table.style.tableLayout = 'fixed';
                                                        }

                                                        // Custom CSS
                                                        const css = `
                                                             @page { size: landscape !important; margin: 1cm !important; }
                                                             body { font-family: 'Cairo', Arial, sans-serif !important; direction: rtl !important; background: white !important; }
                                                             
                                                             body table.dataTable { 
                                                                 border-collapse: collapse !important; 
                                                                 table-layout: fixed !important;
                                                                 width: 100% !important; 
                                                                 margin-top: 20px !important;
                                                                 border: 2pt solid black !important;
                                                             }
                                                             
                                                             body table.dataTable th, 
                                                             body table.dataTable td { 
                                                                 border: 1pt solid black !important; 
                                                                 padding: 6px 4px !important; 
                                                                 text-align: center !important; 
                                                                 vertical-align: middle !important;
                                                                 font-size: 8.2pt !important;
                                                                 white-space: normal !important;
                                                                 word-wrap: break-word !important;
                                                                 overflow-wrap: break-word !important;
                                                                 line-height: 1.3 !important;
                                                                 height: auto !important;
                                                                 overflow: visible !important;
                                                             }
                                                             
                                                             body table.dataTable tr { height: auto !important; }
                                                             
                                                             body table.dataTable th { 
                                                                 background-color: #eee !important; 
                                                                 font-weight: bold !important;
                                                                 border-bottom: 2pt solid black !important;
                                                             }
                                                             
                                                             body table.dataTable td div, 
                                                             body table.dataTable td span, 
                                                             body table.dataTable td a { 
                                                                 display: block !important; 
                                                                 white-space: normal !important; 
                                                                 word-wrap: break-word !important;
                                                                 overflow-wrap: break-word !important;
                                                             }
                                                             
                                                             /* Force Name to stay on a single line (Name is Column 3) */
                                                             body table.dataTable td:nth-child(3) > div { 
                                                                 white-space: normal !important; 
                                                                 display: block !important;
                                                             }
                                                             
                                                             body table.dataTable td:nth-child(3) a { 
                                                                 display: inline-block !important;
                                                                 white-space: nowrap !important; 
                                                                 word-break: normal !important;
                                                                 word-wrap: normal !important;
                                                                 overflow-wrap: normal !important;
                                                                  color: black !important;
                                                                  text-decoration: none !important;
                                                             }
                                                             
                                                             /* Force Police Number to stay on a single line below the name */
                                                             body table.dataTable td:nth-child(3) div div { 
                                                                 display: block !important;
                                                                 white-space: nowrap !important; 
                                                                 word-break: normal !important;
                                                                 word-wrap: normal !important;
                                                                 overflow-wrap: normal !important;
                                                                 font-size: 7.2pt !important;
                                                                 color: #555 !important;
                                                                 margin-top: 3px !important;
                                                              }
                                                              
                                                              /* Clean up badges and link shapes in print */
                                                              body table.dataTable td:nth-child(2) span {
                                                                  background: transparent !important;
                                                                  color: black !important;
                                                                  border: none !important;
                                                                  padding: 0 !important;
                                                                  font-weight: normal !important;
                                                              }
                                                              
                                                              body table.dataTable td:nth-child(8) span {
                                                                  background: transparent !important;
                                                                  color: black !important;
                                                                  border: none !important;
                                                                  padding: 0 !important;
                                                                  font-weight: bold !important;
                                                                  box-shadow: none !important;
                                                             }
                                                             /* Precise Column Widths (8 columns total) */
                                                             body table.dataTable th:nth-child(1), body table.dataTable td:nth-child(1) { width: 30px !important; } /* م */
                                                             body table.dataTable th:nth-child(2), body table.dataTable td:nth-child(2) { width: 85px !important; } /* الدرجة الحالية */
                                                             body table.dataTable th:nth-child(3), body table.dataTable td:nth-child(3) { width: 200px !important; text-align: center !important; } /* الاسم */
                                                             body table.dataTable th:nth-child(4), body table.dataTable td:nth-child(4) { width: 135px !important; } /* المدة الفعلية */
                                                             body table.dataTable th:nth-child(5), body table.dataTable td:nth-child(5) { width: 135px !important; } /* مدة الخدمة */
                                                             body table.dataTable th:nth-child(6), body table.dataTable td:nth-child(6) { width: 85px !important; } /* تاريخ الاستحقاق */
                                                             body table.dataTable th:nth-child(7), body table.dataTable td:nth-child(7) { width: 85px !important; } /* تاريخ التعيين */
                                                             body table.dataTable th:nth-child(8), body table.dataTable td:nth-child(8) { width: 85px !important; } /* الدرجة القادمة */
                                                             
                                                             * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                                                         `;

                                                        const head = win.document.head || win.document.getElementsByTagName('head')[0];
                                                        const style = win.document.createElement('style');
                                                        style.type = 'text/css';
                                                        style.media = 'all';
                                                        style.appendChild(win.document.createTextNode(css));
                                                        head.appendChild(style);
                                                    }
                                                },
                                                'colvis',
                                            ],
                                            language: {
                                                emptyTable: `<div class="text-center py-10 text-slate-500 font-bold">لا يوجد أفراد مستحقين للترقية في شهر 6</div>`,
                                                zeroRecords: "لم يتم العثور على نتائج تطابق هذا البحث",
                                                info: "عرض _START_ إلى _END_ من أصل _TOTAL_ فرد",
                                                infoEmpty: "عرض 0 إلى 0 من أصل 0 فرد",
                                                infoFiltered: "(تمت التصفية من إجمالي _MAX_ فرد)",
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
                                                const container = (this as any).api().table().container();
                                                container.querySelectorAll('.eligible-row-checkbox').forEach((cb: HTMLInputElement) => {
                                                    const pid = cb.getAttribute('data-person-id');
                                                    cb.checked = pid ? selectedPersonnelIdsRef.current.has(pid) : false;
                                                });

                                                const allCheckboxes = container.querySelectorAll('.eligible-row-checkbox');
                                                const checkedCheckboxes = container.querySelectorAll('.eligible-row-checkbox:checked');
                                                const selectAllCb = container.querySelector('#select-all-eligible-6, #select-all-eligible-12') as HTMLInputElement;
                                                if (selectAllCb) {
                                                    selectAllCb.checked = allCheckboxes.length > 0 && allCheckboxes.length === checkedCheckboxes.length;
                                                }

                                                const searchTerm = searchRef.current;
                                                if (!searchTerm || searchTerm.trim().length === 0) return;

                                                let tbody: HTMLElement | null = null;
                                                try {
                                                    tbody = (this as any).api().table().body() as HTMLElement;
                                                } catch (e) {
                                                    try {
                                                        tbody = eligibleTable6Ref.current?.getApi?.()?.table?.()?.body?.() as HTMLElement;
                                                    } catch (e2) { }
                                                }
                                                if (!tbody) return;

                                                const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                                const regex = new RegExp(`(${escaped})`, 'gi');

                                                tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
                                                    if (td.querySelector('.promote-now-btn')) return;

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
                                        className="ledger-table eligible-table"
                                        search={searchQuery}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="eligible-12">
                        <Card className="border-0 shadow-lg bg-white dark:bg-slate-800 rounded-3xl overflow-hidden">
                            <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-blue-50/50 to-white dark:from-slate-800 dark:to-slate-800">
                                <CardTitle className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Users className="w-5 h-5 text-blue-600" />
                                        <span className="font-bold">كشف بأسماء الأفراد المستحقين للترقية لشهر ١٢</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {selectedPersonnelIds.size > 0 && (
                                            <>
                                                <Button
                                                    onClick={handleOpenBulkPromoteDialog}
                                                    className="bg-green-600 hover:bg-green-700 gap-2 rounded-xl font-bold"
                                                    size="sm"
                                                >
                                                    ترقية المحددين ({toArabicNumerals(selectedPersonnelIds.size)})
                                                </Button>
                                                <Button
                                                    onClick={handleOpenBulkPostponeDialog}
                                                    className="bg-amber-500 hover:bg-amber-600 gap-2 rounded-xl font-bold text-white"
                                                    size="sm"
                                                >
                                                    تأجيل المحددين ({toArabicNumerals(selectedPersonnelIds.size)})
                                                </Button>
                                            </>
                                        )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                fetchEligible();
                                                reloadEligibleTable();
                                            }}
                                            disabled={eligibleLoading}
                                            className="rounded-xl"
                                        >
                                            تحديث البيانات
                                        </Button>
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 md:p-6">
                                <div id="eligible-table-12-container" className="w-full rounded-2xl overflow-hidden border border-slate-50 dark:border-slate-900 bg-white">
                                    <CustomDataTable
                                        ref={eligibleTable12Ref}
                                        columns={eligible12Columns}
                                        ajax={eligible12AjaxOptions}
                                        options={{
                                            processing: true,
                                            serverSide: true,
                                            scrollX: true,
                                            autoWidth: false,
                                            searching: false,
                                            ordering: true,
                                            order: [[2, 'asc']],
                                            layout: {
                                                topStart: 'buttons',
                                            },
                                            buttons: [
                                                'copy',
                                                'csv',
                                                {
                                                    extend: 'excel',
                                                    className: 'hidden buttons-excel',
                                                },
                                                'pdf',
                                                {
                                                    extend: 'print',
                                                    text: 'طباعة',
                                                    className: 'hidden buttons-print',
                                                    title: '',
                                                    exportOptions: {
                                                        stripHtml: false,
                                                        columns: [1, 2, 3, 4, 5, 6, 7, 8]
                                                    },
                                                    customize: function (win: any) {
                                                        win.document.body.style.direction = 'rtl';
                                                        win.document.body.style.textAlign = 'right';

                                                        // Hide default h1
                                                        const h1s = win.document.querySelectorAll('h1');
                                                        h1s.forEach((h1: any) => h1.style.display = 'none');

                                                        // Clean Text Header exactly like Secondments
                                                        const header = win.document.createElement('div');
                                                        header.style.textAlign = 'center';
                                                        header.style.marginBottom = '20px';
                                                        header.innerHTML = `<h1 style="font-family: Cairo, Arial, sans-serif; font-size: 24px; font-weight: bold; border-bottom: 2px solid #333; padding-bottom: 10px; display: inline-block;">كشف بأسماء الأفراد المستحقين للترقية لشهر ١٢</h1>`;
                                                        win.document.body.insertBefore(header, win.document.body.firstChild);

                                                        // Apply compact table styling exactly like Secondments
                                                        const table = win.document.body.querySelector('table');
                                                        if (table) {
                                                            table.classList.add('compact');
                                                            table.style.fontSize = '8pt';
                                                            table.style.width = '100%';
                                                            table.style.tableLayout = 'fixed';
                                                        }

                                                        // Custom CSS
                                                        const css = `
                                                             @page { size: landscape !important; margin: 1cm !important; }
                                                             body { font-family: 'Cairo', Arial, sans-serif !important; direction: rtl !important; background: white !important; }
                                                             
                                                             body table.dataTable { 
                                                                 border-collapse: collapse !important; 
                                                                 table-layout: fixed !important;
                                                                 width: 100% !important; 
                                                                 margin-top: 20px !important;
                                                                 border: 2pt solid black !important;
                                                             }
                                                             
                                                             body table.dataTable th, 
                                                             body table.dataTable td { 
                                                                 border: 1pt solid black !important; 
                                                                 padding: 6px 4px !important; 
                                                                 text-align: center !important; 
                                                                 vertical-align: middle !important;
                                                                 font-size: 8.2pt !important;
                                                                 white-space: normal !important;
                                                                 word-wrap: break-word !important;
                                                                 overflow-wrap: break-word !important;
                                                                 line-height: 1.3 !important;
                                                                 height: auto !important;
                                                                 overflow: visible !important;
                                                             }
                                                             
                                                             body table.dataTable tr { height: auto !important; }
                                                             
                                                             body table.dataTable th { 
                                                                 background-color: #eee !important; 
                                                                 font-weight: bold !important;
                                                                 border-bottom: 2pt solid black !important;
                                                             }
                                                             
                                                             body table.dataTable td div, 
                                                             body table.dataTable td span, 
                                                             body table.dataTable td a { 
                                                                 display: block !important; 
                                                                 white-space: normal !important; 
                                                                 word-wrap: break-word !important;
                                                                 overflow-wrap: break-word !important;
                                                             }
                                                             
                                                             /* Force Name to stay on a single line (Name is Column 3) */
                                                             body table.dataTable td:nth-child(3) > div { 
                                                                 white-space: normal !important; 
                                                                 display: block !important;
                                                             }
                                                             
                                                             body table.dataTable td:nth-child(3) a { 
                                                                 display: inline-block !important;
                                                                 white-space: nowrap !important; 
                                                                 word-break: normal !important;
                                                                 word-wrap: normal !important;
                                                                 overflow-wrap: normal !important;
                                                                  color: black !important;
                                                                  text-decoration: none !important;
                                                             }
                                                             
                                                             /* Force Police Number to stay on a single line below the name */
                                                             body table.dataTable td:nth-child(3) div div { 
                                                                 display: block !important;
                                                                 white-space: nowrap !important; 
                                                                 word-break: normal !important;
                                                                 word-wrap: normal !important;
                                                                 overflow-wrap: normal !important;
                                                                 font-size: 7.2pt !important;
                                                                 color: #555 !important;
                                                                 margin-top: 3px !important;
                                                              }
                                                              
                                                              /* Clean up badges and link shapes in print */
                                                              body table.dataTable td:nth-child(2) span {
                                                                  background: transparent !important;
                                                                  color: black !important;
                                                                  border: none !important;
                                                                  padding: 0 !important;
                                                                  font-weight: normal !important;
                                                              }
                                                              
                                                              body table.dataTable td:nth-child(8) span {
                                                                  background: transparent !important;
                                                                  color: black !important;
                                                                  border: none !important;
                                                                  padding: 0 !important;
                                                                  font-weight: bold !important;
                                                                  box-shadow: none !important;
                                                             }
                                                             /* Precise Column Widths (8 columns total) */
                                                             body table.dataTable th:nth-child(1), body table.dataTable td:nth-child(1) { width: 30px !important; } /* م */
                                                             body table.dataTable th:nth-child(2), body table.dataTable td:nth-child(2) { width: 85px !important; } /* الدرجة الحالية */
                                                             body table.dataTable th:nth-child(3), body table.dataTable td:nth-child(3) { width: 200px !important; text-align: center !important; } /* الاسم */
                                                             body table.dataTable th:nth-child(4), body table.dataTable td:nth-child(4) { width: 135px !important; } /* المدة الفعلية */
                                                             body table.dataTable th:nth-child(5), body table.dataTable td:nth-child(5) { width: 135px !important; } /* مدة الخدمة */
                                                             body table.dataTable th:nth-child(6), body table.dataTable td:nth-child(6) { width: 85px !important; } /* تاريخ الاستحقاق */
                                                             body table.dataTable th:nth-child(7), body table.dataTable td:nth-child(7) { width: 85px !important; } /* تاريخ التعيين */
                                                             body table.dataTable th:nth-child(8), body table.dataTable td:nth-child(8) { width: 85px !important; } /* الدرجة القادمة */
                                                             
                                                             * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                                                         `;

                                                        const head = win.document.head || win.document.getElementsByTagName('head')[0];
                                                        const style = win.document.createElement('style');
                                                        style.type = 'text/css';
                                                        style.media = 'all';
                                                        style.appendChild(win.document.createTextNode(css));
                                                        head.appendChild(style);
                                                    }
                                                },
                                                'colvis',
                                            ],
                                            language: {
                                                emptyTable: `<div class="text-center py-10 text-slate-500 font-bold">لا يوجد أفراد مستحقين للترقية في شهر 12</div>`,
                                                zeroRecords: "لم يتم العثور على نتائج تطابق هذا البحث",
                                                info: "عرض _START_ إلى _END_ من أصل _TOTAL_ فرد",
                                                infoEmpty: "عرض 0 إلى 0 من أصل 0 فرد",
                                                infoFiltered: "(تمت التصفية من إجمالي _MAX_ فرد)",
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
                                                const container = (this as any).api().table().container();
                                                container.querySelectorAll('.eligible-row-checkbox').forEach((cb: HTMLInputElement) => {
                                                    const pid = cb.getAttribute('data-person-id');
                                                    cb.checked = pid ? selectedPersonnelIdsRef.current.has(pid) : false;
                                                });

                                                const allCheckboxes = container.querySelectorAll('.eligible-row-checkbox');
                                                const checkedCheckboxes = container.querySelectorAll('.eligible-row-checkbox:checked');
                                                const selectAllCb = container.querySelector('#select-all-eligible-6, #select-all-eligible-12') as HTMLInputElement;
                                                if (selectAllCb) {
                                                    selectAllCb.checked = allCheckboxes.length > 0 && allCheckboxes.length === checkedCheckboxes.length;
                                                }

                                                const searchTerm = searchRef.current;
                                                if (!searchTerm || searchTerm.trim().length === 0) return;

                                                let tbody: HTMLElement | null = null;
                                                try {
                                                    tbody = (this as any).api().table().body() as HTMLElement;
                                                } catch (e) {
                                                    try {
                                                        tbody = eligibleTable12Ref.current?.getApi?.()?.table?.()?.body?.() as HTMLElement;
                                                    } catch (e2) { }
                                                }
                                                if (!tbody) return;

                                                const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                                const regex = new RegExp(`(${escaped})`, 'gi');

                                                tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
                                                    if (td.querySelector('.promote-now-btn')) return;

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
                                        className="ledger-table eligible-table"
                                        search={searchQuery}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="history">
                        <Card className="border-0 shadow-lg bg-white dark:bg-slate-800 rounded-3xl overflow-hidden">
                            <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                                <CardTitle className="flex items-center justify-between text-slate-800 dark:text-slate-100">
                                    <div className="flex items-center gap-3">
                                        <TrendingUp className="w-5 h-5 text-blue-600" />
                                        <span className="font-bold">سجل الترقيات </span>
                                    </div>
                                    {selectedHistoryEntryIds.size > 0 && canDelete && (
                                        <Button
                                            onClick={handleOpenBulkDeleteDialog}
                                            className="bg-red-600 hover:bg-red-700 gap-2 rounded-xl font-bold"
                                            size="sm"
                                        >
                                            حذف المحددين ({toArabicNumerals(selectedHistoryEntryIds.size)})
                                        </Button>
                                    )}
                                </CardTitle>
                            </CardHeader>
                            <div className="p-4 md:p-6">
                                <div id="history-table-container" className="w-full rounded-2xl overflow-hidden border border-slate-50 dark:border-slate-900 bg-white">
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
                                                {
                                                    extend: 'excel',
                                                    className: 'hidden buttons-excel',
                                                },
                                                'pdf',
                                                {
                                                    extend: 'print',
                                                    text: 'طباعة',
                                                    className: 'hidden buttons-print',
                                                    title: '',
                                                    exportOptions: {
                                                        stripHtml: false,
                                                        columns: canDelete ? ':not(:first-child):not(:last-child)' : ':not(:last-child)'
                                                    },
                                                    customize: function (win: any) {
                                                        win.document.body.style.direction = 'rtl';
                                                        win.document.body.style.textAlign = 'right';

                                                        // Hide default h1
                                                        const h1s = win.document.querySelectorAll('h1');
                                                        h1s.forEach((h1: any) => h1.style.display = 'none');

                                                        // Clean Text Header exactly like Secondments
                                                        const header = win.document.createElement('div');
                                                        header.style.textAlign = 'center';
                                                        header.style.marginBottom = '20px';
                                                        header.innerHTML = `<h1 style="font-family: Cairo, Arial, sans-serif; font-size: 24px; font-weight: bold; border-bottom: 2px solid #333; padding-bottom: 10px; display: inline-block;">سجل الترقيات </h1>`;
                                                        win.document.body.insertBefore(header, win.document.body.firstChild);

                                                        // Apply compact table styling exactly like Secondments
                                                        const table = win.document.body.querySelector('table');
                                                        if (table) {
                                                            table.classList.add('compact');
                                                            table.style.fontSize = '8pt';
                                                            table.style.width = '100%';
                                                            table.style.tableLayout = 'fixed';
                                                        }

                                                        // Custom CSS
                                                        const css = `
                                                            @page { size: landscape !important; margin: 1cm !important; }
                                                            body { font-family: 'Cairo', Arial, sans-serif !important; direction: rtl !important; background: white !important; }
                                                            
                                                            body table.dataTable { 
                                                                border-collapse: collapse !important; 
                                                                table-layout: auto !important;
                                                                width: 100% !important; 
                                                                margin-top: 20px !important;
                                                                border: 2pt solid black !important;
                                                            }
                                                            
                                                            body table.dataTable th, 
                                                            body table.dataTable td { 
                                                                border: 1pt solid black !important; 
                                                                padding: 6px 4px !important; 
                                                                text-align: center !important; 
                                                                vertical-align: middle !important;
                                                                font-size: 8.2pt !important;
                                                                white-space: normal !important;
                                                                word-wrap: break-word !important;
                                                                overflow-wrap: break-word !important;
                                                                line-height: 1.3 !important;
                                                                height: auto !important;
                                                                overflow: visible !important;
                                                            }
                                                            
                                                            body table.dataTable tr { height: auto !important; }
                                                            
                                                            body table.dataTable th { 
                                                                background-color: #eee !important; 
                                                                font-weight: bold !important;
                                                                border-bottom: 2pt solid black !important;
                                                            }
                                                            
                                                            body table.dataTable td div, 
                                                            body table.dataTable td span, 
                                                            body table.dataTable td a { 
                                                                display: block !important; 
                                                                white-space: normal !important; 
                                                                word-wrap: break-word !important;
                                                                overflow-wrap: break-word !important;
                                                            }
                                                            
                                                            /* Force Name to stay on a single line (Name is Column 2 in ledger) */
                                                            body table.dataTable th:nth-child(2), 
                                                            body table.dataTable td:nth-child(2),
                                                            body table.dataTable td:nth-child(2) div,
                                                            body table.dataTable td:nth-child(2) span,
                                                            body table.dataTable td:nth-child(2) a { 
                                                                white-space: nowrap !important; 
                                                                word-break: normal !important;
                                                                word-wrap: normal !important;
                                                                overflow-wrap: normal !important;
                                                            }
                                                            
                                                            body table.dataTable th:nth-child(1), body table.dataTable td:nth-child(1) { width: 35px !important; } /* م */
                                                            body table.dataTable th:nth-child(2), body table.dataTable td:nth-child(2) { width: 270px !important; text-align: right !important; padding-right: 10px !important; } /* الاسم */
                                                            
                                                            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                                                        `;

                                                        const head = win.document.head || win.document.getElementsByTagName('head')[0];
                                                        const style = win.document.createElement('style');
                                                        style.type = 'text/css';
                                                        style.media = 'all';
                                                        style.appendChild(win.document.createTextNode(css));
                                                        head.appendChild(style);
                                                    }
                                                },
                                                'colvis',
                                            ],
                                            language: {
                                                emptyTable: `<div class="text-center py-10 text-slate-500 font-bold">لا توجد سجلات ترقيات حالياً</div>`,
                                                zeroRecords: "لم يتم العثور على نتائج تطابق هذا البحث",
                                                info: "عرض _START_ إلى _END_ من أصل _TOTAL_ ترقية",
                                                infoEmpty: "عرض 0 إلى 0 من أصل 0 سجل",
                                                infoFiltered: "(تمت التصفية من إجمالي _MAX_ ترقية)",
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
                                                const container = (this as any).api().table().container();
                                                container.querySelectorAll('.history-row-checkbox').forEach((cb: HTMLInputElement) => {
                                                    const eid = cb.getAttribute('data-entry-id');
                                                    cb.checked = eid ? selectedHistoryEntryIdsRef.current.has(eid) : false;
                                                });

                                                const allCheckboxes = container.querySelectorAll('.history-row-checkbox');
                                                const checkedCheckboxes = container.querySelectorAll('.history-row-checkbox:checked');
                                                const selectAllCb = container.querySelector('#select-all-history') as HTMLInputElement;
                                                if (selectAllCb) {
                                                    selectAllCb.checked = allCheckboxes.length > 0 && allCheckboxes.length === checkedCheckboxes.length;
                                                }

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
                                        className="ledger-table promotions-table"
                                        search={searchQuery}
                                    />
                                </div>
                            </div>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            <LedgerRegisterDialog
                open={registerDialogOpen}
                ledger={registerDialogOpen ? ledger : null}
                entry={editingEntry}
                entryIndex={editingIndex}
                onClose={handleCloseDialog}
                onRefresh={reloadTable}
            />

            <AlertDialog open={promotionConfirmOpen} onOpenChange={setPromotionConfirmOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
                            <TrendingUp className="w-8 h-8 text-green-600" />
                            تأكيد تنفيذ الترقية
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed pt-2">
                            هل أنت متأكد من ترقية الفرد <strong className="text-blue-600">{selectedForPromotion?.personnel?.name}</strong>؟

                            <div className="max-h-[60vh] overflow-y-auto px-1 mt-4">
                                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">الدرجة الحالية:</span>
                                        <Badge variant="outline">{selectedForPromotion?.current_rank?.title}</Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">تاريخ الترقية (الاستحقاق):</span>
                                        <span className="font-bold text-blue-600">{toArabicNumerals(selectedForPromotion?.due_date || '')}</span>
                                    </div>
                                    <div className="flex justify-center py-1">
                                        <ArrowRight className="w-4 h-4 text-slate-400 rotate-180" />
                                    </div>
                                    <div className="flex justify-between items-center text-green-600 font-bold">
                                        <span className="text-sm">الدرجة الجديدة:</span>
                                        <Badge className="bg-green-600">{selectedForPromotion?.next_rank?.title}</Badge>
                                    </div>

                                    <div className="pt-4 space-y-2 border-t border-slate-200 dark:border-slate-700 mt-2">
                                        <Label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 flex-row-reverse">
                                            تاريخ تنفيذ الترقية
                                            <Calendar className="w-3 h-3" />
                                        </Label>
                                        <MyDatePicker
                                            value={selectedPromotionDate}
                                            onChange={(date) => setSelectedPromotionDate(date || '')}
                                            placeholder="اختر تاريخ الترقية"
                                        />
                                        <p className="text-[10px] text-slate-400 text-right">
                                            * سيتم استخدام هذا التاريخ لتحديث بيانات الفرد وسجل الترقيات.
                                        </p>
                                    </div>

                                    <div className="space-y-2 mt-4">
                                        <Label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 flex-row-reverse">
                                            رقم القرار الوزاري
                                            <ShieldAlert className="w-3 h-3 text-blue-500" />
                                        </Label>
                                        <Input
                                            value={decisionNumber}
                                            onChange={(e) => setDecisionNumber(e.target.value)}
                                            placeholder="أدخل رقم القرار الصادر بالترقية"
                                            className="h-11 rounded-xl bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 text-right font-bold"
                                        />
                                    </div>

                                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700 mt-4">
                                        <ReminderSection
                                            enableReminder={enableReminder}
                                            onEnableChange={setEnableReminder}
                                            remindAt={remindAt}
                                            onDateChange={setRemindAt}
                                            remindTime={remindTime}
                                            onTimeChange={setRemindTime}
                                            frequency={frequency}
                                            onFrequencyChange={setFrequency}
                                        />
                                    </div>
                                </div>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                        <AlertDialogAction
                            onClick={handlePromote}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-green-500/20 active:scale-95 transition-all text-base flex-1"
                        >
                            تنفيذ الترقية
                        </AlertDialogAction>
                        <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base flex-1">
                            تراجع
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* ===== Postpone Promotion Dialog ===== */}
            <Dialog open={postponeDialogOpen} onOpenChange={setPostponeDialogOpen}>
                <DialogContent
                    aria-describedby={undefined}
                    className="max-w-lg bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl"
                    dir="rtl"
                >
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-black flex items-center gap-2 text-amber-600 dark:text-amber-400">
                            <PauseCircle className="w-6 h-6" />
                            تأجيل ترقية الفرد
                        </DialogTitle>
                    </DialogHeader>

                    {selectedForPostpone && (
                        <div className="mt-4 space-y-4">
                            {/* Personnel Info */}
                            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-800 space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-slate-600 dark:text-slate-400">الاسم:</span>
                                    <span className="font-black text-slate-800 dark:text-slate-100">{selectedForPostpone.name}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-slate-600 dark:text-slate-400">الدرجة الحالية:</span>
                                    <Badge variant="outline" className="font-bold">{selectedForPostpone.current_rank}</Badge>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-slate-600 dark:text-slate-400">الدرجة المرقى إليها:</span>
                                    <Badge className="bg-green-600 font-bold">{selectedForPostpone.next_rank}</Badge>
                                </div>
                            </div>

                            {/* Reason */}
                            <div className="space-y-1.5">
                                <Label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                    سبب التأجيل
                                </Label>
                                <Input
                                    value={postponeReason}
                                    onChange={(e) => setPostponeReason(e.target.value)}
                                    placeholder="أدخل سبب تأجيل الترقية..."
                                    className="h-11 rounded-xl text-right font-bold border-slate-200 focus:border-amber-500 focus:ring-amber-500/20"
                                />
                            </div>

                            {/* Postpone Until */}
                            <div className="space-y-1.5">
                                <Label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 flex-row-reverse">
                                    تاريخ الترقية المقبلة <span className="text-red-500">*</span>
                                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                                </Label>
                                <MyDatePicker
                                    value={postponeUntil}
                                    onChange={(date) => setPostponeUntil(date || '')}
                                    placeholder="اختر تاريخ الترقية التالية"
                                />
                                <p className="text-[10px] text-slate-400 text-right">
                                    * لن يظهر الفرد في قائمة المستحقين حتى هذا التاريخ.
                                </p>
                            </div>



                            {/* Notes */}
                            <div className="space-y-1.5">
                                <Label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                    ملاحظات (اختياري)
                                </Label>
                                <textarea
                                    value={postponeNotes}
                                    onChange={(e) => setPostponeNotes(e.target.value)}
                                    placeholder="أي ملاحظات إضافية..."
                                    rows={3}
                                    className="w-full rounded-xl text-right font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 p-3 text-sm resize-none outline-none"
                                />
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-2">
                                <Button
                                    onClick={handlePostpone}
                                    disabled={postponeLoading || !postponeUntil}
                                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-black h-12 rounded-2xl shadow-lg shadow-amber-500/20 transition-all active:scale-95"
                                >
                                    {postponeLoading ? (
                                        <span className="flex items-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            جاري الحفظ...
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            <PauseCircle className="w-5 h-5" />
                                            تأجيل الترقية
                                        </span>
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setPostponeDialogOpen(false)}
                                    className="flex-1 font-bold h-12 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all"
                                >
                                    إلغاء
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* ===== Bulk Postpone Promotion Dialog ===== */}
            <Dialog open={bulkPostponeOpen} onOpenChange={setBulkPostponeOpen}>
                <DialogContent
                    aria-describedby={undefined}
                    className="max-w-lg bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl"
                    dir="rtl"
                >
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-black flex items-center gap-2 text-amber-600 dark:text-amber-400">
                            <PauseCircle className="w-6 h-6" />
                            تأجيل ترقية المحددين
                        </DialogTitle>
                    </DialogHeader>

                    <div className="mt-4 space-y-4">
                        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-800 space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600 dark:text-slate-400">عدد الأفراد المحددين للتأجيل:</span>
                                <span className="font-black text-slate-800 dark:text-slate-100">{toArabicNumerals(selectedPersonnelIds.size)}</span>
                            </div>
                        </div>

                        {/* Reason */}
                        <div className="space-y-1.5">
                            <Label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                سبب التأجيل للجميع
                            </Label>
                            <Input
                                value={bulkPostponeReason}
                                onChange={(e) => setBulkPostponeReason(e.target.value)}
                                placeholder="أدخل سبب تأجيل الترقية..."
                                className="h-11 rounded-xl text-right font-bold border-slate-200 focus:border-amber-500 focus:ring-amber-500/20"
                            />
                        </div>

                        {/* Postpone Until */}
                        <div className="space-y-1.5">
                            <Label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 flex-row-reverse">
                                تاريخ الترقية المقبلة للجميع <span className="text-red-500">*</span>
                                <Clock className="w-3.5 h-3.5 text-amber-500" />
                            </Label>
                            <MyDatePicker
                                value={bulkPostponeUntil}
                                onChange={(date) => setBulkPostponeUntil(date || '')}
                                placeholder="اختر تاريخ الترقية التالية"
                            />
                            <p className="text-[10px] text-slate-400 text-right">
                                * لن يظهر الأفراد المحددون في قائمة المستحقين حتى هذا التاريخ.
                            </p>
                        </div>

                        {/* Notes */}
                        <div className="space-y-1.5">
                            <Label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                ملاحظات (اختياري)
                            </Label>
                            <textarea
                                value={bulkPostponeNotes}
                                onChange={(e) => setBulkPostponeNotes(e.target.value)}
                                placeholder="أي ملاحظات إضافية..."
                                rows={3}
                                className="w-full rounded-xl text-right font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 p-3 text-sm resize-none outline-none"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-2">
                            <Button
                                onClick={handleBulkPostpone}
                                disabled={bulkPostponeLoading || !bulkPostponeUntil}
                                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-black h-12 rounded-2xl shadow-lg shadow-amber-500/20 transition-all active:scale-95"
                            >
                                {bulkPostponeLoading ? (
                                    <span className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        جاري الحفظ...
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        <PauseCircle className="w-5 h-5" />
                                        تأجيل ترقية الجميع
                                    </span>
                                )}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setBulkPostponeOpen(false)}
                                className="flex-1 font-bold h-12 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all"
                            >
                                إلغاء
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={bulkConfirmOpen} onOpenChange={setBulkConfirmOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
                            <TrendingUp className="w-8 h-8 text-green-600" />
                            تأكيد تنفيذ الترقية الجماعية
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed pt-2">
                                هل أنت متأكد من ترقية عدد <strong className="text-blue-600">{toArabicNumerals(selectedPersonnelIds.size)}</strong> أفراد دفعة واحدة؟

                                <div className="max-h-[60vh] overflow-y-auto px-1 mt-4">
                                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                                        <div className="space-y-2">
                                            <Label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 flex-row-reverse">
                                                تاريخ تنفيذ الترقية للجميع
                                                <Calendar className="w-3 h-3" />
                                            </Label>
                                            <MyDatePicker
                                                value={selectedPromotionDate}
                                                onChange={(date) => setSelectedPromotionDate(date || '')}
                                                placeholder="اختر تاريخ الترقية"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 flex-row-reverse">
                                                رقم القرار الوزاري للجميع
                                                <ShieldAlert className="w-3 h-3 text-blue-500" />
                                            </Label>
                                            <Input
                                                value={decisionNumber}
                                                onChange={(e) => setDecisionNumber(e.target.value)}
                                                placeholder="أدخل رقم القرار الصادر بالترقية"
                                                className="h-11 rounded-xl bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 text-right font-bold"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                        <AlertDialogAction
                            onClick={handleBulkPromote}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-green-500/20 active:scale-95 transition-all text-base flex-1"
                        >
                            تنفيذ الترقية للكل
                        </AlertDialogAction>
                        <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base flex-1">
                            تراجع
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={bulkDeleteDialogOpen} onOpenChange={setBulkDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
                            <TrendingUp className="w-8 h-8 text-red-600" />
                            تأكيد حذف الترقية الجماعية
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed pt-2">
                            هل أنت متأكد من حذف عدد <strong className="text-red-600">{toArabicNumerals(selectedHistoryEntryIds.size)}</strong> سجلات ترقيات دفعة واحدة؟ سيتم التراجع عن هذه الترقيات نهائياً وإعادة رتب الأفراد وتواريخ ترقياتهم كما كانت.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                        <AlertDialogAction
                            onClick={handleBulkDelete}
                            disabled={bulkDeleteLoading}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-8 rounded-2xl shadow-lg shadow-red-500/20 active:scale-95 transition-all text-base flex-1"
                        >
                            {bulkDeleteLoading ? 'جاري الحذف...' : 'نعم، أحذف السجلات المحددة'}
                        </AlertDialogAction>
                        <AlertDialogCancel className="font-bold h-12 px-8 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all text-base flex-1">
                            تراجع
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">
                            تأكيد حذف الترقية؟
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                            سيتم حذف هذا السجل نهائياً. هل أنت متأكد من رغبتك في المتابعة؟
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
        </DashboardLayout>
    );
}

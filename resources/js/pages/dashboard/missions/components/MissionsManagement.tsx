import { useRef, useState, useEffect, useCallback } from 'react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Search, Plus, X, FileText, Printer } from 'lucide-react';
import { toArabicNumerals, formatDateArabic, formatDateTimeArabic } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { LedgerRegisterDialog } from '../../ledgers/components/LedgerRegisterDialog';
import type { LedgerDefinition, LedgerEntry } from '../../../../types';
import { usePermissions } from '@/hooks/usePermissions';
import axios from 'axios';
import { router } from '@inertiajs/react'; // Add router import
import { route } from 'ziggy-js';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Globe, Shield, Clock } from 'lucide-react';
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
    type?: 'internal_mission' | 'external_mission' | 'un_mission' | 'daily_mission';
    onRefreshCounts?: () => void;
    countMode?: 'active' | 'all';
    departmentId?: string | number;
    subDepartmentId?: string | number;
    rankId?: string | number;
    governorateId?: string | number;
    globalSearch?: string;
    showTabs?: boolean;
}

export function MissionsManagement({ 
    type: initialType = 'internal_mission', 
    onRefreshCounts, 
    countMode = 'active',
    departmentId,
    subDepartmentId,
    rankId,
    governorateId,
    globalSearch,
    showTabs = false
}: MissionsManagementProps) {
    const [activeType, setActiveType] = useState(initialType);

    useEffect(() => {
        setActiveType(initialType);
    }, [initialType]);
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
    const ledgerIdMap: Record<string, string> = {
        'un_mission': 'peacekeeping-mission-ledger',
        'internal_mission': 'internal-mission-ledger',
        'external_mission': 'external-mission-ledger',
        'daily_mission': 'daily-mission-ledger'
    };
    const currentLedgerId = ledgerIdMap[activeType];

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
    const typeRef = useRef(activeType);
    const searchRef = useRef(searchValue);
    const ledgerTableRef = useRef<any>(null);
    const isMountedRef = useRef(false); // Skip double-fire on first mount

    // Sync refs with props
    useEffect(() => {
        countModeRef.current = countMode;
        typeRef.current = activeType;
        searchRef.current = searchValue || globalSearch || '';
    }, [countMode, activeType, searchValue, globalSearch]);

    const [tabCounts, setTabCounts] = useState<Record<string, number>>({});
    const [loadingCounts, setLoadingCounts] = useState(false);

    const fetchTabCounts = useCallback(() => {
        setLoadingCounts(true);
        axios.get('/api/ledgers/multiple-counts', {
            params: {
                ledger_ids: Object.values(ledgerIdMap),
                active_today: countMode === 'active' ? 'true' : 'false',
                department_id: departmentId,
                sub_department_id: subDepartmentId,
                rank_id: rankId,
                governorate_id: governorateId
            }
        })
            .then(res => {
                if (res.data.success) {
                    // Map ledger IDs back to tab keys
                    const counts: Record<string, number> = {};
                    Object.entries(ledgerIdMap).forEach(([key, id]) => {
                        counts[key] = res.data.counts[id] || 0;
                    });
                    setTabCounts(counts);
                }
            })
            .catch(err => console.error('Failed to fetch tab counts:', err))
            .finally(() => setLoadingCounts(false));
    }, [departmentId, subDepartmentId, rankId, governorateId, countMode]);

    useEffect(() => {
        if (showTabs) fetchTabCounts();
    }, [fetchTabCounts, showTabs]);

    // Force table reload when countMode or type changes (skip initial mount)
    useEffect(() => {
        if (!isMountedRef.current) {
            isMountedRef.current = true;
            return; // DataTables already makes the initial request on its own
        }
        if (ledgerTableRef.current) {
            const api = ledgerTableRef.current.getApi?.() || ledgerTableRef.current.dt?.();
            if (api && api.ajax?.reload) {
                // If the type (ledger) changed, we should update the URL too
                const newUrl = `/api/ledgers/${ledgerIdMap[activeType]}/entries`;
                if (api.ajax.url() !== newUrl) {
                    api.ajax.url(newUrl).load(null, false);
                } else {
                    api.ajax.reload(null, false);
                }
            }
        }
        // Also refresh counts when the table is reloaded due to data changes
        fetchTabCounts();
    }, [countMode, activeType, fetchTabCounts, searchValue, globalSearch]);

    const handleClearSearch = () => {
        setSearchValue('');
        searchRef.current = '';

        // Remove search param from URL without refreshing
        const url = new URL(window.location.href);
        url.searchParams.delete('search');
        window.history.replaceState({}, '', url);

        ledgerTableRef.current?.getApi?.().ajax.reload(null, false);
    };

    const handleMissionPrint = async () => {
        const typeLabels: Record<string, string> = {
            daily_mission: 'يومية',
            internal_mission: 'داخلية',
            external_mission: 'خارجية',
            un_mission: 'حفظ السلام'
        };
        const typeTitle = `كشف مأمورية ${typeLabels[activeType] || ''}`;

        try {
            const api = (ledgerTableRef.current as any)?.getApi();
            if (!api) {
                toast.error('لم يتم تحميل البيانات بعد.');
                return;
            }

            // Fetch all data without pagination
            const dtParams = api.ajax.params() || {};
            const printParams = { ...dtParams, length: -1, start: 0 };

            const buildQueryString = (params: any, prefix = ''): string => {
                const query: string[] = [];
                for (const key in params) {
                    if (Object.prototype.hasOwnProperty.call(params, key)) {
                        const k = prefix ? `${prefix}[${key}]` : key;
                        const v = params[key];
                        if (v !== null && typeof v === 'object') {
                            query.push(buildQueryString(v, k));
                        } else {
                            query.push(`${encodeURIComponent(k)}=${encodeURIComponent(v === undefined ? '' : v)}`);
                        }
                    }
                }
                return query.join('&');
            };

            const queryString = buildQueryString(printParams);
            const ledgerUrl = `/api/ledgers/${currentLedgerId}/entries`;
            const response = await fetch(`${ledgerUrl}?${queryString}`, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            const json = await response.json();
            const data: any[] = json.data || [];

            if (data.length === 0) {
                toast.error('لا توجد بيانات للطباعة.');
                return;
            }

            // Build column headers and rows based on mission type
            const isUN = activeType === 'un_mission';

            const headers = isUN
                ? ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'الدولة', 'الجهة الموفد إليها', 'تاريخ السفر', 'تاريخ العودة', 'ملاحظات', 'القرار الوزاري']
                : ['م', 'الدرجة', 'الاسم', 'رقم الشرطة', 'جهة العمل', 'المكان', 'تاريخ القيام', 'تاريخ العودة', 'ملاحظات'];

            const td = (content: string, extra = '') =>
                `<td style="border:1px solid #000;padding:5px 6px;text-align:center;font-weight:bold;font-size:12px;vertical-align:middle;${extra}">${content}</td>`;

            const tableRows = data.map((p: any, index: number) => {
                const seqNum = toArabicNumerals(index + 1);
                const rank = p.person_rank_title || '-';
                const name = isUN ? (p.person_name_full || p.person_name || '-') : (p.person_name || '-');
                const policeNum = toArabicNumerals(p.person_police_number || '-');
                const notes = p.notes ? p.notes : '-';

                let cells = '';
                if (isUN) {
                    cells = [
                        td(seqNum),
                        td(rank),
                        td(name, 'text-align:right;padding-right:8px;white-space:nowrap;'),
                        td(policeNum),
                        td(p.country || '-'),
                        td(p.destinationEntity || '-'),
                        td(formatDateArabic(p.travelDate)),
                        td(formatDateArabic(p.returnDate)),
                        td(notes, 'white-space:pre-wrap;text-align:right;max-width:200px;'),
                        td(p.ministerialDecisionNumber ? toArabicNumerals(p.ministerialDecisionNumber) : '-'),
                    ].join('');
                } else {
                    cells = [
                        td(seqNum),
                        td(rank),
                        td(name, 'text-align:right;padding-right:8px;white-space:nowrap;'),
                        td(policeNum),
                        td(p.workUnit || '-'),
                        td(p.location || '-'),
                        td(formatDateArabic(p.travelDate)),
                        td(formatDateArabic(p.returnDate)),
                        td(notes, 'white-space:pre-wrap;text-align:right;max-width:200px;'),
                    ].join('');
                }
                return `<tr style="background:${index % 2 === 0 ? '#fff' : '#f9fafb'}">${cells}</tr>`;
            }).join('');

            const headerRow = headers.map(h =>
                `<th style="border:1px solid #000;background:#e5e7eb;padding:8px 6px;font-weight:bold;font-size:13px;text-align:center;">${h}</th>`
            ).join('');

            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            printWindow.document.write(`
                <!DOCTYPE html>
                <html dir="rtl">
                <head>
                    <meta charset="UTF-8" />
                    <title>${typeTitle}</title>
                    <style>
                        @page { size: landscape; margin: 10mm; }
                        @media print { .no-print { display: none !important; } }
                        body { font-family: 'Arial', sans-serif; padding: 10px; background: white; direction: rtl; }
                        table { width: 100%; border-collapse: collapse; border: 2px solid #000; }
                        h2 { text-align: center; margin-bottom: 16px; font-size: 20px; font-weight: 900; }
                        .no-print-btn {
                            position: fixed; top: 20px; left: 20px;
                            padding: 10px 20px; background: #ef4444; color: white;
                            border: none; border-radius: 8px; cursor: pointer; font-weight: bold; z-index: 9999;
                        }
                    </style>
                </head>
                <body>
                    <button class="no-print no-print-btn" onclick="window.close()">إغلاق النافذة</button>
                    <h2>${typeTitle}</h2>
                    <table>
                        <thead><tr>${headerRow}</tr></thead>
                        <tbody>${tableRows}</tbody>
                    </table>
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 500);

        } catch (error) {
            console.error('Print Error:', error);
            toast.error('حدث خطأ أثناء تحضير الطباعة');
        }
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {showTabs && (
                <div className="flex flex-col gap-4">
                    <Tabs value={activeType} onValueChange={(v: any) => setActiveType(v)} dir="rtl" className="w-full">
                        <TabsList className="w-full grid grid-cols-2 md:grid-cols-4 h-14 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-xl p-1 mb-8 shadow-sm gap-1">
                            <TabsTrigger
                                value="daily_mission"
                                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-2 h-full rounded-lg transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                            >
                                <span className="font-bold text-base">مأموريات يومية</span>
                                {tabCounts.daily_mission !== undefined && (
                                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 min-w-[36px] text-center rounded-full text-base font-black font-['Cairo'] group-data-[state=active]:bg-blue-600 group-data-[state=active]:text-white transition-colors">
                                        {toArabicNumerals(tabCounts.daily_mission)}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="internal_mission"
                                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-2 h-full rounded-lg transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                            >
                                <span className="font-bold text-base">مأموريات داخلية</span>
                                {tabCounts.internal_mission !== undefined && (
                                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 min-w-[36px] text-center rounded-full text-base font-black font-['Cairo'] group-data-[state=active]:bg-blue-600 group-data-[state=active]:text-white transition-colors">
                                        {toArabicNumerals(tabCounts.internal_mission)}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="external_mission"
                                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-2 h-full rounded-lg transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                            >
                                <span className="font-bold text-base">مأموريات خارجية</span>
                                {tabCounts.external_mission !== undefined && (
                                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 min-w-[36px] text-center rounded-full text-base font-black font-['Cairo'] group-data-[state=active]:bg-blue-600 group-data-[state=active]:text-white transition-colors">
                                        {toArabicNumerals(tabCounts.external_mission)}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="un_mission"
                                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-2 h-full rounded-lg transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                            >
                                <span className="font-bold text-base">حفظ السلام</span>
                                {tabCounts.un_mission !== undefined && (
                                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 min-w-[36px] text-center rounded-full text-base font-black font-['Cairo'] group-data-[state=active]:bg-blue-600 group-data-[state=active]:text-white transition-colors">
                                        {toArabicNumerals(tabCounts.un_mission)}
                                    </span>
                                )}
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            )}

            <div className="space-y-3 mb-8">
                <div className="flex gap-3 items-center">
                    <div className="relative flex-1">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <Input
                            type="text"
                            placeholder="ابحث بالاسم، الدرجة، رقم الشرطة، المحافظة..."
                            value={searchValue}
                            onChange={(e) => {
                                setSearchValue(e.target.value);
                                searchRef.current = e.target.value;
                            }}
                            className="h-12 text-base pr-10 pl-10 rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-700 transition-colors shadow-sm font-bold"
                        />
                        {searchValue && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchValue('');
                                    searchRef.current = '';
                                }}
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 hover:bg-red-100 dark:bg-slate-600 dark:hover:bg-red-900/50 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 flex items-center justify-center transition-all"
                                title="مسح البحث"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={() => setLedgerRegisterOpen(true)}
                            className="gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm bg-blue-600 hover:bg-blue-700 text-white font-bold"
                        >
                            <Plus className="w-4 h-4" />
                            تسجيل جديد
                        </Button>
                        <Button
                            onClick={() => window.location.href = `/ledgers/${currentLedgerId}`}
                            className="gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 font-bold"
                        >
                            <FileText className="w-4 h-4" />
                            عرض الدفتر
                        </Button>
                        <Button
                            onClick={() => handleMissionPrint()}
                            className="gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                        >
                            <Printer className="w-4 h-4" />
                            طباعة
                        </Button>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden p-1">
                <CustomDataTable
                    key={`${activeType}-${departmentId}-${subDepartmentId}-${rankId}-${governorateId}-${searchValue}-${globalSearch}`}
                    ref={ledgerTableRef}
                    ajax={{
                                url: `/api/ledgers/${currentLedgerId}/entries`,
                                data: (d: any) => {
                                    const urlParams = new URLSearchParams(window.location.search);
                                    const deptId = departmentId || urlParams.get('department_id');
                                    if (deptId) d.department_id = deptId;
                                    
                                    const subDeptId = subDepartmentId || urlParams.get('sub_department_id');
                                    if (subDeptId) d.sub_department_id = subDeptId;
                                    
                                    if (rankId) d.rank_id = rankId;
                                    if (governorateId) d.governorate_id = governorateId;

                                    const highlightPersonId = urlParams.get('highlight_person_id');
                                    if (highlightPersonId) d.highlight_person_id = highlightPersonId;

                                    d.search = { value: searchRef.current, regex: false };
                                    if (countModeRef.current === 'active') {
                                        d.active_today = 'true';
                                        d.status = 'active';
                                    } else {
                                        d.status = 'all';
                                    }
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
                                searching: true,
                                buttons: [
                                    'excel', 'pdf'
                                ],
                                createdRow: (row: HTMLTableRowElement, data: any) => {
                                    const urlParams = new URLSearchParams(window.location.search);
                                    const highlightPersonId = urlParams.get('highlight_person_id');
                                    if (highlightPersonId && String(data.person_id) === String(highlightPersonId)) {
                                        row.classList.add('bg-blue-50/80', 'dark:bg-blue-900/30', 'ring-2', 'ring-blue-500', 'ring-inset');
                                        setTimeout(() => {
                                            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        }, 500);
                                    }
                                },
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
                                                '<mark class="bg-yellow-100/80 dark:bg-yellow-500/20 text-yellow-900 dark:text-yellow-100 px-0.5 rounded-sm font-bold border-b-2 border-yellow-400 dark:border-yellow-500 shadow-sm">$1</mark>'
                                            );
                                            node.parentNode?.replaceChild(span, node);
                                        });
                                    });
                                }
                            } as any}
                            columns={activeType === 'un_mission' ? [
                                { title: 'م', data: 'DT_RowIndex', className: 'text-center font-bold w-12', orderable: false, searchable: false, render: (d: any) => toArabicNumerals(d) },
                                { title: 'الدرجة', data: 'person_rank_title', className: 'text-center', render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d || '-'}</span>`, searchable: false },
                                {
                                    title: 'الاسم',
                                    data: 'person_name_full',
                                    className: 'min-w-[200px] text-right',
                                    render: (d: any, _type: any, row: any) => {
                                        const secondaryStatus = row.person_secondary_status || row.personSecondaryStatus;
                                        const secondaryStatusUrl = row.person_secondary_status_url || row.personSecondaryStatusUrl;
                                        const personId = row.person_id || row.personId;
                                        const cleanStatus = secondaryStatus ? secondaryStatus.replace(/^\s*-\s*/, '') : '';
                                        
                                        const statusBadge = cleanStatus ? `
                                            <a href="${secondaryStatusUrl || '#'}" class="mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold border border-amber-200 inline-block hover:bg-amber-200 transition-colors cursor-pointer decoration-none">
                                                ${cleanStatus}
                                            </a>` : '';
                                        return `<div class="flex flex-col items-center justify-center gap-0.5 py-1">
                                            <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.personId}" data-action="view-name">${d || (row.fullName || '-')}</span>
                                            ${statusBadge}
                                        </div>`;
                                    },
                                    searchable: true
                                },
                                { title: 'رقم الشرطة', data: 'person_police_number', className: 'text-center font-semibold', render: (d: any) => toArabicNumerals(d || '-'), searchable: true },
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
                                    data: 'person_name',
                                    className: 'min-w-[200px] text-right',
                                    render: (d: any, _type: any, row: any) => {
        const secondaryStatus = row.person_secondary_status || row.personSecondaryStatus;
        const secondaryStatusUrl = row.person_secondary_status_url || row.personSecondaryStatusUrl;
        const cleanStatus = secondaryStatus ? secondaryStatus.replace(/^\s*-\s*/, '') : '';
        const statusBadge = cleanStatus ? `
          <a href="${secondaryStatusUrl || '#'}" class="mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold border border-amber-200 inline-block hover:bg-amber-200 transition-colors cursor-pointer decoration-none">
            ${cleanStatus}
          </a>` : '';
        return `<div class="flex flex-col items-center justify-center gap-0.5 py-1">
            <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.personId}" data-action="view-name">${d || (row.fullName || '-')}</span>
            ${statusBadge}
        </div>`;
    },
                                    searchable: true
                                },
                                { title: 'رقم الشرطة', data: 'person_police_number', className: 'text-center font-semibold', render: (d: any) => toArabicNumerals(d || '-'), searchable: true },
                                { title: 'جهة العمل', data: 'workUnit', className: 'text-center min-w-[120px]', searchable: false },
                                { title: 'المكان', data: 'location', className: 'text-center font-bold', searchable: false },
                                { title: 'تاريخ القيام', data: 'travelDate', className: 'text-center font-semibold', render: (d: any) => formatDateArabic(d), searchable: false },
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

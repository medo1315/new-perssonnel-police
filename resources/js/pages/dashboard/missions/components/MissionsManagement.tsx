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
                            onClick={() => {
                                const api = (ledgerTableRef.current as any)?.getApi();
                                if (api) {
                                    api.button('.buttons-print').trigger();
                                }
                            }}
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
                                    {
                                        extend: 'print',
                                        text: 'طباعة',
                                        className: 'hidden buttons-print',
                                        title: '',
                                        exportOptions: {
                                            columns: ':not(:last-child)'
                                        },
                                        customize: function (win: any) {
                                            win.document.body.style.direction = 'rtl';
                                            win.document.body.style.textAlign = 'right';
                                            
                                            // Determine mission type label
                                            const typeLabels: any = {
                                                daily_mission: 'يومية',
                                                internal_mission: 'داخلية',
                                                external_mission: 'خارجية',
                                                un_mission: 'حفظ السلام'
                                            };
                                            const currentTypeLabel = typeLabels[activeType] || '';
                                            
                                            // Add Header
                                            const header = win.document.createElement('div');
                                            header.style.textAlign = 'center';
                                            header.style.marginBottom = '20px';
                                            header.innerHTML = `<h1 style="font-family: Cairo, Arial, sans-serif; font-size: 24px; font-weight: bold; border-bottom: 2px solid #333; padding-bottom: 10px; display: inline-block;">كشف مأمورية ${currentTypeLabel}</h1>`;
                                            win.document.body.insertBefore(header, win.document.body.firstChild);

                                            const table = win.document.body.querySelector('table');
                                            if (table) {
                                                table.classList.add('compact');
                                                table.style.fontSize = '12pt';
                                                table.style.width = '100%';
                                            }
                                            
                                            // Custom Print CSS
                                            const css = `
                                                @page { size: landscape; margin: 1cm; }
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
                                                    padding: 8px 4px !important; 
                                                    text-align: center !important; 
                                                    vertical-align: middle !important;
                                                    font-size: 10pt !important;
                                                    white-space: normal !important;
                                                    word-wrap: break-word !important;
                                                    overflow-wrap: break-word !important;
                                                    overflow: visible !important;
                                                }
                                                
                                                body table.dataTable th { 
                                                    background-color: #eee !important; 
                                                    font-weight: bold !important;
                                                    border-bottom: 2pt solid black !important;
                                                }
                                                
                                                /* Fix overlapping by resetting flex layouts in print */
                                                body table.dataTable td div, 
                                                body table.dataTable td span { 
                                                    display: block !important; 
                                                    white-space: normal !important; 
                                                    word-wrap: break-word !important;
                                                    overflow-wrap: break-word !important;
                                                }

                                                /* Precise Column Widths (Total ~100%) */
                                                body table.dataTable th:nth-child(1), body table.dataTable td:nth-child(1) { width: 30px !important; } /* م */
                                                body table.dataTable th:nth-child(2), body table.dataTable td:nth-child(2) { width: 100px !important; } /* الدرجة */
                                                body table.dataTable th:nth-child(3), body table.dataTable td:nth-child(3) { width: 280px !important; text-align: right !important; padding-right: 8px !important; } /* الاسم */
                                                
                                                /* Force Name to stay on a single line */
                                                body table.dataTable th:nth-child(3), 
                                                body table.dataTable td:nth-child(3),
                                                body table.dataTable td:nth-child(3) div,
                                                body table.dataTable td:nth-child(3) span { 
                                                    white-space: nowrap !important; 
                                                    word-break: normal !important;
                                                    word-wrap: normal !important;
                                                    overflow-wrap: normal !important;
                                                }
                                                
                                                body table.dataTable th:nth-child(4), body table.dataTable td:nth-child(4) { width: 90px !important; } /* رقم الشرطة */
                                                body table.dataTable th:nth-child(5), body table.dataTable td:nth-child(5) { width: 120px !important; } /* جهة العمل */
                                                body table.dataTable th:nth-child(6), body table.dataTable td:nth-child(6) { width: 120px !important; } /* المكان */
                                                body table.dataTable th:nth-child(7), body table.dataTable td:nth-child(7) { width: 90px !important; } /* تاريخ القيام */
                                                body table.dataTable th:nth-child(8), body table.dataTable td:nth-child(8) { width: 90px !important; } /* تاريخ العودة */
                                                body table.dataTable th:nth-child(9), body table.dataTable td:nth-child(9) { width: auto !important; } /* ملاحظات */

                                                /* Secondary Status Badges - Hide or simplify */
                                                .rounded-full, a { text-decoration: none !important; color: black !important; display: block !important; font-size: 8pt !important; margin-top: 2px !important; }
                                                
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

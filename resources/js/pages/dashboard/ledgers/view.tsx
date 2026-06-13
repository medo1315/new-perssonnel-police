import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import axios from 'axios';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn, toArabicNumerals, formatDateArabic, formatDateForInput, formatDateTimeArabic } from '@/lib/utils';
import { ArrowLeft, ArrowRight, FileDown, Table as TableIcon, CheckCircle2, History, ShieldAlert, TrendingUp, Pencil, Trash2, Archive, RotateCw, Calendar, CalendarRange, ListFilter, Loader2, Printer, BookOpen } from 'lucide-react';
import CreatableSelect from 'react-select/creatable';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import type { LedgerDefinition, LedgerEntry, LedgerField } from '../../../types';
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { router, usePage, Head } from '@inertiajs/react';
import { generateTableColumns, generateCsvString, exportCsvFile } from '@/utils/ledgerFieldRenderers';
import { usePermissions } from '@/hooks/usePermissions';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { getLedgerPageInfo } from '@/utils/ledgerPageInfo';
import { route } from 'ziggy-js';

interface LedgerDetailProps {
  ledgerId?: string;
}

type BulkLedgerAction = 'archive' | 'restore' | 'delete';

export default function LedgerDetail({ ledgerId }: LedgerDetailProps) {
  const { can } = usePermissions();
  const canAdd = can('add-ledger-entries');
  const canEdit = can('edit-ledger-entries');
  const canDelete = can('delete-ledger-entries');

  const { props, url: pageUrl } = usePage();
  const filters = (props as any).filters || {};
  const available_years = (props as any).available_years || [];

  const [filterMode, setFilterMode] = useState<'year' | 'range' | 'all' | 'year_range'>(filters.mode || 'year');
  const [selectedYear, setSelectedYear] = useState<number>(filters.year || new Date().getFullYear());
  const [fromYear, setFromYear] = useState<number>(filters.from_year || new Date().getFullYear());
  const [toYear, setToYear] = useState<number>(filters.to_year || new Date().getFullYear());
  const [dateFrom, setDateFrom] = useState<string>(filters.from || '');
  const [dateTo, setDateTo] = useState<string>(filters.to || '');
  const [isFiltering, setIsFiltering] = useState(false);

  // Sync state changes with URL and reload DataTable
  const applyFilter = useCallback((
    mode: 'year' | 'range' | 'all' | 'year_range',
    year?: number,
    from?: string,
    to?: string,
    fY?: number,
    tY?: number
  ) => {
    setIsFiltering(true);
    const params = new URLSearchParams(window.location.search);
    params.set('mode', mode);
    if (mode === 'year') {
      params.set('year', String(year || selectedYear));
      params.delete('from');
      params.delete('to');
      params.delete('from_year');
      params.delete('to_year');
    }
    if (mode === 'range') {
      params.set('from', from || dateFrom);
      params.set('to', to || dateTo);
      params.delete('year');
      params.delete('from_year');
      params.delete('to_year');
    }
    if (mode === 'year_range') {
      params.set('from_year', String(fY || fromYear));
      params.set('to_year', String(tY || toYear));
      params.delete('year');
      params.delete('from');
      params.delete('to');
    }
    if (mode === 'all') {
      params.delete('year');
      params.delete('from');
      params.delete('to');
      params.delete('from_year');
      params.delete('to_year');
    }

    const nextUrl = window.location.pathname + '?' + params.toString();
    router.visit(nextUrl, {
      preserveScroll: true,
      onFinish: () => {
        setIsFiltering(false);
      }
    });
  }, [selectedYear, dateFrom, dateTo, fromYear, toYear]);

  const yearOptions = useMemo(() => {
    return (available_years || []).map((y: number) => ({
      value: y,
      label: toArabicNumerals(y),
    }));
  }, [available_years]);

  const selectedOption = useMemo(() => {
    return yearOptions.find((opt: any) => opt.value === selectedYear) || null;
  }, [yearOptions, selectedYear]);

  const selectStyles = useMemo(() => ({
    control: (base: any) => ({
      ...base,
      borderColor: '#cbd5e1',
      borderRadius: '0.5rem',
      minHeight: '38px',
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#3b82f6',
      }
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isSelected
        ? '#2563eb'
        : state.isFocused
          ? '#eff6ff'
          : 'white',
      color: state.isSelected ? 'white' : '#334155',
      cursor: 'pointer',
      fontWeight: 'bold',
      textAlign: 'right'
    }),
    singleValue: (base: any) => ({
      ...base,
      color: '#334155',
      textAlign: 'right'
    }),
    menu: (base: any) => ({
      ...base,
      zIndex: 9999,
      textAlign: 'right'
    })
  }), []);
  const ledger = (props as any).ledger as LedgerDefinition;
  const bannedLedgerIds: string[] = (props as any).bannedLedgerIds || [];
  const locationSearch = typeof window !== 'undefined' ? window.location.search : '';
  const currentUrlParams = useMemo(() => new URLSearchParams(locationSearch), [locationSearch]);
  const activeTodayView = currentUrlParams.get('view') === 'active_today';
  const activeRankCategoryId = currentUrlParams.get('rank_category_id') || '';
  const activeRankCategoryTitle = currentUrlParams.get('rank_category_title') || (activeRankCategoryId ? `فئة رقم ${toArabicNumerals(activeRankCategoryId)}` : '');

  const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
  const [alternateLedger, setAlternateLedger] = useState<LedgerDefinition | null>(null);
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
  const [bonusHistoryDialogOpen, setBonusHistoryDialogOpen] = useState(false);
  const [currentBonusHistory, setCurrentBonusHistory] = useState('');
  const [historyEntries, setHistoryEntries] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [currentPersonName, setCurrentPersonName] = useState('');
  const [currentPersonId, setCurrentPersonId] = useState<string | null>(null);
  const [selectedEntryIds, setSelectedEntryIds] = useState<Set<string>>(() => new Set());
  const selectedEntryIdsRef = useRef<Set<string>>(new Set());
  const [bulkActionDialogOpen, setBulkActionDialogOpen] = useState(false);
  const [pendingBulkAction, setPendingBulkAction] = useState<BulkLedgerAction | null>(null);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [selectAllLoading, setSelectAllLoading] = useState(false);

  const [evaluationStats, setEvaluationStats] = useState<any>(null);
  const [personFilterName, setPersonFilterName] = useState<string | null>(null);
  const [personFilterRank, setPersonFilterRank] = useState<string | null>(null);

  const [currentTab, setCurrentTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('tab') || 'active';
    }
    return 'active';
  });

  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('search') || params.get('q') || '';
    }
    return '';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const tab = urlParams.get('tab');
      if (tab && tab !== currentTab) {
        setCurrentTab(tab);
      }

      const q = urlParams.get('search') || urlParams.get('q') || '';
      if (q !== searchQuery) {
        setSearchQuery(q);
      }
    }
  }, [pageUrl]);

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
        setCurrentTab(tab);
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, []);

  // New Effect: If we have a highlight but no search query, try to get the person's name for filtering
  useEffect(() => {
    const highlightId = currentUrlParams.get('highlight');
    if (highlightId && !searchQuery) {
      axios.get(`/api/ledgers/${ledger.id}/entries/${highlightId}`)
        .then(res => {
          if (res.data && res.data.person?.name) {
            setSearchQuery(res.data.person.name);
          }
        })
        .catch(err => console.error("Could not fetch entry for auto-search", err));
    }
  }, [ledger?.id]);

  useEffect(() => {
    const pId = currentUrlParams.get('person_id');
    if (pId) {
      axios.get(`/api/personnel/${pId}`)
        .then(res => {
          if (res.data && res.data.data) {
            setPersonFilterName(res.data.data.name);
            setPersonFilterRank(res.data.data.rank?.title || res.data.data.rank || '');
          }
        })
        .catch(err => console.error("Error fetching person info for header", err));
    } else {
      setPersonFilterName(null);
      setPersonFilterRank(null);
    }
  }, [currentUrlParams, pageUrl]);

  const [counts, setCounts] = useState({ active: 0, archive: 0 });
  const [countsLoading, setCountsLoading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const endDateField = useMemo(() => {
    if (!ledger || !ledger.fields) return null;
    const endKeys = ['returnDate', 'endDate', 'toDate', 'durationTo', 'returnToWorkDate', 'delegationTo', 'secondmentEndDate', 'renewalDate'];
    return ledger.fields.find(f => endKeys.includes(f.key));
  }, [ledger]);

  const isArchiveTab = currentTab === 'archive';

  const [fieldFilters, setFieldFilters] = useState<Record<string, string>>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const filters = params.get('filters');
      if (filters) {
        try { return JSON.parse(filters); } catch (e) { return {}; }
      }
    }
    return {};
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(Object.keys(fieldFilters).length > 0);
  const fieldFiltersRef = useRef(fieldFilters);
  const searchRef = useRef<string>('');
  const tableRef = useRef<any>(null); // To reload table
  const canBulkSelect = canEdit || canDelete;
  const selectedCount = selectedEntryIds.size;

  const syncSelectionControls = useCallback(() => {
    if (typeof document === 'undefined') return;

    const selected = selectedEntryIdsRef.current;
    const rowCheckboxes = Array.from(document.querySelectorAll<HTMLInputElement>('.ledger-entry-select'));
    const visibleIds = rowCheckboxes
      .map((checkbox) => checkbox.getAttribute('data-entry-id'))
      .filter((id): id is string => Boolean(id));

    rowCheckboxes.forEach((checkbox) => {
      const entryId = checkbox.getAttribute('data-entry-id');
      checkbox.checked = Boolean(entryId && selected.has(entryId));
    });

    const selectedVisibleCount = visibleIds.filter((id) => selected.has(id)).length;
    const headerCheckboxes = Array.from(document.querySelectorAll<HTMLInputElement>('.ledger-entry-select-all'));

    headerCheckboxes.forEach((checkbox) => {
      checkbox.checked = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
      checkbox.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length;
      checkbox.disabled = visibleIds.length === 0;
    });
  }, []);

  useEffect(() => {
    selectedEntryIdsRef.current = selectedEntryIds;
    syncSelectionControls();
  }, [selectedEntryIds, syncSelectionControls]);

  useEffect(() => {
    setSelectedEntryIds(new Set());
  }, [ledger?.id, currentTab, searchQuery, fieldFilters]);

  const fetchCounts = useCallback(() => {
    if (!ledger) return;
    setCountsLoading(true);

    const params = new URLSearchParams();
    if (Object.keys(fieldFilters).length > 0) {
      params.append('field_filters', JSON.stringify(fieldFilters));
    }

    const urlParams = new URLSearchParams(window.location.search);
    const personId = urlParams.get('person_id');
    if (personId) params.append('person_id', personId);

    const rankCategoryId = urlParams.get('rank_category_id');
    if (rankCategoryId) params.append('rank_category_id', rankCategoryId);

    const departmentId = urlParams.get('department_id');
    if (departmentId) params.append('department_id', departmentId);

    const subDepartmentId = urlParams.get('sub_department_id');
    if (subDepartmentId) params.append('sub_department_id', subDepartmentId);

    // Add date filter parameters
    params.append('mode', filterMode);
    if (filterMode === 'year') params.append('year', String(selectedYear));
    if (filterMode === 'year_range') {
      params.append('from_year', String(fromYear));
      params.append('to_year', String(toYear));
    }
    if (filterMode === 'range') {
      if (dateFrom) params.append('from', dateFrom);
      if (dateTo) params.append('to', dateTo);
    }

    const queryString = params.toString();
    const activeUrl = `/api/ledgers/${ledger.id}/entries/count?status=active${queryString ? '&' + queryString : ''}`;
    const archiveUrl = `/api/ledgers/${ledger.id}/entries/count?status=archive${queryString ? '&' + queryString : ''}`;

    Promise.all([
      axios.get(activeUrl),
      axios.get(archiveUrl)
    ])
      .then(([activeRes, archiveRes]) => {
        setCounts({
          active: activeRes.data.count || 0,
          archive: archiveRes.data.count || 0
        });

        if (activeRes.data.evaluation_stats) {
          setEvaluationStats(activeRes.data.evaluation_stats);
        } else if (archiveRes.data.evaluation_stats) {
          setEvaluationStats(archiveRes.data.evaluation_stats);
        } else {
          setEvaluationStats(null);
        }
      })
      .catch(err => console.error("Error fetching counts", err))
      .finally(() => setCountsLoading(false));
  }, [ledger, fieldFilters, filterMode, selectedYear, fromYear, toYear, dateFrom, dateTo]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts, currentTab, filterMode, selectedYear, fromYear, toYear, dateFrom, dateTo]);



  // Helper function to reload table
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

  useEffect(() => {
    fieldFiltersRef.current = fieldFilters;
    reloadTable();
  }, [fieldFilters, reloadTable]);

  // Sync search and filters with URL
  useEffect(() => {
    const url = new URL(window.location.href);
    if (searchQuery) {
      if (url.searchParams.has('search')) {
        url.searchParams.set('search', searchQuery);
      } else {
        url.searchParams.set('q', searchQuery);
      }
    } else {
      url.searchParams.delete('q');
      url.searchParams.delete('search');
    }

    if (Object.keys(fieldFilters).length > 0) {
      url.searchParams.set('filters', JSON.stringify(fieldFilters));
    } else {
      url.searchParams.delete('filters');
    }

    window.history.replaceState({}, '', url.toString());

    // Keep searchRef in sync
    searchRef.current = searchQuery;

    // Apply search to DataTable
    const timer = setTimeout(() => {
      const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
      if (api) {
        api.search(searchQuery).draw();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, fieldFilters]);

  useEffect(() => {
    if (currentUrlParams.get('highlight')) {
      reloadTable();
    }
  }, [currentUrlParams, reloadTable]);

  useEffect(() => {
    reloadTable();
  }, [currentTab, reloadTable]);

  // Ajax options for DataTables
  const ajaxOptions = useMemo(() => {
    if (!ledger) return {};

    return {
      url: `/api/ledgers/${ledger.id}/entries`,
      type: 'GET',
      data: (d: any) => {
        // Add custom filters
        const currentFilters = fieldFiltersRef.current;
        if (Object.keys(currentFilters).length > 0) {
          d.field_filters = JSON.stringify(currentFilters);
        }

        // Add date filter parameters
        d.mode = filterMode;
        if (filterMode === 'year') d.year = selectedYear;
        if (filterMode === 'year_range') {
          d.from_year = fromYear;
          d.to_year = toYear;
        }
        if (filterMode === 'range') {
          d.from = dateFrom;
          d.to = dateTo;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const personId = urlParams.get('person_id');
        if (personId) {
          d.person_id = personId;
        }

        const rankCategoryId = urlParams.get('rank_category_id');
        if (rankCategoryId) {
          d.rank_category_id = rankCategoryId;
        }

        const departmentId = urlParams.get('department_id');
        if (departmentId) {
          d.department_id = departmentId;
        }

        d.status = currentTab;

        const view = urlParams.get('view');
        if (view === 'active_today') {
          d.active_today = 'true';
        }

        const highlightPersonId = urlParams.get('highlight_person_id');
        if (highlightPersonId) {
          d.highlight_person_id = highlightPersonId;
        }

        return d;
      },
      dataSrc: (json: any) => {
        return json.data;
      }
    };
  }, [ledger, currentTab, endDateField, pageUrl, filterMode, selectedYear, fromYear, toYear, dateFrom, dateTo]);

  const tableColumns = useMemo(() => {
    if (!ledger || !ledger.fields) return [];

    const baseColumns = generateTableColumns(ledger);

    if (!canBulkSelect) return baseColumns;

    const selectionColumn = {
      title: `<input type="checkbox" class="ledger-entry-select-all h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-blue-500" aria-label="تحديد كل السجلات المعروضة" />`,
      data: null,
      orderable: false,
      searchable: false,
      width: '48px',
      className: 'text-center align-middle w-12 min-w-[48px] checkbox-column no-print no-export select-col',
      render: (_data: any, _type: any, row: any) => `
        <div class="flex items-center justify-center">
          <input
            type="checkbox"
            class="ledger-entry-select h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-blue-500"
            data-entry-id="${row.id}"
            aria-label="تحديد القيد"
          />
        </div>
      `,
    };

    return [
      selectionColumn,
      ...baseColumns,
      {
        title: 'الإجراءات',
        data: null,
        orderable: false,
        searchable: false,
        width: '150px',
        className: 'text-center whitespace-nowrap min-w-[150px] no-print no-export',
        render: (_data: any, _type: any, _row: any) => `
          <div class="flex items-center justify-center gap-2">
            ${canEdit ? `
              <button class="${isArchiveTab ? 'ledger-entry-restore' : 'ledger-entry-archive'} inline-flex items-center justify-center w-10 h-10 rounded-xl ${isArchiveTab ? 'bg-amber-50 text-amber-600 hover:bg-amber-600' : 'bg-slate-50 text-slate-600 hover:bg-slate-600'} hover:text-white transition-all shadow-sm border ${isArchiveTab ? 'border-amber-100' : 'border-slate-100'}" data-entry-id="${_row.id}" title="${isArchiveTab ? 'استعادة' : 'أرشفة'}">
                ${isArchiveTab ? '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-cw"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-archive"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2 V8"/><path d="M10 12h4"/></svg>'}
              </button>
            ` : ''}
            
            ${canEdit ? `
            <button class="ledger-entry-edit inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100" data-entry-id="${_row.id}" title="تعديل">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pencil"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
            </button>` : ''}
            
            ${canDelete ? `
            <button class="ledger-entry-delete inline-flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100" data-entry-id="${_row.id}" data-person-id="${_row.person_id || ''}" title="حذف">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>` : ''}
          </div>
        `,
      },
    ];
  }, [ledger, canEdit, canDelete, canBulkSelect, endDateField, isArchiveTab]);

  const handleOpenNewEntry = useCallback(() => {
    if (ledger && ledger.id === 'sick-leave-ledger') {
      axios.get('/api/ledgers/disease-reporting-ledger/definition')
        .then(res => {
          if (res.data && res.data.ledger) {
            setAlternateLedger(res.data.ledger);
            setEditingEntry(null);
            setEditingIndex(null);
            setRegisterDialogOpen(true);
            toast.info('جاري فتح دفتر قيد الإبلاغ بالمرضى للتسجيل...');
          } else {
            toast.error('لم يتم العثور على تعريف دفتر الإبلاغ بالمرضى');
          }
        })
        .catch(err => {
          console.error(err);
          toast.error('فشل تحميل دفتر الإبلاغ بالمرضى');
        });
      return;
    }

    setEditingEntry(null);
    setEditingIndex(null);
    setAlternateLedger(null);
    setRegisterDialogOpen(true);
  }, [ledger]);

  useEffect(() => {
    if (!ledger || !canAdd || typeof window === 'undefined') return;

    const url = new URL(window.location.href);
    if (url.searchParams.get('add') !== '1') return;

    url.searchParams.delete('add');
    window.history.replaceState(window.history.state, '', url.toString());
    handleOpenNewEntry();
  }, [ledger, canAdd, handleOpenNewEntry]);

  const buildEntriesQueryParams = useCallback((options?: { includeSearch?: boolean }) => {
    const params = new URLSearchParams();
    params.append('length', '-1');

    if (Object.keys(fieldFilters).length > 0) {
      params.append('field_filters', JSON.stringify(fieldFilters));
    }

    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const personId = urlParams.get('person_id');
      if (personId) {
        params.append('person_id', personId);
      }

      const rankCategoryId = urlParams.get('rank_category_id');
      if (rankCategoryId) {
        params.append('rank_category_id', rankCategoryId);
      }

      if (urlParams.get('view') === 'active_today') {
        params.append('active_today', 'true');
      }
    }

    // Add date filter parameters
    params.append('mode', filterMode);
    if (filterMode === 'year') params.append('year', String(selectedYear));
    if (filterMode === 'year_range') {
      params.append('from_year', String(fromYear));
      params.append('to_year', String(toYear));
    }
    if (filterMode === 'range') {
      if (dateFrom) params.append('from', dateFrom);
      if (dateTo) params.append('to', dateTo);
    }

    params.append('status', currentTab);

    if (options?.includeSearch) {
      const searchTerm = (searchRef.current || searchQuery).trim();
      if (searchTerm) {
        params.append('q', searchTerm);
      }
    }

    return params;
  }, [currentTab, fieldFilters, searchQuery, filterMode, selectedYear, fromYear, toYear, dateFrom, dateTo]);

  const handleExportCsv = useCallback(() => {
    if (!ledger || !ledger.fields) return;

    // For server-side, we might want to export ALL data, not just current page. 
    // We likely need a separate API endpoint for export or pass a flag to getEntries to return all.
    // For now, let's keep it simple: warn user or fetch all for export.
    // Or just export visible if we only have access to paged data?
    // The previous implementation used `filteredEntries` which was ALL entries fetched client-side.
    // Now we don't have all entries.
    // We should probably hit the API with `length=-1` or similar.

    const params = buildEntriesQueryParams();

    // Fetch all for export
    fetch(`/api/ledgers/${ledger.id}/entries?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        const allEntries = data.data || [];
        const csvContent = generateCsvString(allEntries, ledger.fields, ledger.id);
        const filename = `${ledger.name.replace(/[()\/]/g, '_')}.csv`;
        exportCsvFile(csvContent, filename);
      })
      .catch(err => toast.error('فشل تصدير البيانات'));

  }, [ledger, buildEntriesQueryParams]);

  const handlePrint = useCallback(async () => {
    if (!ledger || !ledger.fields) return;
    setIsPrinting(true);

    try {
      const params = buildEntriesQueryParams({ includeSearch: true });
      const response = await fetch(`/api/ledgers/${ledger.id}/entries?${params.toString()}`, {
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      const allEntries = result.data || [];

      // Helper function to format cell values cleanly for printing
      const getPrintableValue = (entry: any, key: string, type: string) => {
        let val = entry[key];

        // Handle names/person relation
        if (key === 'fullName' || key === 'name') {
          return val || entry.person?.name || entry.person_name || '';
        }
        if (key === 'workUnit') {
          return val || entry.sub_department?.name || entry.person_sub_dept || '-';
        }
        if (key === 'rank') {
          return val || entry.rank?.title || entry.person_rank || '-';
        }

        // Handle virtual duration for absent personnel ledger
        if (ledger.id === 'absent-personnel-ledger' && key === 'duration') {
          if (entry.absenceDate && entry.returnDate) {
            const start = new Date(entry.absenceDate);
            const end = new Date(entry.returnDate);
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
              const diffTime = end.getTime() - start.getTime();
              const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
              return toArabicNumerals(diffDays >= 0 ? diffDays : 0);
            }
          }
          return '-';
        }

        // Handle virtual duration for leave ledgers
        const leaveLedgers = [
          'special-leave-ledger',
          'annual-leave-ledger',
          'emergency-leave-ledger',
          'sick-leave-ledger'
        ];
        if (leaveLedgers.includes(ledger.id) && key === 'duration') {
          if (entry.fromDate && entry.toDate) {
            const start = new Date(entry.fromDate);
            const end = new Date(entry.toDate);
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
              const diffTime = end.getTime() - start.getTime();
              const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
              return toArabicNumerals(diffDays >= 0 ? diffDays : 0);
            }
          }
          return '-';
        }

        // Handle virtual expiry date for secret observation ledger
        if (ledger.id === 'secret-observation-ledger' && key === 'expiryDate') {
          if (entry.desertionDate) {
            const date = new Date(entry.desertionDate);
            if (!isNaN(date.getTime())) {
              const expiryDate = new Date(date);
              expiryDate.setDate(expiryDate.getDate() + 90);
              return formatDateArabic(expiryDate.toISOString().split('T')[0]);
            }
          }
          return '-';
        }

        if (type === 'attachment') {
          if (!val) return '-';
          try {
            const parsed = typeof val === 'string' ? JSON.parse(val) : val;
            return parsed?.original_name || '-';
          } catch {
            return '-';
          }
        }

        if (type === 'date') {
          if (key === 'decisionDate' && !val && [
            'internal-delegation-ledger',
            'external-delegation-ledger',
            'foreign-ministry-secondment-ledger'
          ].includes(ledger.id)) {
            val = entry.delegationFrom || entry.secondmentStartDate;
          }
          return val ? formatDateArabic(val) : '-';
        }

        if (type === 'datetime') {
          return val ? formatDateTimeArabic(val) : '-';
        }

        if (type === 'boolean') {
          return (val === true || val === 1 || val === '1' || val === 'true') ? 'نعم' : 'لا';
        }

        if (type === 'number' || key.endsWith('Number')) {
          if (val === null || val === undefined || val === '') return '-';
          let displayVal = val;
          const parsed = parseFloat(String(val));
          if (!isNaN(parsed) && String(val).includes('.')) {
            displayVal = parsed.toString();
          }
          return toArabicNumerals(displayVal);
        }

        if (type === 'personnel-multi-select') {
          if (Array.isArray(val)) {
            return val.map((p: any) => p.name || p.fullName).join('، ');
          }
          return '-';
        }

        return val ? toArabicNumerals(val) : '-';
      };

      const printColumns = generateTableColumns(ledger, '', false).filter(col => col.data !== 'serialNumber');

      const headerRow = `
        <th style="width: 5%">م</th>
        ${printColumns.map(col => `<th>${col.title || ''}</th>`).join('')}
      `;

      const bodyRows = allEntries.map((entry: any, index: number) => {
        const rowCells = printColumns.map(col => {
          let cellValue = '-';

          if (col.data) {
            const fieldDef = ledger.fields.find((f: any) => f.key === col.data);
            const fieldType = fieldDef ? fieldDef.type : 'text';
            cellValue = getPrintableValue(entry, col.data, fieldType);
          } else {
            if (col.title === 'المدة (يوم)') {
              cellValue = getPrintableValue(entry, 'duration', 'text');
            } else if (col.title === 'تاريخ انتهاء اخر قرار') {
              cellValue = getPrintableValue(entry, 'expiryDate', 'text');
            } else if (col.title === 'السجل') {
              const count = entry.bonus_count || 1;
              const historyText = entry.bonus_history ? entry.bonus_history.split(' - ').map((y: string) => toArabicNumerals(y)).join(' | ') : '';
              cellValue = historyText ? `${toArabicNumerals(count)} مرات (${historyText})` : `${toArabicNumerals(count)} مرات`;
            }
          }

          return `<td>${cellValue}</td>`;
        }).join('');

        return `
          <tr>
            <td>${toArabicNumerals(index + 1)}</td>
            ${rowCells}
          </tr>
        `;
      }).join('');

      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      printWindow.document.write(`
        <html dir="rtl">
        <head>
          <title>${ledger.name}</title>
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            @media print {
              .no-print { display: none !important; }
            }
            body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; direction: rtl; }
            h2 { text-align: center; margin-bottom: 15px; font-size: 18px; font-weight: 900; }
            table { width: 100%; border-collapse: collapse; border: 2px solid #000; font-size: 12px; }
            th { border: 1px solid #000; background-color: #eeeeee !important; padding: 6px 4px; font-weight: bold; font-size: 12px; text-align: center; }
            td { border: 1px solid #000; padding: 6px 4px; text-align: center; }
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
          <h2>${ledger.name}</h2>
          <table dir="rtl">
            <thead>
              <tr>${headerRow}</tr>
            </thead>
            <tbody>
              ${bodyRows}
            </tbody>
          </table>
          <div style="margin-top: 25px; text-align: right; font-size: 12px; font-weight: bold;">
            <p>تحريراً في: ${formatDateArabic(new Date().toISOString().split('T')[0])}</p>
          </div>
        </body>
        </html>
      `);

      printWindow.document.close();
      printWindow.focus();
      window.setTimeout(() => {
        printWindow.print();
      }, 500);

    } catch (error) {
      console.error('Print ledger error:', error);
      toast.error('حدث خطأ أثناء تجهيز الطباعة');
    } finally {
      setIsPrinting(false);
    }
  }, [ledger, buildEntriesQueryParams]);

  const handleClearRankCategoryFilter = useCallback(() => {
    if (typeof window === 'undefined') return;

    const url = new URL(window.location.href);
    url.searchParams.delete('rank_category_id');
    url.searchParams.delete('rank_category_title');

    const nextSearch = url.searchParams.toString();
    router.visit(nextSearch ? `${url.pathname}?${nextSearch}` : url.pathname);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setRegisterDialogOpen(false);
    setEditingEntry(null);
    setEditingIndex(null);
    setAlternateLedger(null);

    // Refresh table and counters
    reloadTable();
    fetchCounts();
  }, [reloadTable, fetchCounts]);

  const handleDelete = useCallback(() => {
    if (!selectedEntryId || !ledger) return;

    axios.delete(`/api/ledgers/${ledger.id}/entries/${selectedEntryId}`)
      .then((response) => {
        if (response.data?.success) {
          setSelectedEntryIds((previous) => {
            const next = new Set(previous);
            next.delete(selectedEntryId);
            return next;
          });
          reloadTable();
          fetchCounts();
          toast.success(response.data?.message || 'تم حذف القيد بنجاح');
        } else {
          toast.error(response.data?.message || 'فشل حذف القيد');
        }
        setDeleteDialogOpen(false);
        setSelectedEntryId(null);
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || 'حدث خطأ أثناء حذف القيد');
        setDeleteDialogOpen(false);
        setSelectedEntryId(null);
      });
  }, [selectedEntryId, ledger, reloadTable, fetchCounts]);

  const handleDeletePerson = useCallback(() => {
    if (!selectedEntryId || !ledger || !currentPersonId) {
      toast.error('لم يتم تحديد الفرد المراد حذفه');
      return;
    }

    axios.delete(`/api/ledgers/${ledger.id}/entries/${selectedEntryId}?delete_person=1&person_id=${currentPersonId}`)
      .then((response) => {
        if (response.data?.success) {
          setSelectedEntryIds((previous) => {
            const next = new Set(previous);
            next.delete(selectedEntryId);
            return next;
          });
          reloadTable();
          fetchCounts();
          toast.success(response.data?.message || 'تم حذف القيد والفرد بنجاح');
        } else {
          toast.error(response.data?.message || 'فشل حذف القيد والفرد');
        }
        setDeleteDialogOpen(false);
        setSelectedEntryId(null);
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || 'حدث خطأ أثناء الحذف');
        setDeleteDialogOpen(false);
        setSelectedEntryId(null);
      });
  }, [selectedEntryId, ledger, currentPersonId, reloadTable, fetchCounts]);



  const handleArchive = useCallback((entryId: string) => {
    if (!ledger) return;

    axios.put(`/api/ledgers/${ledger.id}/entries/${entryId}`, {
      is_archived: true
    })
      .then(res => {
        if (res.data?.success) {
          setSelectedEntryIds((previous) => {
            const next = new Set(previous);
            next.delete(entryId);
            return next;
          });
          toast.success('تم أرشفة القيد بنجاح');
          reloadTable();
          fetchCounts();
        }
      })
      .catch((error) => toast.error(error.response?.data?.message || 'فشل أرشفة القيد'));
  }, [ledger, reloadTable, fetchCounts]);

  const handleUnarchive = useCallback((entryId: string) => {
    if (!ledger) return;

    axios.put(`/api/ledgers/${ledger.id}/entries/${entryId}`, {
      is_archived: false
    })
      .then(res => {
        if (res.data?.success) {
          setSelectedEntryIds((previous) => {
            const next = new Set(previous);
            next.delete(entryId);
            return next;
          });
          toast.success('تم استعادة القيد بنجاح');
          reloadTable();
          fetchCounts();
        }
      })
      .catch((error) => toast.error(error.response?.data?.message || 'فشل استعادة القيد'));
  }, [ledger, reloadTable, fetchCounts]);

  const handleSelectAllMatchingEntries = useCallback(async () => {
    if (!ledger) return;

    setSelectAllLoading(true);

    try {
      const params = buildEntriesQueryParams({ includeSearch: true });
      const response = await fetch(`/api/ledgers/${ledger.id}/entries?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to load matching ledger entries');
      }

      const data = await response.json();
      const ids = (data.data || [])
        .map((entry: any) => entry?.id)
        .filter((id: any) => id !== undefined && id !== null)
        .map((id: any) => String(id));

      setSelectedEntryIds(new Set(ids));

      if (ids.length > 0) {
        toast.success(`تم تحديد ${toArabicNumerals(ids.length)} قيد`);
      } else {
        toast.info('لا توجد قيود مطابقة للتحديد');
      }
    } catch (error) {
      toast.error('فشل تحديد كل النتائج');
    } finally {
      setSelectAllLoading(false);
    }
  }, [ledger, buildEntriesQueryParams]);

  const openBulkActionDialog = useCallback((action: BulkLedgerAction) => {
    if (selectedEntryIdsRef.current.size === 0) {
      toast.error('اختر قيداً واحداً على الأقل أولاً');
      return;
    }

    setPendingBulkAction(action);
    setBulkActionDialogOpen(true);
  }, []);

  const handleConfirmBulkAction = useCallback(async () => {
    if (!ledger || !pendingBulkAction) return;

    const entryIds = Array.from(selectedEntryIdsRef.current);
    if (entryIds.length === 0) {
      setBulkActionDialogOpen(false);
      return;
    }

    setBulkProcessing(true);

    try {
      const response = pendingBulkAction === 'delete'
        ? await axios.post(`/api/ledgers/${ledger.id}/entries/bulk-delete`, { entry_ids: entryIds })
        : await axios.post(`/api/ledgers/${ledger.id}/entries/bulk-archive`, {
          entry_ids: entryIds,
          archive: pendingBulkAction === 'archive',
        });

      if (response.data?.success) {
        toast.success(response.data?.message || 'تم تنفيذ العملية بنجاح');
        setSelectedEntryIds(new Set());
        reloadTable();
        fetchCounts();
      } else {
        toast.error(response.data?.message || 'فشل تنفيذ العملية');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تنفيذ العملية');
    } finally {
      setBulkProcessing(false);
      setBulkActionDialogOpen(false);
      setPendingBulkAction(null);
    }
  }, [ledger, pendingBulkAction, reloadTable, fetchCounts]);

  useEffect(() => {
    const handleSelectionChange = (event: Event) => {
      const target = event.target as HTMLInputElement | null;
      if (!target) return;

      if (target.classList.contains('ledger-entry-select')) {
        const entryId = target.getAttribute('data-entry-id');
        if (!entryId) return;

        setSelectedEntryIds((previous) => {
          const next = new Set(previous);
          if (target.checked) {
            next.add(entryId);
          } else {
            next.delete(entryId);
          }
          return next;
        });
        return;
      }

      if (target.classList.contains('ledger-entry-select-all')) {
        const rowCheckboxes = Array.from(document.querySelectorAll<HTMLInputElement>('.ledger-entry-select'));
        const visibleIds = rowCheckboxes
          .map((checkbox) => checkbox.getAttribute('data-entry-id'))
          .filter((id): id is string => Boolean(id));

        setSelectedEntryIds((previous) => {
          const next = new Set(previous);
          visibleIds.forEach((entryId) => {
            if (target.checked) {
              next.add(entryId);
            } else {
              next.delete(entryId);
            }
          });
          return next;
        });
      }
    };

    document.addEventListener('change', handleSelectionChange);
    return () => document.removeEventListener('change', handleSelectionChange);
  }, []);

  useEffect(() => {
    if (!ledger) return;

    const handleActionClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      const personLink = target.closest('[data-action="view-person"]');
      if (personLink) {
        event.preventDefault();
        const personId = personLink.getAttribute('data-person-id');
        if (personId) {
          router.visit(route('personnel.view', { id: personId }));
        }
        return;
      }

      const archiveButton = target.closest<HTMLButtonElement>('.ledger-entry-archive');
      if (archiveButton) {
        const entryId = archiveButton.getAttribute('data-entry-id');
        if (entryId) handleArchive(entryId);
        return;
      }

      const restoreButton = target.closest<HTMLButtonElement>('.ledger-entry-restore');
      if (restoreButton) {
        const entryId = restoreButton.getAttribute('data-entry-id');
        if (entryId) handleUnarchive(entryId);
        return;
      }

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
            .catch(() => toast.error('فشل تحميل بيانات القيد'));
        }
        return;
      }

      const deleteButton = target.closest<HTMLButtonElement>('.ledger-entry-delete');
      if (deleteButton) {
        const entryId = deleteButton.getAttribute('data-entry-id');
        const personId = deleteButton.getAttribute('data-person-id');
        if (entryId) {
          setSelectedEntryId(entryId);
          setCurrentPersonId(personId);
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
          } catch (e) {
            console.error('Error parsing participants data', e);
          }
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
          } catch (e) {
            console.error('Error decoding notes data', e);
          }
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
          } catch (e) {
            console.error('Error decoding reason data', e);
          }
        }
        return;
      }

      const viewBonusHistoryBtn = target.closest<HTMLButtonElement>('.view-bonus-history-btn');
      if (viewBonusHistoryBtn) {
        const history = viewBonusHistoryBtn.getAttribute('data-history');
        const personId = viewBonusHistoryBtn.getAttribute('data-person-id');
        const entryId = viewBonusHistoryBtn.getAttribute('data-entry-id');
        const personName = viewBonusHistoryBtn.getAttribute('data-person-name');

        if (personName) setCurrentPersonName(decodeURIComponent(personName));
        if (personId) setCurrentPersonId(personId);

        if (history) {
          try {
            setCurrentBonusHistory(decodeURIComponent(history));
            setBonusHistoryDialogOpen(true);

            if (personId) {
              setHistoryLoading(true);
              axios.get(`/api/ledgers/${ledger.id}/entries?person_id=${personId}&show_all=true`)
                .then(res => {
                  if (res.data && res.data.data) {
                    setHistoryEntries(res.data.data);
                  }
                })
                .finally(() => setHistoryLoading(false));
            } else if (entryId) {
              setHistoryLoading(true);
              axios.get(`/api/ledgers/${ledger.id}/entries/${entryId}`)
                .then(res => {
                  if (res.data) setHistoryEntries([res.data]);
                })
                .finally(() => setHistoryLoading(false));
            }
          } catch (e) {
            console.error('Error decoding bonus history data', e);
          }
        }
        return;
      }
    };

    document.addEventListener('click', handleActionClick);
    return () => document.removeEventListener('click', handleActionClick);
  }, [ledger, handleArchive, handleUnarchive]);

  if (!can('view-ledger-entries')) {
    return (
      <DashboardLayout>
        <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
          <div className="text-center space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض قيود الدفتر</h2>
            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!ledger) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="py-16 text-center">
              <p className="text-slate-500 dark:text-slate-300">الدفتر غير موجود</p>
              <Button
                className="mt-4"
                onClick={() => window.history.length > 1 ? window.history.back() : router.visit('/ledgers')}
              >
                عودة
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Head title={ledger.name} />
      <div className="space-y-6" dir="rtl">
        <PageGradientHeader
          title={personFilterName ? `${ledger.name} - ${personFilterRank ? personFilterRank + ' / ' : ''}${personFilterName}` : ledger.name}
          description={ledger.description || ''}
          pageInfo={getLedgerPageInfo(ledger.id, ledger.name)}
        >
          <div className="flex w-full items-center justify-between gap-6">
            <div className="flex-1 text-right space-y-2">
              <h1 className="text-3xl text-white font-black">
                {personFilterName ? `${ledger.name} - ${personFilterRank ? personFilterRank + ' / ' : ''}${personFilterName}` : ledger.name}
              </h1>
              <p className="text-blue-100 dark:text-blue-200">
                {ledger.description || `دفتر لتسجيل ومتابعة القيود الخاصة بـ ${ledger.name}`}
              </p>
            </div>
            <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
          </div>
        </PageGradientHeader>

        <Card className="border-0 shadow-lg bg-white dark:bg-slate-900/80 rounded-3xl overflow-hidden">
          {true && (
            <CardHeader className="space-y-4 text-right border-b border-slate-100 dark:border-slate-800 bg-gradient-to-l from-slate-50 to-white dark:from-slate-900 dark:to-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="px-3 py-1">
                    {ledger.category}
                  </Badge>
                  <Badge variant="secondary" className="px-3 py-1">
                    السجلات
                  </Badge>
                  {activeRankCategoryId && (
                    <div className="flex items-center gap-1.5">
                      <Badge variant="default" className="px-3 py-1 bg-blue-600 hover:bg-blue-700 border-0 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        فئة الدرجة: {activeRankCategoryTitle}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs text-slate-500 hover:text-blue-600"
                        onClick={handleClearRankCategoryFilter}
                      >
                        عرض الكل
                      </Button>
                    </div>
                  )}
                  {currentUrlParams.get('highlight') && (
                    <div className="flex items-center gap-1.5">
                      <Badge variant="default" className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 border-0 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        عرض سجل محدد
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs text-slate-500 hover:text-indigo-600"
                        onClick={() => {
                          const url = new URL(window.location.href);
                          url.searchParams.delete('highlight');
                          router.visit(url.pathname + '?' + url.searchParams.toString());
                        }}
                      >
                        عرض الكل
                      </Button>
                    </div>
                  )}
                  {activeTodayView && (
                    <div className="flex items-center gap-1.5">
                      <Badge variant="default" className="px-3 py-1 bg-amber-500 hover:bg-amber-600 border-0 flex items-center gap-1.5 animate-pulse">
                        <TrendingUp className="w-3.5 h-3.5" />
                        الخارجين اليوم فقط
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs text-slate-500 hover:text-blue-600"
                        onClick={() => {
                          const url = new URL(window.location.href);
                          url.searchParams.delete('view');
                          router.visit(url.pathname + '?' + url.searchParams.toString());
                        }}
                      >
                        عرض الكل
                      </Button>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {canAdd && (
                    <Button
                      className="gap-1 h-9 px-3 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                      onClick={handleOpenNewEntry}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                      <span>تسجيل</span>
                    </Button>
                  )}
                  <Button
                    className="gap-2 bg-green-600 hover:bg-green-700 text-white"
                    onClick={handleExportCsv}
                  >
                    <FileDown className="w-4 h-4" />
                    استخراج Excel
                  </Button>
                  <Button
                    className="gap-2 bg-gradient-to-r from-blue-700 to-blue-600 text-sm shadow-sm shadow-blue-500/20 transition-all duration-200 hover:from-blue-800 hover:to-blue-700 hover:shadow-md hover:shadow-blue-500/30 disabled:opacity-60 h-9 px-3 rounded text-white"
                    onClick={handlePrint}
                    disabled={isPrinting}
                  >
                    <Printer className="w-4 h-4" />
                    <span>{isPrinting ? 'جاري التجهيز...' : 'طباعة الدفتر'}</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => window.history.length > 1 ? window.history.back() : router.visit('/ledgers')}
                  >
                    عودة
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          )}

          <CardContent className="space-y-6 pt-6">
            <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-2 lg:w-[400px] bg-slate-100 dark:bg-slate-800 p-1 h-12 rounded-2xl mb-6">
                <TabsTrigger
                  value="active"
                  className="rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-blue-600 data-[state=active]:shadow-sm font-bold transition-all h-full gap-2 relative"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  السارية
                  {(countsLoading || counts.active > 0) && (
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[15px] ml-1 transition-all min-w-[24px] text-center",
                      countsLoading ? "bg-slate-200 text-slate-400 animate-pulse" : "bg-blue-100 text-blue-600"
                    )}>
                      {countsLoading ? '...' : toArabicNumerals(counts.active)}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger
                  value="archive"
                  className="rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-amber-600 data-[state=active]:shadow-sm font-bold transition-all h-full gap-2 relative"
                >
                  <Archive className="w-4 h-4" />
                  الأرشيف
                  {(countsLoading || counts.archive > 0) && (
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[15px] ml-1 transition-all min-w-[24px] text-center",
                      countsLoading ? "bg-slate-200 text-slate-400 animate-pulse" : "bg-amber-100 text-amber-600"
                    )}>
                      {countsLoading ? '...' : toArabicNumerals(counts.archive)}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Secret Reports Evaluation Counters */}
            {ledger?.id === 'secret-reports-ledger' && currentUrlParams.get('person_id') && evaluationStats && (
              <div className="flex flex-wrap items-center gap-4 mb-6 bg-slate-50 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80">
                <span className="text-base font-extrabold text-slate-700 dark:text-slate-200">إحصائيات التقديرات:</span>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
                    <span className="text-emerald-600 dark:text-emerald-400 text-sm font-bold">ممتاز:</span>
                    <span className="text-base font-black text-emerald-800 dark:text-emerald-200">
                      {toArabicNumerals(evaluationStats.excellent)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
                    <span className="text-blue-600 dark:text-blue-400 text-sm font-bold">جيد:</span>
                    <span className="text-base font-black text-blue-800 dark:text-blue-200">
                      {toArabicNumerals(evaluationStats.good)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
                    <span className="text-amber-600 dark:text-amber-400 text-sm font-bold">متوسط:</span>
                    <span className="text-base font-black text-amber-800 dark:text-amber-200">
                      {toArabicNumerals(evaluationStats.average)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30">
                    <span className="text-orange-600 dark:text-orange-400 text-sm font-bold">دون المتوسط:</span>
                    <span className="text-base font-black text-orange-800 dark:text-orange-200">
                      {toArabicNumerals(evaluationStats.belowAverage)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
                    <span className="text-red-600 dark:text-red-400 text-sm font-bold">ضعيف:</span>
                    <span className="text-base font-black text-red-800 dark:text-red-200">
                      {toArabicNumerals(evaluationStats.weak)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* شريط فلترة السنوات والمدد */}
            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 mb-6">
              <div className="flex items-center gap-3 flex-wrap">
                {/* Mode Buttons */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-900 rounded-lg p-1 gap-1">
                  <button
                    onClick={() => { setFilterMode('year'); applyFilter('year', selectedYear); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'year' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>سنة</span>
                  </button>
                  <button
                    onClick={() => { setFilterMode('year_range'); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'year_range' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                  >
                    <CalendarRange className="w-4 h-4" />
                    <span>من سنة لسنة</span>
                  </button>
                  <button
                    onClick={() => { setFilterMode('range'); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'range' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                  >
                    <CalendarRange className="w-4 h-4" />
                    <span>مدة</span>
                  </button>
                  <button
                    onClick={() => { setFilterMode('all'); applyFilter('all'); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'all' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                  >
                    <ListFilter className="w-4 h-4" />
                    <span>عرض الكل</span>
                  </button>
                </div>

                {/* Year Selector */}
                {filterMode === 'year' && (
                  <div className="flex items-center gap-2">
                    <CreatableSelect
                      value={selectedOption}
                      onChange={(opt: any) => {
                        if (opt) {
                          const y = parseInt(opt.value);
                          if (!isNaN(y)) {
                            setSelectedYear(y);
                            applyFilter('year', y);
                          }
                        }
                      }}
                      options={yearOptions}
                      placeholder="اختر السنة"
                      className="w-40 text-sm font-bold text-slate-700"
                      classNamePrefix="react-select"
                      formatCreateLabel={(inputValue) => `سنة ${inputValue}`}
                      styles={selectStyles}
                    />
                  </div>
                )}

                {/* Year Range Selector */}
                {filterMode === 'year_range' && (
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-bold text-slate-600 dark:text-slate-300">من:</label>
                    <CreatableSelect
                      value={yearOptions.find((opt: any) => opt.value === fromYear) || (fromYear ? { value: fromYear, label: toArabicNumerals(fromYear) } : null)}
                      onChange={(opt: any) => {
                        if (opt) {
                          const y = parseInt(opt.value);
                          if (!isNaN(y)) setFromYear(y);
                        }
                      }}
                      options={yearOptions}
                      placeholder="من سنة"
                      className="w-36 text-sm font-bold text-slate-700"
                      classNamePrefix="react-select"
                      formatCreateLabel={(inputValue) => `سنة ${inputValue}`}
                      styles={selectStyles}
                    />
                    <label className="text-sm font-bold text-slate-600 dark:text-slate-300">إلى:</label>
                    <CreatableSelect
                      value={yearOptions.find((opt: any) => opt.value === toYear) || (toYear ? { value: toYear, label: toArabicNumerals(toYear) } : null)}
                      onChange={(opt: any) => {
                        if (opt) {
                          const y = parseInt(opt.value);
                          if (!isNaN(y)) setToYear(y);
                        }
                      }}
                      options={yearOptions}
                      placeholder="إلى سنة"
                      className="w-36 text-sm font-bold text-slate-700"
                      classNamePrefix="react-select"
                      formatCreateLabel={(inputValue) => `سنة ${inputValue}`}
                      styles={selectStyles}
                    />
                    <button
                      onClick={() => applyFilter('year_range', undefined, undefined, undefined, fromYear, toYear)}
                      className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
                    >
                      تطبيق
                    </button>
                  </div>
                )}

                {/* Date Range */}
                {filterMode === 'range' && (
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-bold text-slate-600 dark:text-slate-300">من:</label>
                    <MyDatePicker
                      value={dateFrom}
                      onChange={(val) => setDateFrom(val)}
                      className="w-44"
                    />
                    <label className="text-sm font-bold text-slate-600 dark:text-slate-300">إلى:</label>
                    <MyDatePicker
                      value={dateTo}
                      onChange={(val) => setDateTo(val)}
                      className="w-44"
                    />
                    <button
                      onClick={() => applyFilter('range')}
                      disabled={!dateFrom || !dateTo}
                      className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      تطبيق
                    </button>
                  </div>
                )}

                {/* Loader and Filter info */}
                <div className="mr-auto flex items-center gap-2 text-sm font-bold text-slate-500">
                  {isFiltering && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                </div>
              </div>
            </div>

            {/* شريط البحث */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-6">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="ابحث في جميع حقول الدفتر..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 sm:h-11 md:h-12 text-sm sm:text-base"
                />
              </div>
              {searchQuery && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSearchQuery('');
                    const url = new URL(window.location.href);
                    url.searchParams.delete('q');
                    url.searchParams.delete('search');
                    window.history.replaceState({}, '', url.toString());
                  }}
                  className="h-10 sm:h-11 md:h-12 text-sm sm:text-base text-slate-500 hover:text-red-500"
                >
                  إلغاء الفلتر
                </Button>
              )}
            </div>

            {canBulkSelect && (
              <div
                className={cn(
                  "mb-6 flex flex-col gap-3 rounded-xl border p-3 text-right shadow-sm sm:flex-row sm:items-center sm:justify-between",
                  selectedCount > 0
                    ? "border-blue-100 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/20"
                    : "border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/40"
                )}
              >
                <div
                  className={cn(
                    "text-sm font-bold",
                    selectedCount > 0
                      ? "text-blue-800 dark:text-blue-200"
                      : "text-slate-600 dark:text-slate-300"
                  )}
                >
                  {selectedCount > 0
                    ? `تم تحديد ${toArabicNumerals(selectedCount)} قيد`
                    : 'حدد من الصفحة الحالية أو اختر كل النتائج المطابقة للفلاتر'}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={bulkProcessing || selectAllLoading}
                    className="gap-2 border-blue-100 bg-white text-blue-700 hover:bg-blue-600 hover:text-white dark:bg-slate-900"
                    onClick={handleSelectAllMatchingEntries}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {selectAllLoading ? 'جاري التحديد...' : 'تحديد كل النتائج'}
                  </Button>
                  {canEdit && selectedCount > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={bulkProcessing || selectAllLoading}
                      className={cn(
                        "gap-2 border-slate-200 bg-white hover:text-white dark:bg-slate-900",
                        isArchiveTab
                          ? "text-amber-700 hover:bg-amber-600"
                          : "text-slate-700 hover:bg-slate-700"
                      )}
                      onClick={() => openBulkActionDialog(isArchiveTab ? 'restore' : 'archive')}
                    >
                      {isArchiveTab ? <RotateCw className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                      {isArchiveTab ? 'استعادة المحدد' : 'أرشفة المحدد'}
                    </Button>
                  )}
                  {canDelete && selectedCount > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={bulkProcessing || selectAllLoading}
                      className="gap-2 border-red-100 bg-white text-red-600 hover:bg-red-600 hover:text-white dark:bg-slate-900"
                      onClick={() => openBulkActionDialog('delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                      حذف المحدد
                    </Button>
                  )}
                  {selectedCount > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={bulkProcessing || selectAllLoading}
                      className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                      onClick={() => setSelectedEntryIds(new Set())}
                    >
                      إلغاء التحديد
                    </Button>
                  )}
                </div>
              </div>
            )}

            {showAdvancedFilters && ledger?.fields && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 animate-in fade-in slide-in-from-top-2">
                <div className="flex flex-wrap gap-2">
                  {ledger.fields
                    .filter(f => {
                      const isDateField = f.type === 'date' || f.key.toLowerCase().includes('date') || f.label.includes('تاريخ');
                      if (ledger.id === 'absent-personnel-ledger' && f.key === 'absenceDate') return false;
                      return isDateField;
                    })
                    .map(field => {
                      const isActive = fieldFilters[field.key] === 'IS_EMPTY';
                      const label = (
                        (ledger.id === 'absent-personnel-ledger' && field.key === 'returnDate') ||
                        (ledger.id === 'disease-reporting-ledger' && field.key === 'returnToWorkDate')
                      )
                        ? 'الأرشيف'
                        : `${field.label} (غير مسجل)`;

                      return (
                        <Button
                          key={field.key}
                          variant={isActive ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            const newFilters = { ...fieldFilters };
                            if (isActive) {
                              delete newFilters[field.key];
                            } else {
                              newFilters[field.key] = 'IS_EMPTY';
                            }
                            setFieldFilters(newFilters);
                          }}
                          className="rounded-full gap-2 transition-all"
                        >
                          {label}
                          {isActive && <Badge className="bg-white text-blue-600 hover:bg-white px-1 h-4 min-w-[1rem] flex items-center justify-center">✓</Badge>}
                        </Button>
                      );
                    })}
                  {Object.keys(fieldFilters).length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFieldFilters({})}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      إلغاء الكل
                    </Button>
                  )}
                </div>
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  * انقر على اسم الحقل لعرض السجلات التي "لم يتم تسجيل قيمة لها" بعد (مثل: من لم يعد من الإجازة بعد).
                </p>
              </div>
            )}

            {true ? (
              <div className="w-full rounded-xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800" key={`${ledger?.id}-${currentTab}`}>
                <CustomDataTable
                  ref={tableRef}
                  columns={tableColumns}
                  ajax={ajaxOptions}
                  options={{
                    processing: true,
                    serverSide: true,
                    order: (() => {
                      if (ledger?.id === 'secret-reports-ledger') {
                        const yearIdx = tableColumns.findIndex(col => col.data === 'year');
                        if (yearIdx !== -1) return [[yearIdx, 'desc']];
                      }
                      return ledger?.id === 'incentive-bonuses-ledger' ? [[canBulkSelect ? 1 : 0, 'asc']] : [[canBulkSelect ? 1 : 0, 'desc']];
                    })(),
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
                      const searchTerm = searchRef.current;
                      const wrapper = (this as any).api?.().table?.().container?.();
                      const tbody = wrapper
                        ? (wrapper as HTMLElement).querySelector('tbody')
                        : document.querySelector('.dataTables_wrapper tbody');
                      if (!tbody || !searchTerm || searchTerm.trim().length === 0) {
                        syncSelectionControls();
                        return;
                      }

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

                      syncSelectionControls();
                    },
                  }}
                  className={`ledger-table${(ledger?.id === 'medical-decisions-ledger' || ledger?.id === 'disease-reporting-ledger') ? ' medical-ledger-compact' : ''}`}
                />
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-300">
                <TableIcon className="w-10 h-10 text-blue-500" />
                <p className="text-sm">لا توجد قيود مسجلة لهذا الدفتر بعد.</p>
                {canAdd && (
                  <Button
                    className="mt-2 gap-1 h-9 px-3 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                    onClick={handleOpenNewEntry}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>تسجيل</span>
                  </Button>
                )}
              </div>
            )}

          </CardContent>
        </Card>

        {/* Dialog for adding/editing entries */}
        <LedgerRegisterDialog
          open={registerDialogOpen}
          ledger={registerDialogOpen ? (alternateLedger || ledger) : null}
          entry={editingEntry}
          entryIndex={editingIndex}
          onClose={handleCloseDialog}
          onRefresh={reloadTable}
          initialPersonId={new URLSearchParams(window.location.search).get('person_id') || undefined}
        />

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent dir="rtl" className="bg-white dark:bg-slate-800 border-0 shadow-xl">
            <AlertDialogHeader className="text-right">
              <AlertDialogTitle className="text-xl text-slate-800 dark:text-slate-100">
                هل أنت متأكد من الحذف؟
              </AlertDialogTitle>
              <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                {bannedLedgerIds.includes(ledger?.id || '')
                  ? 'اختر نوع الحذف الذي تريده:'
                  : 'سيتم حذف القيد نهائياً من الدفتر. هذا الإجراء لا يمكن التراجع عنه.'}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-row-reverse gap-3">
              {bannedLedgerIds.includes(ledger?.id || '') ? (
                <>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30"
                  >
                    حذف من الدفتر فقط
                  </AlertDialogAction>
                  <AlertDialogAction
                    onClick={handleDeletePerson}
                    className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-lg shadow-red-500/30"
                  >
                    حذف القيد وحذف الفرد
                  </AlertDialogAction>
                </>
              ) : (
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-lg shadow-red-500/30"
                >
                  حذف
                </AlertDialogAction>
              )}
              <AlertDialogCancel className="hover:bg-slate-100 dark:hover:bg-slate-700">
                إلغاء

              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Action Confirmation Dialog */}
        <AlertDialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
          <AlertDialogContent dir="rtl" className="bg-white dark:bg-slate-800 border-0 shadow-xl">
            <AlertDialogHeader className="text-right">
              <AlertDialogTitle className="text-xl text-slate-800 dark:text-slate-100">
                {pendingBulkAction === 'delete'
                  ? 'هل أنت متأكد من حذف القيود المحددة؟'
                  : pendingBulkAction === 'restore'
                    ? 'هل تريد استعادة القيود المحددة؟'
                    : 'هل تريد أرشفة القيود المحددة؟'}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                {pendingBulkAction === 'delete'
                  ? `سيتم حذف ${toArabicNumerals(selectedCount)} قيد نهائياً من الدفتر. هذا الإجراء لا يمكن التراجع عنه.`
                  : pendingBulkAction === 'restore'
                    ? `سيتم نقل ${toArabicNumerals(selectedCount)} قيد من الأرشيف إلى السارية.`
                    : `سيتم نقل ${toArabicNumerals(selectedCount)} قيد إلى الأرشيف.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-row-reverse gap-3">
              <AlertDialogAction
                onClick={handleConfirmBulkAction}
                disabled={bulkProcessing}
                className={cn(
                  "text-white shadow-lg",
                  pendingBulkAction === 'delete'
                    ? "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 shadow-red-500/30"
                    : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/30"
                )}
              >
                {bulkProcessing ? 'جاري التنفيذ...' : 'تأكيد'}
              </AlertDialogAction>
              <AlertDialogCancel disabled={bulkProcessing} className="hover:bg-slate-100 dark:hover:bg-slate-700">
                إلغاء
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>



        {/* Participants List Dialog */}
        <Dialog open={participantsDialogOpen} onOpenChange={setParticipantsDialogOpen}>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right text-xl font-bold text-slate-800 dark:text-slate-100">
                الأفراد المشاركين ({currentParticipants.length})
              </DialogTitle>
            </DialogHeader>
            <div className="max-h-[60vh] overflow-y-auto mt-4 px-1 custom-scrollbar">
              {currentParticipants && currentParticipants.length > 0 ? (
                <ul className="space-y-2">
                  {currentParticipants.map((p: any, idx: number) => (
                    <li key={idx} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 group hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs ring-2 ring-white dark:ring-slate-900 shadow-sm">
                        {idx + 1}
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

        {/* Reason View Dialog */}
        <Dialog open={reasonDialogOpen} onOpenChange={setReasonDialogOpen}>
          <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
            <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-text">
                  <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
                </svg>
                السبب بالتفصيل
              </DialogTitle>
            </DialogHeader>
            <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
              <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">
                {currentReason || 'لا يوجد سبب مسجل.'}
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

        {/* Bonus History Dialog */}
        <Dialog open={bonusHistoryDialogOpen} onOpenChange={setBonusHistoryDialogOpen}>
          <DialogContent className="w-full max-h-[96vh] overflow-hidden flex flex-col p-0 rounded-3xl shadow-2xl border-none" style={{ maxWidth: '80vw', width: '80vw' }} dir="rtl">
            <DialogHeader className="p-8 pb-5 border-b bg-white/50 backdrop-blur-xl sticky top-0 z-20">
              <DialogTitle className="text-xl font-bold flex items-center gap-3 text-blue-800">
                <History className="w-6 h-6" />
                سجل العلاوات التشجيعية: {historyEntries[0]?.person_rank_title || '...'} / {currentPersonName}
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-4 pt-2 space-y-8 bg-slate-50/10">
              {/* Person info bar */}
              {historyEntries.length > 0 && (
                <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm mx-2 mt-4">
                  <div className="flex flex-col gap-1 justify-center border-l border-slate-100 dark:border-slate-700">
                    <span className="text-xs text-slate-400 font-bold uppercase">الجهة</span>
                    <span className="text-base font-bold text-blue-800">{historyEntries[0]?.person_sub_department_name || historyEntries[0]?.person_department_name || '-'}</span>
                  </div>
                  <div className="flex flex-col gap-1 justify-center border-l border-slate-100 dark:border-slate-700">
                    <span className="text-xs text-slate-400 font-bold uppercase">رقم الشرطة</span>
                    <span className="text-base font-bold text-amber-700">
                      {toArabicNumerals(historyEntries[0]?.person_police_number || '')}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 justify-center">
                    <span className="text-xs text-slate-400 font-bold uppercase">إجمالي الحالات</span>
                    <span className="text-base font-bold text-purple-700">{toArabicNumerals(historyEntries.length)} حالة مسجلة</span>
                  </div>
                </div>
              )}

              {historyLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
                  <p className="text-slate-500 font-bold">جاري تحميل سجل العلاوات...</p>
                </div>
              ) : historyEntries.length > 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xl p-8 mx-2 overflow-hidden">
                  <CustomDataTable
                    data={historyEntries}
                    columns={[
                      {
                        title: 'م',
                        data: null,
                        className: 'text-center font-bold w-12 bg-slate-50/50',
                        render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1),
                        orderable: false,
                      },

                      {
                        title: 'تاريخ المنح',
                        data: 'f_bonusGrantDate',
                        className: 'text-center font-bold text-blue-700',
                        render: (data: any) => formatDateArabic(data)
                      },
                      {
                        title: 'قيمة العلاوة',
                        data: 'f_bonusAmount',
                        className: 'text-center font-bold text-emerald-700',
                        render: (data: any) => data ? toArabicNumerals(data) : '-'
                      },
                      {
                        title: 'جهة العمل',
                        data: 'f_workUnit',
                        className: 'text-center font-semibold'
                      },
                      {
                        title: 'ملاحظات',
                        data: 'notes',
                        className: 'text-center w-24',
                        render: (data: any) => {
                          if (!data) return '-';
                          return `
                            <button type="button" class="view-notes-btn p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition-all" data-notes="${encodeURIComponent(data)}">
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
                            </button>
                          `;
                        }
                      },
                      {
                        title: 'الإجراءات',
                        data: 'id',
                        className: 'text-center w-32',
                        orderable: false,
                        render: (data: any) => `
                          <div class="flex items-center justify-center gap-2">
                            <button class="ledger-entry-edit p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all" data-entry-id="${data}">
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                            </button>
                            <button class="ledger-entry-delete p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all" data-entry-id="${data}">
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                            </button>
                          </div>
                        `
                      }
                    ]}
                    options={{
                      pageLength: 5,
                      lengthMenu: [5, 10, 25],
                      searching: false,
                      info: true,
                      ordering: false
                    } as any}
                  />
                </div>
              ) : (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-dashed border-slate-200 mx-2">
                  <p className="text-slate-400 font-bold">لا يوجد سجلات لهذه العلاوة لهذا الشخص</p>
                </div>
              )}
            </div>


          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

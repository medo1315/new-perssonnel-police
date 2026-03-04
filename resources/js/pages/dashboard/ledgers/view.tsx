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
import { ArrowLeft, ArrowRight, FileDown, Table as TableIcon } from 'lucide-react';
import axios from 'axios';
import type { LedgerDefinition, LedgerEntry, LedgerField } from '../../../types';
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { router, usePage, Head } from '@inertiajs/react';
import { generateTableColumns, generateCsvString, exportCsvFile } from '@/utils/ledgerFieldRenderers';
import { toArabicNumerals } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert, TrendingUp } from 'lucide-react';
import { PageGradientHeader } from '@/components/PageGradientHeader';

interface LedgerDetailProps {
  ledgerId?: string;
}

export default function LedgerDetail({ ledgerId }: LedgerDetailProps) {
  const { can } = usePermissions();
  const canAdd = can('add-ledger-entries');
  const canEdit = can('edit-ledger-entries');
  const canDelete = can('delete-ledger-entries');

  const { props } = usePage();
  const ledger = (props as any).ledger as LedgerDefinition;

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
  // const [searchQuery, setSearchQuery] = useState(''); // Search handled by DataTables internal search or we can pass it via ajax data if custom input
  // We'll keep searchQuery state but use it to trigger table reload or pass as extra param if we want custom search input outside table
  // Ideally, CustomDataTable has its own search. But here we have a custom input.
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('search') || params.get('q') || '';
    }
    return '';
  });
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
  const tableRef = useRef<any>(null); // To reload table
  const searchRef = useRef<string>('');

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

  // Ajax options for DataTables
  const ajaxOptions = useMemo(() => {
    if (!ledger) return {};

    return {
      url: `/api/ledgers/${ledger.id}/entries`,
      type: 'GET',
      data: (d: any) => {
        // Add custom filters
        if (Object.keys(fieldFilters).length > 0) {
          d.field_filters = JSON.stringify(fieldFilters);
        }

        const urlParams = new URLSearchParams(window.location.search);
        const personId = urlParams.get('person_id');
        if (personId) {
          d.person_id = personId;
        }

        if (urlParams.get('view') === 'active_today') {
          d.active_today = 'true';
        }

        // Helper to pass custom search input if needed, 
        // though DataTables sends d.search.value automatically if using its built-in search.
        // If we want to override or add to it:
        // d.search.value is set by DataTables when using api.search(). 
        // We will wire our custom input to table search in a moment.
        return d;
      }
    };
  }, [ledger, fieldFilters]);

  // Handle table reload when filters change
  useEffect(() => {
    // We need a ref to the table instance to call reload. 
    // Assuming CustomDataTable exposes an API or we trigger it via changing ajax url/data? 
    // DataTables 'ajax.data' function is evaluated on every request. 
    // We just need to trigger a draw. 
    // CustomDataTable commonly accepts a ref or exposes an api? 
    // Looking at previous usage: tableRef.current.reload() might be available if we pass a ref.
    // The previous code didn't use a ref for the table in this file, so let's check CustomDataTable.
    // It seems we should simply pass the props and let standard behavior work, 
    // but for external `searchQuery` state change to affect table, we might need a ref.

    // For now, let's assume CustomDataTable can accept a `ref` that we can call `draw()` or `ajax.reload()` on.
    // Or we use the `key` prop to force re-render, but that resets state.
    // Better: If CustomDataTable forwards a ref to the underlying generic ID or instance.

    // If we can't easily trigger reload, we might need to rely on the user interacting with the table 
    // or maybe the CustomDataTable monitors `ajax` prop and re-inits? (Unlikely efficiently).

    // Let's modify the CustomDataTable usage to use the ref pattern seen in 'activity-log/all.tsx' 
    // which uses `tableRef.current.reload()`.
  }, [fieldFilters]);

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
        className: 'text-center whitespace-nowrap min-w-[200px]',
        render: (_data: unknown, _type: unknown, _row: LedgerEntry, meta: { row: number }) => `
          <div class="flex items-center justify-center gap-2.5" data-entry-index="${meta.row}">
            ${canEdit ? `
            <button
              class="ledger-entry-edit inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-all"
              data-entry-id="${_row.id}"
              type="button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 3.487a2.25 2.25 0 0 1 3.182 3.182L7.125 19.587l-4.5.75.75-4.5Z" />
              </svg>
              تعديل
            </button>` : ''}
            ${canDelete ? `
            <button
              class="ledger-entry-delete inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition-all"
              data-entry-id="${_row.id}"
              type="button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              حذف
            </button>` : ''}
          </div>
        `,
      },
    ];
  }, [ledger, canEdit, canDelete]);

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

  const handleExportCsv = useCallback(() => {
    if (!ledger || !ledger.fields) return;

    // For server-side, we might want to export ALL data, not just current page. 
    // We likely need a separate API endpoint for export or pass a flag to getEntries to return all.
    // For now, let's keep it simple: warn user or fetch all for export.
    // Or just export visible if we only have access to paged data?
    // The previous implementation used `filteredEntries` which was ALL entries fetched client-side.
    // Now we don't have all entries.
    // We should probably hit the API with `length=-1` or similar.

    const params = new URLSearchParams();
    params.append('length', '-1'); // Request all
    if (Object.keys(fieldFilters).length > 0) {
      params.append('field_filters', JSON.stringify(fieldFilters));
    }
    const urlParams = new URLSearchParams(window.location.search);
    const personId = urlParams.get('person_id');
    if (personId) {
      params.append('person_id', personId);
    }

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

  }, [ledger, fieldFilters]);

  const handleCloseDialog = useCallback(() => {
    setRegisterDialogOpen(false);
    setEditingEntry(null);
    setEditingIndex(null);
    setAlternateLedger(null);

    // Refresh table
    reloadTable();
  }, [reloadTable]);

  const handleDelete = useCallback(() => {
    if (!selectedEntryId || !ledger) return;

    axios.delete(`/api/ledgers/${ledger.id}/entries/${selectedEntryId}`)
      .then((response) => {
        if (response.data?.success) {
          reloadTable();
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
  }, [selectedEntryId, ledger, reloadTable]);

  useEffect(() => {
    if (!ledger) return;

    const handleActionClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const editButton = target.closest<HTMLButtonElement>('.ledger-entry-edit');

      if (editButton) {
        const entryId = editButton.getAttribute('data-entry-id');
        if (entryId) {
          // Fetch the entry data from the API for editing
          axios.get(`/api/ledgers/${ledger.id}/entries/${entryId}`)
            .then(res => {
              if (res.data) {
                setEditingEntry(res.data);
                setEditingIndex(parseInt(entryId)); // Set index to entry ID to trigger edit mode

                setRegisterDialogOpen(true);
              }
            })
            .catch(err => {
              toast.error('فشل تحميل بيانات القيد');
            });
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


        <Card className="border-0 shadow-lg bg-white dark:bg-slate-900/80 rounded-3xl overflow-hidden">
          {true && (
            <CardHeader className="space-y-4 text-right border-b border-slate-100 dark:border-slate-800 bg-gradient-to-l from-slate-50 to-white dark:from-slate-900 dark:to-slate-900">
              <div className="space-y-1">
                <CardTitle className="text-2xl text-slate-800 dark:text-slate-100">
                  {ledger.name}
                </CardTitle>
                <CardDescription className="leading-relaxed">
                  {ledger.description}
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="px-3 py-1">
                    {ledger.category}
                  </Badge>
                  <Badge variant="secondary" className="px-3 py-1">
                    السجلات
                  </Badge>
                  {new URLSearchParams(window.location.search).get('view') === 'active_today' && (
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
            {/* شريط البحث */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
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
              <Button
                variant={showAdvancedFilters ? "secondary" : "outline"}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="h-10 sm:h-11 md:h-12 gap-2"
              >
                <FileDown className="w-4 h-4 rotate-180" />
                أرشيف الدفتر (فلاتر)
              </Button>
            </div>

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
                      const label = (ledger.id === 'absent-personnel-ledger' && field.key === 'returnDate')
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
              <div className="w-full rounded-xl overflow-hidden shadow-lg">
                <CustomDataTable
                  ref={tableRef}
                  columns={tableColumns}
                  ajax={ajaxOptions}
                  options={{
                    processing: true,
                    serverSide: true,
                    order: [[0, 'desc']],
                    drawCallback: function () {
                      const searchTerm = searchRef.current;
                      const wrapper = (this as any).api?.().table?.().container?.();
                      const tbody = wrapper
                        ? (wrapper as HTMLElement).querySelector('tbody')
                        : document.querySelector('.dataTables_wrapper tbody');
                      if (!tbody || !searchTerm || searchTerm.trim().length === 0) return;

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
                هل أنت متأكد من حذف هذا القيد؟
              </AlertDialogTitle>
              <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                سيتم حذف القيد نهائياً من الدفتر. هذا الإجراء لا يمكن التراجع عنه.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-row-reverse gap-3">
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-lg shadow-red-500/30"
              >
                حذف
              </AlertDialogAction>
              <AlertDialogCancel className="hover:bg-slate-100 dark:hover:bg-slate-700">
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
      </div>
    </DashboardLayout>
  );
}


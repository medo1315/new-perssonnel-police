import { useState, useCallback, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CustomDataTable } from '@/components/ui/data-table';
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';
import type { LedgerDefinition } from '../../../types';
import { router } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { BookOpen } from 'lucide-react';
import { sortFieldsByOrder } from '@/utils/ledgerFieldRenderers';
import { toArabicNumerals } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';

export default function LedgerListPage() {
  const { can } = usePermissions();
  const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
  const [selectedLedger, setSelectedLedger] = useState<LedgerDefinition | null>(null);
  const [dialogMode, setDialogMode] = useState<'create' | 'view'>('create');
  const [search, setSearch] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('q') || '';
    }
    return '';
  });
  const tableRef = useRef<any>(null);
  const searchRef = useRef<string>('');

  const handleOpenRegister = useCallback((ledger: LedgerDefinition) => {
    setDialogMode('create');
    setSelectedLedger(ledger);
    setRegisterDialogOpen(true);
  }, []);

  const handleCloseRegister = useCallback(() => {
    setRegisterDialogOpen(false);
    setSelectedLedger(null);
  }, []);

  const handleRefreshTable = useCallback(() => {
    // Refresh the DataTable via ajax.reload()
    const api = tableRef.current?.getApi?.();
    if (api) {
      api.ajax.reload(null, false); // false = keep current page
    }
  }, []);

  // Update search ref and URL whenever search changes
  useEffect(() => {
    searchRef.current = search;
    const url = new URL(window.location.href);
    if (search) {
      url.searchParams.set('q', search);
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', url.toString());
  }, [search]);

  // Reload table when search changes
  useEffect(() => {

    // Try different ways to access the DataTable API
    const api = tableRef.current?.getApi?.() ||
      tableRef.current?.dt?.() ||
      tableRef.current?.api?.();

    if (api) {
      try {
        api.ajax.reload(null, false);
      } catch (error) {
        console.error('Error reloading table:', error);
      }
    } else {
      console.log('Table API not available, ref:', tableRef.current);
    }
  }, [search]);


  const tableColumns = [
    {
      title: 'رقم الدفتر',
      className: 'text-center align-middle font-medium text-gray-700 dark:text-slate-300 px-3 w-fit ',
      orderable: false,
      searchable: false,
      render: (_data: unknown, _type: unknown, _row: LedgerDefinition, meta: any) => {
        return `<span class="font-mono font-semibold text-gray-700 dark:text-white">${toArabicNumerals(meta.row + 1)}</span>`;
      },
    },
    {
      title: 'اسم الدفتر',
      data: 'name',
      className: 'text-center align-middle font-medium text-gray-700 dark:text-slate-300 min-w-[150px] px-3',
      render: (data: string) => {
        return `<span class="font-medium text-blue-600 dark:text-blue-400 text-xl">${data}</span>`;
      },
      orderable: true,
      searchable: false,
    },
    {
      title: 'عدد التسجيلات',
      data: 'entries_count',
      className: 'align-middle text-center w-[120px] px-2',
      render: (data: number) => `<span class="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-green-500 text-white min-w-[30px]">${toArabicNumerals(data || 0)}</span>`,
      orderable: true,
      searchable: false,
    },
    {
      title: 'الإجراءات',
      className: 'text-center align-middle min-w-[180px] px-3',
      render: (_data: unknown, _type: unknown, row: LedgerDefinition) => `
        <div class="flex items-center justify-center gap-2">
          ${can('add-ledger-entries') ? `
          <button
            class="ledger-action-add inline-flex items-center gap-1.5 h-8 px-3 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-all shadow-sm hover:shadow"
            data-ledger-id="${row.id}"
            aria-label="تسجيل"
            title="تسجيل قيد جديد"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span>تسجيل</span>
          </button>` : ''}
          ${can('view-ledger-entries') ? `
          <button
            class="ledger-action-view inline-flex items-center gap-1.5 h-8 px-3 rounded-md border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-blue-300 hover:text-blue-600 dark:hover:text-blue-200 hover:border-blue-200 dark:hover:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-sm font-medium transition-all shadow-sm"
            data-ledger-id="${row.id}"
            aria-label="عرض"
            title="عرض القيود"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span>عرض</span>
          </button>` : ''}
        </div>
      `,
      orderable: false,
      searchable: false,
    },
  ];

  useEffect(() => {
    const getLedgerFromButton = (button: HTMLElement): LedgerDefinition | null => {
      const api = tableRef.current?.getApi?.();
      if (!api) return null;

      const rowElement = button.closest('tr');
      if (!rowElement) return null;

      try {
        const data = api.row(rowElement).data();
        return data as LedgerDefinition;
      } catch (error) {
        console.warn('Unable to resolve ledger row data', error);
        return null;
      }
    };

    const handleActionClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      const addButton = target.closest<HTMLButtonElement>('.ledger-action-add');
      if (addButton) {
        const ledgerId = addButton.getAttribute('data-ledger-id');
        if (ledgerId === 'cultural-parade-ledger') {
          router.visit('/cultural-parade');
          return;
        }

        const ledger = getLedgerFromButton(addButton);
        if (ledger) {
          handleOpenRegister(ledger);
        }
        return;
      }

      const viewButton = target.closest<HTMLButtonElement>('.ledger-action-view');
      if (viewButton) {
        const ledgerId = viewButton.getAttribute('data-ledger-id');
        if (ledgerId) {
          const params = new URLSearchParams(window.location.search);
          params.delete('q');
          const qs = params.toString() ? '?' + params.toString() : '';
          if (ledgerId === 'cultural-parade-ledger') {
            router.visit('/cultural-parade' + qs);
          } else {
            router.visit(`/ledgers/${ledgerId}` + qs);
          }
        }
      }
    };

    document.addEventListener('click', handleActionClick);
    return () => document.removeEventListener('click', handleActionClick);
  }, [handleOpenRegister]);

  if (!can('view-ledgers')) {
    return (
      <DashboardLayout>
        <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
          <div className="text-center space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الدفاتر</h2>
            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageGradientHeader
        title="الدفاتر"
        description="تنظيم جميع الدفاتر الورقية في واجهة موحدة للتسجيل والعرض."
        pageInfo={{
            title: "إدارة الدفاتر الشاملة",
            description: "واجهة مركزية لجميع الدفاتر الإدارية والتشغيلية في النظام.",
            sections: [
                {
                    title: "عرض الدفاتر",
                    content: "يتم إدراج جميع الدفاتر مع بيان عدد التسجيلات والقيود داخل كل دفتر."
                },
                {
                    title: "الإجراءات المتاحة",
                    content: "يمكنك من هنا الدخول لتسجيل قيد جديد في أي دفتر أو عرض السجلات الحالية الخاصة به."
                }
            ],
            tips: [
                "يمكنك استخدام شريط البحث السريع للوصول إلى الدفتر المطلوب فوراً دون الحاجة للتصفح.",
                "بعض الدفاتر لها صلاحيات محددة، إذا لم تجد دفتر معين قد تحتاج إلى طلب الصلاحية من مدير النظام."
            ]
        }}
      >
        <div className="flex w-full items-center justify-between gap-6">
          <div className="flex-1 text-right space-y-2">
            <h1 className="text-3xl text-white">الدفاتر</h1>
            <p className="text-blue-100 dark:text-blue-200">
              إدارة وتتبع الدفاتر وقيد العمليات مع إمكانية البحث، التسجيل والعرض في أي وقت.
            </p>
          </div>
          <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
        </div>
      </PageGradientHeader>
      <Card className="border-0 shadow-lg bg-white dark:bg-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
          <CardTitle className="flex items-center justify-between flex-row-reverse gap-3 text-slate-800 dark:text-slate-100">
            <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-4 py-1.5">الدفاتر</Badge>
            <span className="text-right">إجمالي الدفاتر</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-5 pt-4 sm:pt-6 pb-6">
          {/* شريط البحث */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="ابحث باسم الدفتر ..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 sm:h-11 md:h-12 text-sm sm:text-base"
              />
            </div>
          </div>

          {/* الجدول */}
          <div className="custom-datatable-wrapper bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
            <CustomDataTable
              ref={tableRef}
              ajax={{
                url: '/ledgers/all',
                type: 'GET',
                data: (d: any) => {
                  // Use ref to get current search value
                  if (searchRef.current) {
                    d.search = { value: searchRef.current };
                  }
                  return d;
                },
              } as any}
              columns={tableColumns}
              pageLength={10}
              options={{
                processing: false,
                serverSide: true,
                searching: false,
                ordering: true,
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
                    if (td.querySelector('.ledger-action-add, .ledger-action-view')) return;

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
              className="ledger-list-table"
              search={search}
            />
          </div>
        </CardContent>
      </Card>
      <LedgerRegisterDialog
        open={registerDialogOpen}
        ledger={selectedLedger}
        onClose={handleCloseRegister}
        onRefresh={handleRefreshTable}
      />
    </DashboardLayout>
  );
}

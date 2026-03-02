import { useState, useEffect, useRef, useMemo } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomDataTable } from '@/components/ui/data-table';
import { Calendar, ClipboardList, AlertCircle, Search, Download, ShieldAlert, Filter } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { type SharedData } from '@/types';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { route } from 'ziggy-js';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import FilterBuilder, { FilterConfig } from '@/components/ui/filterBuilder';
import { type SelectOption } from '@/components/ui/react-select-wrapper';

export default function Evaluation() {
  const { can } = usePermissions();
  const { evaluation_due_count, ranks = [], departments = [], subdepartments = [] } = usePage<SharedData>().props;
  const eligibleForEvaluation = evaluation_due_count || 0;
  const tableRef = useRef<any>(null);
  const [search, setSearch] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  // Filter states
  const [rankFilter, setRankFilter] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('');
  const [subDepartmentFilter, setSubDepartmentFilter] = useState<string>('');

  // Use ref to store current filter values for ajax data function
  const filtersRef = useRef<{
    rank: string;
    department: string;
    sub_department: string;
    search: string;
  }>({
    rank: '',
    department: '',
    sub_department: '',
    search: '',
  });

  // Update ref whenever filters change
  useEffect(() => {
    filtersRef.current = {
      rank: rankFilter,
      department: departmentFilter,
      sub_department: subDepartmentFilter,
      search: search,
    };
  }, [rankFilter, departmentFilter, subDepartmentFilter, search]);

  // Options for filters
  const rankOptions: SelectOption[] = useMemo(() => ranks.map(r => ({ value: String(r.id), label: r.title })), [ranks]);
  const departmentOptions: SelectOption[] = useMemo(() => departments.map(d => ({ value: String(d.id), label: d.name })), [departments]);
  const subDepartmentOptions: SelectOption[] = useMemo(() => subdepartments.map(s => ({ value: String(s.id), label: s.name })), [subdepartments]);

  const filters: FilterConfig[] = useMemo(() => [
    {
      label: 'الدرجات',
      name: 'rank',
      type: 'select',
      placeholder: 'اختر الدرجات',
      options: rankOptions,
      value: rankFilter,
      onChange: setRankFilter,
    },
    {
      label: 'الجهة',
      name: 'department',
      type: 'select',
      placeholder: 'اختر الجهة',
      options: departmentOptions,
      value: departmentFilter,
      onChange: setDepartmentFilter,
    },
    {
      label: 'الجهة الفرعية',
      name: 'sub_department',
      type: 'select',
      placeholder: 'اختر الجهة الفرعية',
      options: subDepartmentOptions,
      value: subDepartmentFilter,
      onChange: setSubDepartmentFilter,
    },
  ], [rankOptions, departmentOptions, subDepartmentOptions, rankFilter, departmentFilter, subDepartmentFilter]);

  // إعادة تحميل جدول البيانات عند تغيير البحث والفلاتر
  useEffect(() => {
    const timeOutId = setTimeout(() => {
      const api = tableRef.current?.getApi?.() ||
        tableRef.current?.dt?.() ||
        tableRef.current?.api?.();

      if (api) {
        try {
          api.ajax.reload(null, false);
        } catch (error) {
          console.error('Error reloading table:', error);
        }
      }
    }, 500); // 500ms delay for debounce

    return () => clearTimeout(timeOutId);
  }, [search, rankFilter, departmentFilter, subDepartmentFilter]);

  // ربط الأحداث للأزرار في DataTable
  useEffect(() => {
    const handleClick = async (e: Event) => {
      const target = e.target as HTMLElement;
      const button = target.closest('.action-btn');
      const nameSpan = target.closest('[data-action="view-name"]');

      // النقر على الاسم
      if (nameSpan) {
        const personId = nameSpan.getAttribute('data-person-id');
        if (personId) {
          router.visit(`/ledgers/evaluations-ledger?person_id=${personId}`);
        }
        return;
      }

      // أزرار الإجراءات
      if (!button) return;

      const row = button.closest('[data-person-id]');
      if (!row) return;

      const personId = row.getAttribute('data-person-id');
      if (!personId) return;

      if (button.classList.contains('view-person-btn')) {
        router.visit(`/ledgers/evaluations-ledger?person_id=${personId}`);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const currentYear = new Date().getFullYear() - 1;
  const lastThreeYears = Array.from({ length: 3 }, (_, i) => currentYear - i);

  const exportToPDF = () => {
    const params = new URLSearchParams();
    if (filtersRef.current.rank) params.append('rank_id', filtersRef.current.rank);
    if (filtersRef.current.department) params.append('department_id', filtersRef.current.department);
    if (filtersRef.current.sub_department) params.append('sub_department_id', filtersRef.current.sub_department);
    if (filtersRef.current.search) params.append('search', filtersRef.current.search);

    const queryString = params.toString();
    const url = queryString ? `${route('dashboard.evaluation.report')}?${queryString}` : route('dashboard.evaluation.report');
    router.visit(url);
  };

  if (!can('view-ledgers')) {
    return (
      <DashboardLayout>
        <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
          <div className="text-center space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض التقييمات</h2>
            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-5 md:space-y-6" dir="rtl">
        {/* العنوان */}
        <PageGradientHeader
          title="التقييمات المستحقة"
          description={`إجمالي الأفراد المستحقين للتقييم: ${toArabicNumerals(eligibleForEvaluation)} فرد`}
        >
          <div className="flex w-full items-center justify-between gap-6 text-right">
            <div className="flex-1 text-right space-y-3">
              <div>
                <h1 className="text-3xl text-white">التقييمات المستحقة</h1>
                <p className="text-lg text-purple-100 dark:text-purple-200 mt-2">الأفراد المستحقين للتقييم حسب سنوات الخدمة</p>
              </div>
            </div>
            <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
              <ClipboardList className="w-10 h-10 text-white" />
            </div>
          </div>
        </PageGradientHeader>

        <Card className="border-0 shadow-lg bg-white dark:bg-slate-800">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-purple-50 to-white dark:from-purple-900/20 dark:to-slate-800">
            <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
              <span className="font-mono font-semibold">المستحقون للتقييم - {toArabicNumerals(eligibleForEvaluation)} فرد</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-5 pt-4 sm:pt-6">
            {/* شريط البحث + إستخراج */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="flex gap-4 w-full">
                <div className="relative flex-1">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="ابحث باسم أو الدرجة أو الجهة....."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-11 sm:h-11 md:h-12 text-sm sm:text-base pr-10"
                  />
                </div>
                <Button
                  onClick={() => setShowFilter(!showFilter)}
                  className="bg-purple-600 hover:bg-purple-700 gap-2 h-11 sm:h-11 md:h-12 text-sm sm:text-base p-2 rounded-md"
                >
                  <Filter className="w-4 h-4" />
                </Button>
              </div>
              <Button
                className="bg-green-600 hover:bg-green-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base"
                onClick={() => {
                  const api = tableRef.current?.getApi?.();
                  if (api) {
                    api.button('.buttons-excel').trigger();
                  }
                }}
              >
                <span className="hidden sm:inline">إستخراج Excel</span>
                <span className="sm:hidden">Excel</span>
                <Download className="w-4 h-4" />
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base"
                onClick={exportToPDF}
              >
                <span className="hidden sm:inline">تصدير إلى PDF</span>
                <span className="sm:hidden">PDF</span>
                <Download className="w-4 h-4" />
              </Button>
            </div>

            {showFilter && (
              <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <FilterBuilder filters={filters} />
              </div>
            )}

            {/* الجدول */}
            <div>
              <CustomDataTable
                ref={tableRef}
                columns={[
                  {
                    title: 'م',
                    data: 'DT_RowIndex',
                    name: 'DT_RowIndex',
                    className: 'text-center font-bold w-12',
                    render: (data: any) => toArabicNumerals(data),
                    orderable: false,
                    searchable: false,
                  },
                  {
                    title: 'رقم الشرطة',
                    data: 'police_number',
                    className: 'min-w-[120px] font-semibold',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(data)}</span>`;
                    },
                    orderable: true,
                  },
                  {
                    title: 'الدرجة',
                    data: 'rank',
                    className: 'min-w-[150px]',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-blue-800 dark:text-blue-300 font-bold">${data}</span>`;
                    },
                    orderable: true,
                  },
                  {
                    title: 'الاسم',
                    data: 'name',
                    className: 'min-w-[220px]',
                    render: (_data: any, _type: any, row: any) => {
                      return `
                      <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">
                        ${row.name}
                      </span>
                    `;
                    },
                    orderable: true,
                  },
                  {
                    title: 'الجهة',
                    data: 'sub_department',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${data || '-'}</span>`;
                    },
                    orderable: true,
                    className: 'min-w-[200px]',
                  },
                  {
                    title: 'تاريخ الميلاد',
                    data: 'birth_date',
                    className: 'text-center min-w-[150px]',
                    searchable: false,
                    render: (data: any) => {
                      if (!data) return '<span class="text-slate-700 dark:text-white">-</span>';
                      return `<span class="text-slate-700 dark:text-white font-mono font-bold">${formatDateArabic(data)}</span>`;
                    },
                    orderable: true,
                  },
                  {
                    title: 'مدة الخدمة الفعلية',
                    data: 'actual_years_of_service',
                    className: 'text-center min-w-[220px]',
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(data)}</span>`;
                    },
                    orderable: true,
                  },
                  {
                    title: 'المدة حتى ٣٠-٦',
                    data: 'years_of_service_30_6',
                    className: 'text-center min-w-[220px]',
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(data)}</span>`;
                    },
                    orderable: true,
                  },
                  {
                    title: 'تاريخ التعيين',
                    data: 'hire_date',
                    className: 'text-center min-w-[150px]',
                    searchable: false,
                    render: (data: any) => {
                      if (!data) return '<span class="text-slate-700 dark:text-white">-</span>';
                      return `<span class="text-slate-700 dark:text-white font-mono font-bold">${formatDateArabic(data)}</span>`;
                    },
                    orderable: true,
                  },
                  ...lastThreeYears.map((year) => ({
                    title: `${toArabicNumerals(year)}`,
                    data: `eval_${year}`,
                    className: 'text-center min-w-[80px]',
                    searchable: false,
                    render: (data: any) => {
                      if (!data) return '<span class="text-slate-700 dark:text-white">-</span>';
                      return `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(data)}</span>`;
                    },
                    orderable: false,
                  })),
                  {
                    title: 'القرار',
                    data: 'decision',
                    className: 'min-w-[140px] text-center',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${data || '-'}</span>`;
                    },
                    orderable: false,
                  },
                  {
                    title: 'ملاحظات',
                    data: 'notes',
                    className: 'min-w-[200px]',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${data || '-'}</span>`;
                    },
                    orderable: false,
                  },
                  {
                    title: 'الإجراءات',
                    data: 'id' as any,
                    className: 'min-w-[120px] text-center',
                    render: (_data: any, _type: any, row: any) => {
                      return `
                      <div class="flex items-center justify-center gap-1" data-person-id="${row.id}">
                        <button class="action-btn view-person-btn px-2 py-1.5 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 transition-all shadow-sm hover:shadow-md" title="عرض التقييم">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                          </svg>
                        </button>
                      </div>
                    `;
                    },
                    orderable: false,
                    searchable: false,
                  },
                ]}
                ajax={{
                  url: route('dashboard.evaluation.data'),
                  type: 'GET',
                  data: (d: any) => {
                    d.rank_id = filtersRef.current.rank;
                    d.department_id = filtersRef.current.department;
                    d.sub_department_id = filtersRef.current.sub_department;
                    // Pass search manually here since searching: false is set
                    d.search = { value: filtersRef.current.search, regex: false };
                    return d;
                  },
                } as any}
                options={{
                  processing: false,
                  serverSide: true,
                  pageLength: 10,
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
                } as any}
                search={search}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}


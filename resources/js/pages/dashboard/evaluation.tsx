import { useState, useEffect, useRef, useMemo } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomDataTable } from '@/components/ui/data-table';
import { ClipboardList, Search, Download, ShieldAlert, Filter, Printer } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { type SharedData } from '@/types';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { route } from 'ziggy-js';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import FilterBuilder, { FilterConfig } from '@/components/ui/filterBuilder';
import { type SelectOption } from '@/components/ui/react-select-wrapper';
import axios from 'axios';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

export default function Evaluation({ initialSearch = '' }: { initialSearch?: string }) {
  const { can } = usePermissions();
  const { evaluation_due_count, ranks = [], departments = [], subdepartments = [] } = usePage<SharedData>().props;
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const eligibleForEvaluation = totalCount !== null ? totalCount : (evaluation_due_count || 0);
  const tableRef = useRef<any>(null);
  const [search, setSearch] = useState(initialSearch || '');
  const [showFilter, setShowFilter] = useState(false);

  // Bulk selection states
  const [selectedPersonIds, setSelectedPersonIds] = useState<string[]>([]);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [bulkDecision, setBulkDecision] = useState<string>('مد');
  const [bulkDecisionDate, setBulkDecisionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [bulkNotes, setBulkNotes] = useState<string>('');
  const [isSubmittingBulk, setIsSubmittingBulk] = useState(false);

  // Additional service-termination fields
  const [terminationDecisionNumber, setTerminationDecisionNumber] = useState<string>('');
  const [pensionFileNumber, setPensionFileNumber] = useState<string>('');
  const [pensionFileDate, setPensionFileDate] = useState<string>('');
  const [availableLeaveFileNumber, setAvailableLeaveFileNumber] = useState<string>('');
  const [availableLeaveFileDate, setAvailableLeaveFileDate] = useState<string>('');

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
    search: initialSearch || '',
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
  const subDepartmentOptions: SelectOption[] = useMemo(() => subdepartments.map(s => ({ value: String(s.id), label: s.full_name })), [subdepartments]);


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

      // Click on checkboxes
      if (target.id === 'select-all-evaluations') {
        const checked = (target as HTMLInputElement).checked;
        const checkboxes = document.querySelectorAll('.evaluation-row-checkbox') as NodeListOf<HTMLInputElement>;
        checkboxes.forEach(cb => {
          cb.checked = checked;
        });
        const checkedBoxes = document.querySelectorAll('.evaluation-row-checkbox:checked') as NodeListOf<HTMLInputElement>;
        const ids = Array.from(checkedBoxes).map(cb => cb.getAttribute('data-person-id') || '').filter(Boolean);
        setSelectedPersonIds(ids);
        return;
      }

      if (target.classList.contains('evaluation-row-checkbox')) {
        const selectAll = document.getElementById('select-all-evaluations') as HTMLInputElement;
        const checkboxes = document.querySelectorAll('.evaluation-row-checkbox') as NodeListOf<HTMLInputElement>;
        const allChecked = Array.from(checkboxes).every(cb => cb.checked);
        if (selectAll) {
          selectAll.checked = allChecked;
        }
        const checkedBoxes = document.querySelectorAll('.evaluation-row-checkbox:checked') as NodeListOf<HTMLInputElement>;
        const ids = Array.from(checkedBoxes).map(cb => cb.getAttribute('data-person-id') || '').filter(Boolean);
        setSelectedPersonIds(ids);
        return;
      }

      // النقر على الاسم
      if (nameSpan) {
        const personId = nameSpan.getAttribute('data-person-id');
        if (personId) {
          router.visit(`/dashboard/evaluation/person/${personId}`);
        }
        return;
      }

      // أزرار الإجراءات
      if (!button) return;

      const row = button.closest('[data-person-id]');
      if (!row) return;

      const personId = row.getAttribute('data-person-id');
      if (!personId) return;

      if (button.classList.contains('edit-person-btn')) {
        setSelectedPersonIds([personId]);
        setIsBulkDialogOpen(true);
      }

      if (button.classList.contains('view-ledger-btn')) {
        router.visit(`/ledgers/evaluations-ledger?person_id=${personId}`);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const currentYear = new Date().getFullYear() - 1;
  const lastThreeYears = Array.from({ length: 3 }, (_, i) => currentYear - i);

  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const params = new URLSearchParams();
      if (filtersRef.current.rank) params.append('rank_id', filtersRef.current.rank);
      if (filtersRef.current.department) params.append('department_id', filtersRef.current.department);
      if (filtersRef.current.sub_department) params.append('sub_department_id', filtersRef.current.sub_department);
      if (filtersRef.current.search) params.append('search', filtersRef.current.search);

      const queryString = params.toString();
      const url = queryString
        ? `${route('dashboard.evaluation.report')}?${queryString}&format=json`
        : `${route('dashboard.evaluation.report')}?format=json`;

      const response = await fetch(url, {
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
      });

      if (!response.ok) throw new Error('فشل جلب البيانات');
      const data = await response.json();
      const personnel: any[] = data.personnel || [];
      const fetchedYears: number[] = data.lastThreeYears || lastThreeYears;

      const tableRows = personnel.map((p, index) => `
        <tr>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:12px">${toArabicNumerals(index + 1)}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:900; font-size:13px; padding-right:8px; white-space:nowrap">${p.name}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:12px">${p.rank || '-'}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:12px">${toArabicNumerals(p.police_number || '-')}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:12px">${p.sub_department || '-'}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:11px">${p.hire_date ? formatDateArabic(p.hire_date) : '-'}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:11px">${toArabicNumerals(p.actual_years_of_service || '-')}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:11px">${toArabicNumerals(p.years_of_service_30_6 || '-')}</td>
          ${fetchedYears.map(year => {
            const val = p['eval_' + year] || '';
            if (!val || val === '-') {
              return `<td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:12px">-</td>`;
            }
            const parts = val.split('|');
            let score = '-';
            if (parts[0]) {
              const num = parseFloat(parts[0]);
              const formatted = isNaN(num) ? parts[0] : (num % 1 === 0 ? num.toString() : num.toFixed(2));
              score = toArabicNumerals(formatted);
            }
            const evaluation = parts[1] || '';
            return `
              <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:12px">
                <div style="display:flex; flex-direction:column; align-items:center; gap:2px;">
                  <span style="font-weight:900; font-size:12px;">${score}</span>
                  ${evaluation ? `<span style="font-size:10px; font-weight:bold; color:#555;">${evaluation}</span>` : ''}
                </div>
              </td>
            `;
          }).join('')}
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-weight:bold; font-size:12px">${p.decision || '-'}</td>
          <td style="border:1px solid #000; padding:6px 4px; text-align:center; font-size:11px">${p.notes || '-'}</td>
        </tr>
      `).join('');

      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      printWindow.document.write(`
        <html dir="rtl">
        <head>
          <title>قائمة الأفراد المستحقين للتقييم</title>
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            @media print {
              .no-print { display: none !important; }
            }
            body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; direction: rtl; }
            h2 { text-align: center; margin-bottom: 15px; font-size: 18px; font-weight: 900; }
            table { width: 100%; border-collapse: collapse; border: 2px solid #000; font-size: 12px; }
            th { border: 1px solid #000; background: #f0f0f0; padding: 7px 4px; font-weight: bold; font-size: 12px; text-align: center; }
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
          <h2>قائمة الأفراد المستحقين للتقييم السنوي لعام ${toArabicNumerals(new Date().getFullYear())}</h2>
          <table dir="rtl">
            <thead>
              <tr>
                <th style="width:30px">م</th>
                <th>الاسم</th>
                <th style="width:80px">الدرجة</th>
                <th style="width:80px">رقم الشرطة</th>
                <th>الجهة</th>
                <th style="width:90px">تاريخ التعيين</th>
                <th style="width:110px">المدة الفعلية</th>
                <th style="width:110px">المدة حتى ٣٠-٦</th>
                ${fetchedYears.map(year => `<th style="width:55px">تقييم ${toArabicNumerals(year)}</th>`).join('')}
                <th style="width:80px">القرار</th>
                <th>ملاحظات</th>
              </tr>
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
      setTimeout(() => { printWindow.print(); }, 500);
    } catch (error) {
      console.error('Print error:', error);
      alert('حدث خطأ أثناء تجهيز الطباعة');
    } finally {
      setIsPrinting(false);
    }
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPersonIds.length === 0) return;

    if (!bulkDecision.trim()) {
      toast.error('الرجاء تحديد القرار');
      return;
    }

    if (!bulkDecisionDate.trim()) {
      toast.error('الرجاء تحديد تاريخ القرار');
      return;
    }

    setIsSubmittingBulk(true);
    try {
      const response = await axios.post('/api/ledgers/evaluations-ledger/entries', {
        personIds: selectedPersonIds,
        decision: bulkDecision,
        decisionDate: bulkDecisionDate,
        notes: bulkNotes,
        terminationDecisionNumber,
        terminationDecisionDate: bulkDecisionDate,
        pensionFileNumber,
        pensionFileDate,
        availableLeaveFileNumber,
        availableLeaveFileDate,
      });

      if (response.data?.success) {
        toast.success(response.data?.message || 'تم حفظ القرار بنجاح');
        setIsBulkDialogOpen(false);
        // Clear selection
        setSelectedPersonIds([]);
        const selectAll = document.getElementById('select-all-evaluations') as HTMLInputElement;
        if (selectAll) selectAll.checked = false;

        // Reload table to update list (since evaluated/terminated individuals may disappear)
        const api = tableRef.current?.getApi?.() ||
          tableRef.current?.dt?.() ||
          tableRef.current?.api?.();
        if (api) {
          api.ajax.reload(null, false);
        }

        // Reset form values
        setBulkDecision('مد');
        setBulkDecisionDate(new Date().toISOString().split('T')[0]);
        setBulkNotes('');
        setTerminationDecisionNumber('');
        setPensionFileNumber('');
        setPensionFileDate('');
        setAvailableLeaveFileNumber('');
        setAvailableLeaveFileDate('');
      } else {
        toast.error(response.data?.message || 'فشل حفظ القرار');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'حدث خطأ أثناء حفظ القرار';
      toast.error(msg);
      console.error(error);
    } finally {
      setIsSubmittingBulk(false);
    }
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
          pageInfo={{
            title: 'التقييمات السنوية المستحقة',
            description: 'هذه الصفحة تعرض قائمة الأفراد الذين استحق تقييمهم السنوي بناءً على سنوات خدمتهم. يمكنك من هنا تسجيل قرارات التقييم (مد الخدمة أو إنهاؤها) بشكل فردي أو جماعي.',
            sections: [
              {
                title: 'معايير الاستحقاق',
                icon: '📋',
                items: [
                  'يظهر الفرد في هذه القائمة عند اقتراب موعد تقييمه السنوي.',
                  'تُحسب المدة من تاريخ التعيين وتُحدَّث تلقائيًا.',
                  'تعرض الأعمدة تقييمات آخر ٣ سنوات للمقارنة.',
                ]
              },
              {
                title: 'تسجيل القرارات',
                icon: '✍️',
                items: [
                  'انقر على زر التسجيل (📋) في عمود الإجراءات لتسجيل قرار فرد واحد.',
                  'حدد عدة أفراد من خلال مربعات الاختيار ثم اضغط "تقييم جماعي".',
                  'القرارات المتاحة: مد الخدمة أو إنهاء الخدمة.',
                  'عند إنهاء الخدمة يمكن إدخال رقم قرار الإنهاء وبيانات ملف المعاش.',
                ]
              },
              {
                title: 'عرض الدفتر والتقارير',
                icon: '📖',
                items: [
                  'زر "عرض الدفتر" يأخذك لدفتر التقييمات الكامل مع جميع السجلات التاريخية.',
                  'زر "طباعة الكشف" يطبع قائمة المستحقين بالفلاتر المطبقة.',
                  'زر Excel لتصدير البيانات.',
                ]
              },
            ],
            tips: [
              'يمكن تصفية القائمة حسب الدرجة أو الجهة لسهولة التعامل مع مجموعات معينة.',
              'انقر على اسم الفرد لمشاهدة تفاصيل تقييماته الكاملة.',
            ]
          }}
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
            {/* شريط البحث + إستخراج + الإجراءات الجماعية */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="flex gap-4 w-full">
                <div className="relative flex-1">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="ابحث باسم أو الدرجة أو الجهة....."
                    value={search || ''}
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

              {selectedPersonIds.length > 0 && (
                <Button
                  className="bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-800 hover:to-purple-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base shadow-sm shadow-purple-500/20 hover:shadow-md hover:shadow-purple-500/30 transition-all duration-200 animate-in fade-in zoom-in-95 duration-150"
                  onClick={() => setIsBulkDialogOpen(true)}
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>تقييم جماعي ({toArabicNumerals(selectedPersonIds.length)})</span>
                </Button>
              )}

              <Button
                className="bg-indigo-600 hover:bg-indigo-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base font-bold"
                onClick={() => router.visit('/ledgers/evaluations-ledger')}
              >
                <ClipboardList className="w-4 h-4" />
                <span>عرض الدفتر</span>
              </Button>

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
                className="bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base shadow-sm shadow-blue-500/20 hover:shadow-md hover:shadow-blue-500/30 transition-all duration-200 disabled:opacity-60"
                onClick={handlePrint}
                disabled={isPrinting}
              >
                <Printer className="w-4 h-4" />
                <span className="hidden sm:inline">{isPrinting ? 'جاري التجهيز...' : 'طباعة الكشف'}</span>
                <span className="sm:hidden">طباعة</span>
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
                    title: '<input type="checkbox" id="select-all-evaluations" class="h-4 w-4 cursor-pointer rounded border-slate-300 text-purple-600 accent-purple-600 focus:ring-purple-500" />',
                    data: null,
                    className: 'text-center align-middle w-12 min-w-[48px] checkbox-column no-print no-export select-col',
                    orderable: false,
                    searchable: false,
                    width: '48px',
                    render: (_data: any, _type: any, row: any) => `
                      <input type="checkbox" data-person-id="${row.id}" class="evaluation-row-checkbox h-4 w-4 cursor-pointer rounded border-slate-300 text-purple-600 accent-purple-600 focus:ring-purple-500" />
                    `,
                  },
                  {
                    title: 'م',
                    data: 'DT_RowIndex',
                    name: 'DT_RowIndex',
                    className: 'text-center font-bold w-12 min-w-[48px]',
                    render: (data: any) => toArabicNumerals(data),
                    orderable: false,
                    searchable: false,
                    width: '48px',
                  },
                  {
                    title: 'رقم الشرطة',
                    data: 'police_number',
                    className: 'text-center min-w-[120px] font-semibold',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(data)}</span>`;
                    },
                    orderable: true,
                  },
                  {
                    title: 'الدرجة',
                    data: 'rank',
                    className: 'text-center min-w-[150px]',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-blue-800 dark:text-blue-300 font-bold">${data}</span>`;
                    },
                    orderable: true,
                  },
                  {
                    title: 'الاسم',
                    data: 'name',
                    className: 'text-center min-w-[220px]',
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
                    render: (data: any, _type: any, row: any) => {
                      if (row.parent_sub_department) {
                        return `
                          <div class="flex flex-col items-center gap-0.5">
                            <span class="text-slate-500 dark:text-slate-400 text-xs font-bold">${row.parent_sub_department}</span>
                            <span class="text-slate-700 dark:text-white font-bold text-sm">${data || '-'}</span>
                          </div>`;
                      }
                      return `<span class="text-slate-700 dark:text-white font-bold">${data || '-'}</span>`;
                    },
                    orderable: true,
                    className: 'text-center min-w-[200px]',
                  },
                  {
                    title: 'تاريخ الميلاد',
                    data: 'birth_date',
                    className: 'text-center min-w-[150px]',
                    searchable: false,
                    render: (data: any) => {
                      if (!data) return '<span class="text-slate-700 dark:text-white">-</span>';
                      return `<span class="text-slate-700 dark:text-white font-bold text-[15px]">${formatDateArabic(data)}</span>`;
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
                      return `<span class="text-slate-700 dark:text-white font-bold text-[15px]">${formatDateArabic(data)}</span>`;
                    },
                    orderable: true,
                  },
                  ...lastThreeYears.map((year) => ({
                    title: `${toArabicNumerals(year)}`,
                    data: `eval_${year}`,
                    className: 'text-center min-w-[100px]',
                    searchable: false,
                    render: (data: any) => {
                      if (!data || data === '-') return '<span class="text-slate-700 dark:text-white">-</span>';
                      const parts = data.split('|');
                      let score = '-';
                      if (parts[0]) {
                        const num = parseFloat(parts[0]);
                        const formatted = isNaN(num) ? parts[0] : Math.round(num).toString();
                        score = toArabicNumerals(formatted);
                      }
                      const evaluation = parts[1] || '';
                      return `
                        <div class="flex flex-col items-center justify-center gap-0.5">
                          <span class="text-slate-900 dark:text-white font-bold text-[14px]">${score}</span>
                          ${evaluation ? `<span class="text-slate-500 dark:text-slate-400 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/50">${evaluation}</span>` : ''}
                        </div>
                      `;
                    },
                    orderable: true,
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
                    className: 'text-center min-w-[200px]',
                    searchable: false,
                    render: (data: any) => {
                      return `<span class="text-slate-700 dark:text-white font-bold">${data || '-'}</span>`;
                    },
                    orderable: false,
                  },
                  {
                    title: 'الإجراءات',
                    data: 'id' as any,
                    className: 'min-w-[120px] text-center no-print no-export',
                    render: (_data: any, _type: any, row: any) => {
                      return `
                      <div class="flex items-center justify-center" data-person-id="${row.id}">
                        <button class="action-btn edit-person-btn px-2.5 py-1.5 rounded-lg hover:bg-purple-50 text-purple-600 hover:text-purple-700 border border-purple-200 hover:border-purple-300 transition-all shadow-sm hover:shadow-md" title="تسجيل إجراء">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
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
                  pageLength: 25,
                  scrollX: true,
                  searching: true,
                  ordering: true,
                  order: [[2, 'asc']], // Default sort on Column 2 (Police Number)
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
                onDraw={() => {
                  const selectAll = document.getElementById('select-all-evaluations') as HTMLInputElement;
                  if (selectAll) {
                    selectAll.checked = false;
                  }
                  const checkboxes = document.querySelectorAll('.evaluation-row-checkbox') as NodeListOf<HTMLInputElement>;
                  checkboxes.forEach(cb => {
                    cb.checked = false;
                  });
                  setSelectedPersonIds([]);

                  // Update totalCount state dynamically from the DataTable API
                  const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
                  if (api) {
                    setTotalCount(api.page.info().recordsTotal);
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialog لقرار جماعي */}
      <Dialog open={isBulkDialogOpen} onOpenChange={(open) => {
        setIsBulkDialogOpen(open);
        if (!open) {
          const checkedBoxes = document.querySelectorAll('.evaluation-row-checkbox:checked') as NodeListOf<HTMLInputElement>;
          const ids = Array.from(checkedBoxes).map(cb => cb.getAttribute('data-person-id') || '').filter(Boolean);
          setSelectedPersonIds(ids);
        }
      }}>
        <DialogContent className={`${bulkDecision === 'إنهاء' ? 'w-[500px]' : 'w-[400px]'} max-w-[95vw] border-0 shadow-2xl bg-white dark:bg-slate-800 rounded-3xl max-h-[90vh] overflow-y-auto`} dir="rtl">
          <DialogHeader className="text-right pb-4 border-b border-slate-100 dark:border-slate-700">
            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <ClipboardList className="w-5 h-5 text-purple-600" />
              <span>تسجيل إجراء جماعي</span>
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 mt-2 text-sm leading-relaxed">
              سيتم تطبيق هذا القرار على عدد <span className="font-bold text-purple-600 dark:text-purple-400">{toArabicNumerals(selectedPersonIds.length)}</span> من الأفراد المحددين في الكشف.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBulkSubmit} className="space-y-5 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bulk-decision" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  القرار <span className="text-red-500">*</span>
                </Label>
                <select
                  id="bulk-decision"
                  value={bulkDecision}
                  onChange={(e) => setBulkDecision(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-right"
                >
                  <option value="مد">مد الخدمة</option>
                  <option value="إنهاء">إنهاء الخدمة</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bulk-decision-date" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  تاريخ القرار <span className="text-red-500">*</span>
                </Label>
                <MyDatePicker
                  value={bulkDecisionDate}
                  onChange={(date) => setBulkDecisionDate(date || '')}
                />
              </div>
            </div>

            {bulkDecision === 'إنهاء' && (
              <div className="space-y-4 border-t border-slate-100 dark:border-slate-700 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="termination-decision-number" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    رقم قرار إنهاء الخدمة للتقييم
                  </Label>
                  <Input
                    id="termination-decision-number"
                    value={terminationDecisionNumber || ''}
                    onChange={(e) => setTerminationDecisionNumber(e.target.value)}
                    className="h-11 rounded-xl text-right border-slate-200 dark:border-slate-700 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="مثال: 123 / 2026"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pension-file-number" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      رقم إرسال ملف المعاش
                    </Label>
                    <Input
                      id="pension-file-number"
                      value={pensionFileNumber || ''}
                      onChange={(e) => setPensionFileNumber(e.target.value)}
                      className="h-11 rounded-xl text-right border-slate-200 dark:border-slate-700 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pension-file-date" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      تاريخ إرسال ملف المعاش
                    </Label>
                    <MyDatePicker
                      value={pensionFileDate}
                      onChange={(date) => setPensionFileDate(date || '')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="available-leave-file-number" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      رقم إرسال متوفر الإجازات
                    </Label>
                    <Input
                      id="available-leave-file-number"
                      value={availableLeaveFileNumber || ''}
                      onChange={(e) => setAvailableLeaveFileNumber(e.target.value)}
                      className="h-11 rounded-xl text-right border-slate-200 dark:border-slate-700 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="available-leave-file-date" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      تاريخ إرسال متوفر الإجازات
                    </Label>
                    <MyDatePicker
                      value={availableLeaveFileDate}
                      onChange={(date) => setAvailableLeaveFileDate(date || '')}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="bulk-notes" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                ملاحظات
              </Label>
              <Textarea
                id="bulk-notes"
                placeholder="أدخل أي ملاحظات إضافية هنا..."
                value={bulkNotes || ''}
                onChange={(e) => setBulkNotes(e.target.value)}
                className="h-24 rounded-xl text-right border-slate-200 dark:border-slate-700 focus:ring-purple-500 focus:border-purple-500 resize-none"
              />
            </div>

            <DialogFooter className="mt-8 flex gap-3 justify-end border-t border-slate-100 dark:border-slate-700 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsBulkDialogOpen(false)}
                disabled={isSubmittingBulk}
                className="h-11 px-6 rounded-xl border-slate-200 hover:bg-slate-50"
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingBulk}
                className="bg-purple-600 hover:bg-purple-700 text-white h-11 px-6 rounded-xl font-bold transition-all duration-200 shadow-md shadow-purple-500/10 hover:shadow-lg hover:shadow-purple-500/20"
              >
                {isSubmittingBulk ? 'جاري الحفظ...' : 'حفظ القرار'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

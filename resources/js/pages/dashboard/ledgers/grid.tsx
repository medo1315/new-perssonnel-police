import { useState, useMemo, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { LedgerDefinition } from '../../../types';
import { router, usePage } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { BookOpen, Eye, FolderOpen, Search, ClipboardList, Calendar, CalendarRange, ListFilter, Loader2 } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import CreatableSelect from 'react-select/creatable';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

interface Props {
  ledgers: LedgerDefinition[];
  filters?: any;
  available_years?: number[];
}

export default function LedgerGroupedListPage() {
  const { ledgers = [], filters = {}, available_years = [] } = usePage<any>().props as Props;
  const [search, setSearch] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('q') || '';
    }
    return '';
  });

  const [filterMode, setFilterMode] = useState<'year' | 'range' | 'all' | 'year_range'>(filters.mode || 'year');
  const [selectedYear, setSelectedYear] = useState<number>(filters.year || new Date().getFullYear());
  const [fromYear, setFromYear] = useState<number>(filters.from_year || new Date().getFullYear());
  const [toYear, setToYear] = useState<number>(filters.to_year || new Date().getFullYear());
  const [dateFrom, setDateFrom] = useState<string>(filters.from || '');
  const [dateTo, setDateTo] = useState<string>(filters.to || '');
  const [isFiltering, setIsFiltering] = useState(false);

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

  // Sync search with URL
  useEffect(() => {
    const url = new URL(window.location.href);
    if (search) {
      url.searchParams.set('q', search);
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', url.toString());
  }, [search]);

  // Reload ledgers on mount to ensure counts are fresh
  useEffect(() => {
    router.reload({ only: ['ledgers'] });
  }, []);

  // Group ledgers by category and apply search
  const { groups, filteredCount } = useMemo(() => {
    const filtered = ledgers.filter(ledger =>
      ledger.name.toLowerCase().includes(search.toLowerCase()) ||
      (ledger.category || 'عام').toLowerCase().includes(search.toLowerCase())
    );

    const groups: Record<string, typeof ledgers> = {};
    let count = 0;

    filtered.forEach(ledger => {
      const cat = ledger.category || 'عام';

      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(ledger);
      count++;
    });

    return {
      groups: Object.keys(groups).sort().reduce((acc, key) => {
        acc[key] = groups[key].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        return acc;
      }, {} as Record<string, typeof ledgers>),
      filteredCount: count
    };
  }, [ledgers, search]);

  const categories = Object.keys(groups);

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 text-right" dir="rtl">
        <PageGradientHeader
          title="أرشيف الدفاتر"
          description="تصفح الدفاتر الرسمية مقسمة حسب النوع والجهة لتسهيل الوصول والتسجيل."
          className="p-8 mb-4 sm:mb-8"
          pageInfo={{
            title: "أرشيف وتصنيفات الدفاتر",
            description: "توفر هذه الصفحة تجميعاً منظماً لكافة دفاتر النظام ضمن تصنيفات رئيسية (مثال: دفاتر أفراد، دفاتر عامة).",
            sections: [
              {
                title: "التصنيفات",
                content: "كل بطاقة تمثل تصنيفاً يندرج تحته مجموعة من الدفاتر المترابطة لتنظيم العمل الإداري."
              },
              {
                title: "الفلترة المتقدمة",
                content: "يمكنك تحديد نطاق زمني (سنة أو فترة) ليتم احتساب إحصائيات القيود المعروضة على البطاقات بناءً على تلك الفترة فقط."
              }
            ],
            tips: [
              "الضغط على تصنيف معين سيأخذك لصفحة تفصيلية تحتوي على جميع الدفاتر التابعة له.",
              "استخدم (عرض الكل) إذا كنت ترغب في رؤية إجمالي القيود التاريخية دون تقييد بسنة معينة."
            ]
          }}
        >
          <div className="flex w-full items-center justify-between gap-6 text-right">
            <div className="text-right flex-1 space-y-2">
              <h1 className="text-3xl text-white font-bold">قيود الدفاتر الإحصائية</h1>
              <p className="text-lg text-blue-100 dark:text-blue-200">
                إرشيف إلكتروني متكامل يضم {toArabicNumerals(filteredCount)} دفتر رسمي.
              </p>
            </div>
            <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-inner">
              <ClipboardList className="w-10 h-10 text-white" />
            </div>
          </div>
        </PageGradientHeader>

        {/* شريط فلترة السنوات والمدد */}
        <div className="bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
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

        {/* Search Bar */}
        <div className="relative group mx-auto">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors w-5 h-5 pointer-events-none" />
          <Input
            placeholder="ابحث في قيود الدفاتر..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 pr-12 text-base rounded-xl border-slate-200 focus:ring-4 focus:ring-blue-100 shadow-sm transition-all bg-white"
          />
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {categories.length > 0 ? (
            categories.map(category => {
              const categoryLedgers = groups[category];
              const categoryEntries = categoryLedgers.reduce((sum: number, l: any) => sum + (l.entries_count || 0), 0);

              return (
                <Card
                  key={category}
                  className="group border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm hover:shadow-xl hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300 rounded-2xl overflow-hidden cursor-pointer"
                  onClick={() => router.visit(`/ledgers/category/${encodeURIComponent(category)}` + window.location.search)}
                >
                  <CardContent className="p-6 space-y-4">
                    {/* Icon */}
                    <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 mx-auto">
                      <BookOpen className="w-8 h-8" />
                    </div>

                    {/* Category Name */}
                    <div className="w-full flex justify-center">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-center-im">
                        {category}
                      </h3>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <span className="text-blue-600 dark:text-blue-400 font-bold">{toArabicNumerals(categoryLedgers.length)}</span>
                        <span>دفتر</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-1">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{toArabicNumerals(categoryEntries)}</span>
                        <span>قيد</span>
                      </div>
                    </div>

                    {/* View Details Button */}
                    <div className="pt-2">
                      <Button
                        variant="outline"
                        className="w-full gap-2 bg-slate-50 dark:bg-slate-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 hover:border-blue-300 transition-all"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.visit(`/ledgers/category/${encodeURIComponent(category)}` + window.location.search);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                        <span>عرض</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center text-center py-20 bg-white dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <BookOpen className="w-16 h-16 text-slate-200 dark:text-slate-700 mx-auto mb-4" />
              <p className="text-xl text-slate-500 dark:text-slate-400 font-medium">لم يتم العثور على دفاتر مطابقة</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

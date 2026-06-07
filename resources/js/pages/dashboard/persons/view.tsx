import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { User, Users, Briefcase, IdCard, ArrowLeft, Printer, Edit, ChevronDown, BookOpen, FileText, Eye, FolderOpen, Paperclip, Search, FileDown, ShieldAlert, TrendingUp, Calendar, CalendarRange, ListFilter, Loader2 } from 'lucide-react';
import CreatableSelect from 'react-select/creatable';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { route } from 'ziggy-js';
import { AttachmentsDialog } from '../records/AttachmentsDialog';
import { LedgerRegisterDialog } from '../ledgers/components/LedgerRegisterDialog';
import { CustomDataGrid } from '@/components/ui/data-grid';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';

interface Person {
  id: number;
  name: string;
  police_number: string;
  excel_m?: string;
  rank_id: number;
  department_id: number;
  sub_department_id?: number;
  governorate_id?: number;
  birth_date?: string;
  hire_date?: string;
  last_promotion_date?: string;
  last_decision_number?: string;
  national_id?: string;
  mother_name?: string;
  birth_place?: string;
  gender?: 'male' | 'female';
  religion?: 'muslim' | 'christian';
  marital_status?: 'single' | 'married' | 'married_with_dependents';
  children_count?: number;
  phone1?: string;
  phone2?: string;
  blood_type?: string;
  detailed_address?: string;
  assigned_work?: string;
  batch_number?: string;
  insurance_number?: string;
  image?: string;
  id_card_image?: string;
  license_image?: string;
  license_start_date?: string;
  license_expiry_date?: string;
  rank?: { id: number; title: string };
  department?: { id: number; name: string };
  subDepartment?: { id: number; name: string };
  sub_department?: { id: number; name: string };
  governorate?: { id: number; governate_name: string };
  teams?: any[];
}

interface LedgerEntry {
  id: number;
  ledger_name: string;
  ledger_id: number;
  serial_number: string;
  values: Record<string, string>;
  created_at: string;
}

interface PageProps {
  person: Person;
  currentStatus: { label: string; color: string, until: string, target_url?: string };
  is_weapons_banned: boolean;
  ranks: { id: number; title: string }[];
  governates: { id: number; governate_name: string }[];
  departments: { id: number; name: string; subDepartments?: { id: number; name: string }[] }[];
  [key: string]: unknown;
}

import { RECORD_TYPES } from '@/types/records.types';

function formatDetailedAge(birthDate: string): string {
  if (!birthDate) return '-';
  const birth = new Date(birthDate);
  const today = new Date();

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return `${toArabicNumerals(years)} سنة ${toArabicNumerals(months)} شهر ${toArabicNumerals(days)} يوم`;
}

function formatDetailedService(hireDate: string): string {
  if (!hireDate) return '-';
  const hire = new Date(hireDate);
  const today = new Date();

  let years = today.getFullYear() - hire.getFullYear();
  let months = today.getMonth() - hire.getMonth();
  let days = today.getDate() - hire.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return `${toArabicNumerals(years)} سنة ${toArabicNumerals(months)} شهر ${toArabicNumerals(days)} يوم`;
}

function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('ar-EG-u-nu-arab', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

function getRecordTypeStyles(color: string): { bg: string; border: string; text: string; hover: string } {
  const colorMap: Record<string, { bg: string; border: string; text: string; hover: string }> = {
    blue: {
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      border: 'border-blue-200 dark:border-blue-800',
      text: 'text-blue-800 dark:text-blue-300',
      hover: 'hover:bg-blue-100 dark:hover:bg-blue-900/40 hover:border-blue-300 dark:hover:border-blue-700'
    },
    red: {
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-200 dark:border-red-800',
      text: 'text-red-800 dark:text-red-300',
      hover: 'hover:bg-red-100 dark:hover:bg-red-900/40 hover:border-red-300 dark:hover:border-red-700'
    },
    green: {
      bg: 'bg-green-50 dark:bg-green-900/20',
      border: 'border-green-200 dark:border-green-800',
      text: 'text-green-800 dark:text-green-300',
      hover: 'hover:bg-green-100 dark:hover:bg-green-900/40 hover:border-green-300 dark:hover:border-green-700'
    },
    purple: {
      bg: 'bg-purple-50 dark:bg-purple-900/20',
      border: 'border-purple-200 dark:border-purple-800',
      text: 'text-purple-800 dark:text-purple-300',
      hover: 'hover:bg-purple-100 dark:hover:bg-purple-900/40 hover:border-purple-300 dark:hover:border-purple-700'
    },
    orange: {
      bg: 'bg-orange-50 dark:bg-orange-900/20',
      border: 'border-orange-200 dark:border-orange-800',
      text: 'text-orange-800 dark:text-orange-300',
      hover: 'hover:bg-orange-100 dark:hover:bg-orange-900/40 hover:border-orange-300 dark:hover:border-orange-700'
    },
    teal: {
      bg: 'bg-teal-50 dark:bg-teal-900/20',
      border: 'border-teal-200 dark:border-teal-800',
      text: 'text-teal-800 dark:text-teal-300',
      hover: 'hover:bg-teal-100 dark:hover:bg-teal-900/40 hover:border-teal-300 dark:hover:border-teal-700'
    },
    pink: {
      bg: 'bg-pink-50 dark:bg-pink-900/20',
      border: 'border-pink-200 dark:border-pink-800',
      text: 'text-pink-800 dark:text-pink-300',
      hover: 'hover:bg-pink-100 dark:hover:bg-pink-900/40 hover:border-pink-300 dark:hover:border-pink-700'
    },
    gray: {
      bg: 'bg-gray-50 dark:bg-gray-800',
      border: 'border-gray-200 dark:border-gray-700',
      text: 'text-gray-800 dark:text-gray-300',
      hover: 'hover:bg-gray-100 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
    },
    yellow: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-200 dark:border-yellow-800',
      text: 'text-yellow-800 dark:text-yellow-300',
      hover: 'hover:bg-yellow-100 dark:hover:bg-yellow-900/40 hover:border-yellow-300 dark:hover:border-yellow-700'
    },
    indigo: {
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
      border: 'border-indigo-200 dark:border-indigo-800',
      text: 'text-indigo-800 dark:text-indigo-300',
      hover: 'hover:bg-indigo-100 dark:hover:bg-indigo-900/40 hover:border-indigo-300 dark:hover:border-indigo-700'
    },
    amber: {
      bg: 'bg-amber-50 dark:bg-amber-900/20',
      border: 'border-amber-200 dark:border-amber-800',
      text: 'text-amber-800 dark:text-amber-300',
      hover: 'hover:bg-amber-100 dark:hover:bg-amber-900/40 hover:border-amber-300 dark:hover:border-amber-700'
    },
    cyan: {
      bg: 'bg-cyan-50 dark:bg-cyan-900/20',
      border: 'border-cyan-200 dark:border-cyan-800',
      text: 'text-cyan-800 dark:text-cyan-300',
      hover: 'hover:bg-cyan-100 dark:hover:bg-cyan-900/40 hover:border-cyan-300 dark:hover:border-cyan-700'
    }
  };
  return colorMap[color] || colorMap.gray;
}

import { usePermissions } from '@/hooks/usePermissions';

export default function PersonnelView() {
  const { can } = usePermissions();
  const { person, currentStatus, is_weapons_banned, filters = {}, available_years = [] } = usePage<any>().props;

  const [filterMode, setFilterMode] = useState<'year' | 'range' | 'all' | 'year_range'>(filters.mode || 'year');
  const [selectedYear, setSelectedYear] = useState<number>(filters.year || new Date().getFullYear());
  const [fromYear, setFromYear] = useState<number>(filters.from_year || new Date().getFullYear());
  const [toYear, setToYear] = useState<number>(filters.to_year || new Date().getFullYear());
  const [dateFrom, setDateFrom] = useState<string>(filters.from || '');
  const [dateTo, setDateTo] = useState<string>(filters.to || '');
  const [isFiltering, setIsFiltering] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [printCustomDialogOpen, setPrintCustomDialogOpen] = useState(false);
  const [printOptions, setPrintOptions] = useState<Record<string, boolean>>({
    name: true,
    rank: true,
    police_number: true,
    excel_m: true,
    birth_date: true,
    age: true,
    department: true,
    sub_department: true,
    assigned_work: true,
    hire_date: true,
    service: true,
    last_promotion_date: true,
    last_decision_number: true,
    batch_number: true,
    insurance_number: true,
    seniority_graduation_year: true,
    seniority_order: true,
    job_notes: true,
    national_id: true,
    mother_name: true,
    birth_place: true,
    governorate: true,
    gender: true,
    religion: true,
    marital_status: true,
    children_count: true,
    blood_type: true,
    license_expiry_date: true,
    phone1: true,
    phone2: true,
    detailed_address: true,
    image: true,
    weapons_ban: true,
  });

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

  // Sync state to URL and reload grid
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', filterMode);
      if (filterMode === 'year') {
        url.searchParams.set('year', String(selectedYear));
        url.searchParams.delete('from');
        url.searchParams.delete('to');
        url.searchParams.delete('from_year');
        url.searchParams.delete('to_year');
      } else if (filterMode === 'range') {
        if (dateFrom) url.searchParams.set('from', dateFrom);
        if (dateTo) url.searchParams.set('to', dateTo);
        url.searchParams.delete('year');
        url.searchParams.delete('from_year');
        url.searchParams.delete('to_year');
      } else if (filterMode === 'year_range') {
        url.searchParams.set('from_year', String(fromYear));
        url.searchParams.set('to_year', String(toYear));
        url.searchParams.delete('year');
        url.searchParams.delete('from');
        url.searchParams.delete('to');
      } else {
        url.searchParams.delete('year');
        url.searchParams.delete('from');
        url.searchParams.delete('to');
        url.searchParams.delete('from_year');
        url.searchParams.delete('to_year');
      }
      window.history.replaceState({}, '', url.toString());
    }

    if (ledgerGridRef.current) {
      ledgerGridRef.current.reload();
    }
  }, [filterMode, selectedYear, fromYear, toYear, dateFrom, dateTo]);

  // Get initial tabs from URL to preserve state on back navigation
  const [mainTab, setMainTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('tab') || 'profile';
    }
    return 'profile';
  });

  const [profileTab, setProfileTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('subtab') || 'basic';
    }
    return 'basic';
  });

  // Sync tab state with URL without full page reload
  const handleMainTabChange = (val: string) => {
    setMainTab(val);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', val);
    window.history.replaceState({}, '', url.toString());
  };

  const handleProfileTabChange = (val: string) => {
    setProfileTab(val);
    const url = new URL(window.location.href);
    url.searchParams.set('subtab', val);
    window.history.replaceState({}, '', url.toString());
  };

  // Sync tabs from URL on back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setMainTab(params.get('tab') || 'profile');
      setProfileTab(params.get('subtab') || 'basic');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [totalEntriesCount, setTotalEntriesCount] = useState(0);
  const [loadingLedgers, setLoadingLedgers] = useState(false);
  const [recordCounts, setRecordCounts] = useState<Record<string, number>>({});
  const [loadingCounts, setLoadingCounts] = useState(false);
  const [ledgerSearchQuery, setLedgerSearchQuery] = useState('');
  const ledgerSearchRef = useRef<string>('');
  const ledgerGridRef = useRef<any>(null);
  const [showOnlyWithRecords, setShowOnlyWithRecords] = useState(false);
  const showOnlyWithRecordsRef = useRef<boolean>(false);

  // Attachments dialog state
  const [attachmentsDialogOpen, setAttachmentsDialogOpen] = useState(false);
  const [selectedRecordType, setSelectedRecordType] = useState('');
  const [selectedRecordName, setSelectedRecordName] = useState('');

  const genderLabels: Record<string, string> = {
    male: 'ذكر',
    female: 'أنثى',
  };

  const religionLabels: Record<string, string> = {
    muslim: 'مسلم',
    christian: 'مسيحي',
  };

  const maritalStatusLabels: Record<string, string> = {
    single: 'أعزب',
    married: 'متزوج',
    married_with_dependents: 'متزوج ويعول',
  };

  // Update search ref whenever search changes
  useEffect(() => {
    ledgerSearchRef.current = ledgerSearchQuery;
  }, [ledgerSearchQuery]);

  // Update filter ref whenever filter changes
  useEffect(() => {
    showOnlyWithRecordsRef.current = showOnlyWithRecords;
    // Refresh the grid when filter changes
    if (ledgerGridRef.current) {
      ledgerGridRef.current.reload();
    }
  }, [showOnlyWithRecords]);

  // Fetch record counts when ledgers tab is selected
  useEffect(() => {
    if (mainTab === 'ledgers' && person?.id) {
      // Fetch record counts
      if (Object.keys(recordCounts).length === 0) {
        setLoadingCounts(true);
        fetch(route('personnel.record-counts', person.id))
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setRecordCounts(data.data);
            }
          })
          .catch(() => {
            // fail silently
          })
          .finally(() => setLoadingCounts(false));
      }
    }
  }, [mainTab, person?.id]);

  // Render ledger card
  const renderLedgerCard = useCallback((entry: any, index: number) => {
    return (
      <Card className="group transition-all duration-300 border-slate-200 hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-700 bg-white dark:bg-slate-800">
        <CardContent className="p-6">
          {/* Icon */}
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/50 group-hover:from-blue-100 group-hover:to-blue-200 dark:group-hover:from-blue-800/50 dark:group-hover:to-blue-700/50 transition-colors">
            <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-center-im text-slate-800 dark:text-slate-100 mb-4 line-clamp-2 min-h-[3rem]">
            {entry.ledger_name}
          </h3>

          {/* Category Badge & Entry Count */}
          <div className="flex items-center justify-center gap-2 mb-4 flex-wrap text-center">
            {entry.category && (
              <Badge variant="outline" className="bg-slate-50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 px-3 py-1 text-xs text-center">
                {entry.category}
              </Badge>
            )}
            <Badge variant="secondary" className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-mono text-sm text-center">
              {toArabicNumerals(entry.entries_count)} {entry.entries_count === 1 ? 'قيد' : 'قيود'}
            </Badge>
          </div>

          {/* Description */}
          {entry.description && (
            <p className="text-xs text-center text-slate-600 dark:text-slate-400 mb-4 line-clamp-2 min-h-[2.5rem]">
              {entry.description}
            </p>
          )}

          {/* Actions */}
          <Button
            onClick={() => router.visit(route('ledgers.view', entry.ledger_id) + `?person_id=${person.id}`)}
            className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white gap-2 h-9"
            size="sm"
          >
            <Eye className="w-4 h-4" />
            <span>عرض التفاصيل</span>
          </Button>
        </CardContent>
      </Card>
    );
  }, [person]);

  const handleOpenRecordAttachments = (recordType: string, recordName: string) => {
    setSelectedRecordType(recordType);
    setSelectedRecordName(recordName);
    setAttachmentsDialogOpen(true);
  };

  // Refresh counts when dialog closes
  const handleDialogClose = () => {
    setAttachmentsDialogOpen(false);
    // Refresh counts
    if (person?.id) {
      fetch(route('personnel.record-counts', person.id))
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setRecordCounts(data.data);
          }
        })
        .catch(() => { /* silent fail */ });
    }
  };

  if (!can('view-personnel-details')) {
    return (
      <DashboardLayout>
        <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
          <div className="text-center space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض التفاصيل الكاملة للفرد</h2>
            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!person) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">لم يتم العثور على البيانات</p>
          <Button
            onClick={() => window.history.length > 1 ? window.history.back() : router.visit(route('persons.index'))}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 shadow-sm border border-slate-300 gap-2 px-6"
          >
            <ArrowLeft className="w-4 h-4" />
            عودة
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const totalAttachments = Object.values(recordCounts).reduce((sum, count) => sum + count, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <PageGradientHeader
          title={`الملف الشخصي - ${person.name}`}
          description="عرض بيانات الفرد"
        >
          <div className="flex w-full items-center justify-between gap-6 text-right">
            <div className="text-right flex-1">
              <h1 className="text-3xl text-white">الملف الشخصي - {person.name}</h1>
              <p className="text-lg text-blue-100 dark:text-blue-200 mt-2">عرض بيانات الفرد</p>
            </div>
            <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
              {person.image ? (
                <img
                  src={`/storage/${person.image}`}
                  alt={person.name}
                  className="w-full h-full object-cover rounded-3xl cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => setImagePreviewUrl(`/storage/${person.image}`)}
                />
              ) : (
                <User className="w-10 h-10 text-white" />
              )}
            </div>
          </div>
        </PageGradientHeader>

        {/* Action Buttons */}
        <div className="flex gap-3 flex-row-reverse">
          <Button
            onClick={() => window.history.length > 1 ? window.history.back() : router.visit(route('persons.index'))}
            variant="outline"
            className="gap-2"
          >
            عودة للقائمة
            <ArrowLeft className="w-4 h-4" />
          </Button>
          {can('edit-personnel') && (
            <Button
              onClick={() => router.visit(route('personnel.edit', person.id))}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 gap-2"
            >
              <Edit className="w-4 h-4" />
              تعديل البيانات
            </Button>
          )}
          <Button
            onClick={() => setPrintCustomDialogOpen(true)}
            variant="outline"
            className="gap-2"
          >
            <Printer className="w-4 h-4" />
            طباعة الاستمارة
          </Button>
          {can('view-ledgers') && (
            <Button
              onClick={() => window.open(route('personnel.ledgers-report', person.id), '_blank')}
              className="bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 gap-2"
            >
              <Printer className="w-4 h-4" />
              طباعة بيان الحالة الوظيفية
            </Button>
          )}
          {can('view-person-records') && (
            <Button
              onClick={() => window.open(route('personnel.records-report', person.id), '_blank')}
              className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 gap-2"
            >
              <Printer className="w-4 h-4" />
              طباعة السجلات
            </Button>
          )}
        </div>

        {/* Main Tabs: Profile | Ledgers & Records */}
        <Card className="border-0 shadow-xl bg-white dark:bg-slate-800">
          <CardContent className="p-6">
            <Tabs value={mainTab} onValueChange={handleMainTabChange} dir="rtl" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-slate-700 dark:to-slate-600 p-2 h-auto gap-2 rounded-xl">
                <TabsTrigger
                  value="profile"
                  className="gap-2 py-4 text-lg font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-lg rounded-lg transition-all"
                >
                  <User className="w-5 h-5" />
                  بيانات الفرد
                </TabsTrigger>
                {(can('view-ledgers') || can('view-person-records')) && (
                  <TabsTrigger
                    value="ledgers"
                    className="gap-2 py-4 text-lg font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-lg rounded-lg transition-all"
                  >
                    <BookOpen className="w-5 h-5" />
                    الدفاتر والسجلات
                    {(totalEntriesCount > 0 || totalAttachments > 0) && (
                      <div className="flex items-center gap-1">
                        {totalEntriesCount > 0 && (
                          <Badge className="bg-blue-500 text-white text-xs px-2">{toArabicNumerals(totalEntriesCount)} قيد</Badge>
                        )}
                        {totalAttachments > 0 && (
                          <Badge className="bg-green-500 text-white text-xs px-2">{toArabicNumerals(totalAttachments)} مرفق</Badge>
                        )}
                      </div>
                    )}
                  </TabsTrigger>
                )}
              </TabsList>

              {/* Profile Tab Content */}
              <TabsContent value="profile" className="mt-6">
                <Tabs value={profileTab} onValueChange={handleProfileTabChange} dir="rtl" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-slate-100 dark:bg-slate-800 dark:border dark:border-slate-600 p-1 h-auto gap-1">
                    <TabsTrigger
                      value="basic"
                      className="gap-2 py-3 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:border-2 data-[state=active]:border-blue-500"
                    >
                      <User className="w-4 h-4" />
                      المعلومات الأساسية
                    </TabsTrigger>
                    <TabsTrigger
                      value="job"
                      className="gap-2 py-3 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:border-2 data-[state=active]:border-blue-500"
                    >
                      <Briefcase className="w-4 h-4" />
                      البيانات الوظيفية
                    </TabsTrigger>
                    <TabsTrigger
                      value="personal"
                      className="gap-2 py-3 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:border-2 data-[state=active]:border-blue-500"
                    >
                      <IdCard className="w-4 h-4" />
                      البيانات الشخصية
                    </TabsTrigger>
                  </TabsList>

                  {/* Tab 1: Basic Info */}
                  <TabsContent value="basic" className="mt-6 space-y-6">
                    <div className="space-y-6">
                      {/* Photo */}
                      <div className="flex items-center gap-6 flex-row-reverse">
                        {person.image && (
                          <img
                            src={`/storage/${person.image}`}
                            alt="Personal"
                            className="w-32 h-32 rounded-2xl object-cover border-4 border-blue-100 dark:border-blue-800 shadow-lg cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => setImagePreviewUrl(`/storage/${person.image}`)}
                          />
                        )}
                        <div className="flex-1">
                          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{person.name}</h2>
                          <div className="flex gap-2 mt-2">
                            <Badge className="bg-blue-100 text-blue-800">{person.rank?.title || '-'}</Badge>
                            <Badge variant="outline">{toArabicNumerals(person.police_number)}</Badge>
                            {currentStatus && (
                              <Badge
                                className={`border-0 text-white ${(() => {
                                  const colors: Record<string, string> = {
                                    red: 'bg-red-600 hover:bg-red-700',
                                    amber: 'bg-amber-600 hover:bg-amber-700',
                                    orange: 'bg-orange-600 hover:bg-orange-700',
                                    blue: 'bg-blue-600 hover:bg-blue-700',
                                    emerald: 'bg-emerald-600 hover:bg-emerald-700',
                                    teal: 'bg-teal-600 hover:bg-teal-700',
                                    cyan: 'bg-cyan-600 hover:bg-cyan-700',
                                    indigo: 'bg-indigo-600 hover:bg-indigo-700',
                                    violet: 'bg-violet-600 hover:bg-violet-700',
                                    fuchsia: 'bg-fuchsia-600 hover:bg-fuchsia-700',
                                    purple: 'bg-purple-600 hover:bg-purple-700',
                                    rose: 'bg-rose-600 hover:bg-rose-700',
                                    slate: 'bg-slate-600 hover:bg-slate-700',
                                  };
                                  return colors[currentStatus.color] || 'bg-slate-500 hover:bg-slate-600';
                                })()} ${currentStatus.target_url ? 'cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-slate-400 transition-all' : ''}`}
                                onClick={() => {
                                  if (currentStatus.target_url) {
                                    const urlObj = new URL(currentStatus.target_url, window.location.origin);
                                    urlObj.searchParams.set('person_id', person.id.toString());
                                    router.visit(urlObj.pathname + urlObj.search);
                                  }
                                }}
                              >
                                {currentStatus.label}
                                {currentStatus.until && (
                                  <span className="mr-1 text-[0.85em] font-medium">
                                    (حتى {formatDateArabic(currentStatus.until)})
                                  </span>
                                )}
                                {currentStatus.label !== 'في العمل' && (
                                  <span className="mr-2 w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                                )}
                              </Badge>
                            )}
                            {is_weapons_banned && (
                              <Badge className="bg-red-600 hover:bg-red-700 text-white border-0 gap-1.5 animate-pulse">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                ممنوع من حمل السلاح
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-base text-slate-700 dark:text-slate-200">الاسم</Label>
                          <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                            {person.name}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-base text-slate-700 dark:text-slate-200">الدرجة</Label>
                          <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                            {person.rank?.title || '-'}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-base text-slate-700 dark:text-slate-200">رقم الشرطة</Label>
                          <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border font-mono">
                            {toArabicNumerals(person.police_number)}
                          </div>
                        </div>


                        <div className="space-y-2">
                          <Label className="text-base text-slate-700 dark:text-slate-200">تاريخ الميلاد</Label>
                          <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                            {formatDate(person.birth_date)}
                          </div>
                          {person.birth_date && (
                            <Badge variant="secondary" className="bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 border border-blue-200 px-4 py-2 text-sm font-medium">
                              <span className="flex items-center gap-2">
                                <User className="w-4 h-4" />
                                العمر: {formatDetailedAge(person.birth_date)}
                              </span>
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-base text-slate-700 dark:text-slate-200">تاريخ التعيين</Label>
                          <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                            {formatDate(person.hire_date)}
                          </div>
                          {person.hire_date && (
                            <Badge variant="secondary" className="bg-gradient-to-r from-green-50 to-green-100 text-green-800 border border-green-200 px-4 py-2 text-sm font-medium">
                              <span className="flex items-center gap-2">
                                <Briefcase className="w-4 h-4" />
                                سنة الخدمة: {formatDetailedService(person.hire_date)}
                              </span>
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-base text-slate-700 dark:text-slate-200">تاريخ آخر ترقية</Label>
                          <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                            {formatDate(person.last_promotion_date) || 'لم يتم التسجيل'}
                          </div>
                          {person.last_promotion_date && (
                            <Badge variant="secondary" className="bg-gradient-to-r from-purple-50 to-purple-100 text-purple-800 border border-purple-200 px-4 py-2 text-sm font-medium">
                              <span className="flex items-center gap-2">
                                <TrendingUp className="w-4 h-4" />
                                منذ الترقية: {formatDetailedService(person.last_promotion_date)}
                              </span>
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-base text-slate-700 dark:text-slate-200">رقم آخر قرار</Label>
                          <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                            {person.last_decision_number || '-'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Tab 2: Job Info */}
                  <TabsContent value="job" className="mt-6 space-y-6">
                    <Collapsible defaultOpen>
                      <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors">
                        <h3 className="text-lg text-slate-800 dark:text-slate-200">معلومات العمل</h3>
                        <ChevronDown className="w-5 h-5" />
                      </CollapsibleTrigger>
                      <CollapsibleContent className="mt-4 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الجهة الأساسية</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {toArabicNumerals(person.department?.name || '-')}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الجهة الفرعية</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {toArabicNumerals(person.subDepartment?.name || person.sub_department?.name || '-')}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">العمل المسند</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.assigned_work || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">رقم الدفعة</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.batch_number || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الرقم التأميني</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.insurance_number || '-'}
                            </div>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </TabsContent>

                  {/* Tab 3: Personal Info */}
                  <TabsContent value="personal" className="mt-6 space-y-6">
                    <Collapsible defaultOpen>
                      <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors">
                        <h3 className="text-lg text-slate-800 dark:text-slate-200">البيانات الشخصية</h3>
                        <ChevronDown className="w-5 h-5" />
                      </CollapsibleTrigger>
                      <CollapsibleContent className="mt-4 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الرقم القومي</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border font-mono">
                              {person.national_id || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">اسم الأم</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.mother_name || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">محل الميلاد</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.birth_place || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">المحافظة</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.governorate?.governate_name || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">النوع</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.gender ? genderLabels[person.gender] : '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الديانة</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.religion ? religionLabels[person.religion] : '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الحالة الاجتماعية</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.marital_status ? maritalStatusLabels[person.marital_status] : '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">عدد الأبناء</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.children_count ?? '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الهاتف 1</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border font-mono">
                              {person.phone1 || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">الهاتف 2</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border font-mono">
                              {person.phone2 || '-'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">فصيلة الدم</Label>
                            <div className="h-12 flex items-center px-4 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.blood_type || '-'}
                            </div>
                          </div>

                          <div className="space-y-2 md:col-span-2">
                            <Label className="text-base text-slate-700 dark:text-slate-200">العنوان التفصيلي</Label>
                            <div className="min-h-[48px] flex items-center px-4 py-3 bg-slate-50 dark:bg-slate-700 rounded-lg border">
                              {person.detailed_address || '-'}
                            </div>
                          </div>

                        </div>

                        {/* License Data Card */}
                        {(person.license_image || person.license_start_date || person.license_expiry_date) && (
                          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700 dark:bg-slate-800/50">
                            <h3 className="mb-6 flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-slate-200">
                              <IdCard className="h-5 w-5 text-blue-500" />
                              بيانات الرخصة
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                              <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {person.license_start_date && (
                                  <div className="space-y-2">
                                    <Label className="text-base text-slate-700 dark:text-slate-200">تاريخ بداية الرخصة</Label>
                                    <div className="h-12 w-full flex items-center px-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                                      {formatDate(person.license_start_date)}
                                    </div>
                                  </div>
                                )}

                                {person.license_expiry_date && (
                                  <div className="space-y-2">
                                    <Label className="text-base text-slate-700 dark:text-slate-200">تاريخ انتهاء الرخصة</Label>
                                    <div className="h-12 w-full flex items-center px-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                                      {formatDate(person.license_expiry_date)}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {person.license_image && (
                                <div className="md:col-span-4 w-full border-t border-slate-200 pt-6 md:border-r md:border-t-0 md:pr-8 md:pt-0 dark:border-slate-700">
                                  <div className="space-y-4">
                                    <Label className="text-base font-semibold text-slate-700 dark:text-slate-200 block text-center mb-4">
                                      صورة الرخصة
                                    </Label>
                                    <img
                                      src={`/storage/${person.license_image}`}
                                      alt="License"
                                      className="w-full rounded-xl border shadow-md cursor-pointer hover:opacity-90 transition-opacity"
                                      onClick={() => setImagePreviewUrl(`/storage/${person.license_image}`)}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </CollapsibleContent>
                    </Collapsible>
                  </TabsContent>
                </Tabs>
              </TabsContent>

              {/* Ledgers & Records Tab Content */}
              <TabsContent value="ledgers" className="mt-6 space-y-6">
                {/* Ledger Entries Section */}
                {can('view-ledgers') && (
                  <Card className="border border-slate-200 dark:border-slate-600 shadow-md">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-700 dark:to-slate-600 border-b">
                      <CardTitle className="flex items-center gap-3 text-blue-800 dark:text-white">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-800 flex items-center justify-center">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <span className="block">قيود الدفاتر</span>
                          <span className="text-sm font-normal text-blue-600 dark:text-blue-300">
                            {toArabicNumerals(totalEntriesCount)} قيد مسجل
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mr-auto">
                          <label htmlFor="show-with-records" className="text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                            عرض الدفاتر التي بها قيود فقط
                          </label>
                          <Switch
                            id="show-with-records"
                            checked={showOnlyWithRecords}
                            onCheckedChange={setShowOnlyWithRecords}
                          />
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                      {/* شريط فلترة السنوات والمدد */}
                      <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          {/* Mode Buttons */}
                          <div className="flex items-center bg-slate-100 dark:bg-slate-900 rounded-lg p-1 gap-1">
                            <button
                              onClick={() => { setFilterMode('year'); }}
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
                              onClick={() => { setFilterMode('all'); }}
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
                                    if (!isNaN(y)) setSelectedYear(y);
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
                            </div>
                          )}
                        </div>
                      </div>
                      {/* Search Input */}
                      <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <Input
                            type="text"
                            placeholder="ابحث في قيود الدفاتر..."
                            value={ledgerSearchQuery}
                            onChange={(e) => setLedgerSearchQuery(e.target.value)}
                            className="pr-10 h-10"
                          />
                        </div>
                        {ledgerSearchQuery && (
                          <Button
                            variant="ghost"
                            onClick={() => setLedgerSearchQuery('')}
                            className="h-10"
                          >
                            مسح البحث
                          </Button>
                        )}
                      </div>

                      {/* DataGrid */}
                      <CustomDataGrid
                        ref={ledgerGridRef}
                        ajax={{
                          url: route('personnel.ledger-entries', person.id),
                          type: 'GET',
                          data: (d: any) => {
                            if (ledgerSearchRef.current) {
                              d.search = { value: ledgerSearchRef.current };
                            }
                            if (showOnlyWithRecordsRef.current) {
                              d.only_with_records = true;
                            }
                            // Pass date filters to API call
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
                            return d;
                          },
                        }}
                        renderCard={renderLedgerCard}
                        pageLength={8}
                        search={ledgerSearchQuery}
                        onXhr={(e: any, settings: any, json: any) => {
                          // Use the total entries count from backend (consistent across all pages)
                          setTotalEntriesCount(json.totalEntriesCount || 0);
                        }}
                        emptyMessage="لا توجد دفاتر متاحة"
                        loadingMessage="جاري تحميل الدفاتر..."
                      />
                    </CardContent>
                  </Card>
                )}

                {/* Personnel Records Section - Using RECORD_TYPES with counts */}
                {can('view-person-records') && (
                  <Card className="border border-slate-200 dark:border-slate-600 shadow-md">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-slate-700 dark:to-slate-600 border-b">
                      <CardTitle className="flex items-center gap-3 text-purple-800 dark:text-white">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-800 flex items-center justify-center">
                          <FolderOpen className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="block">سجلات الفرد</span>
                          <span className="text-sm font-normal text-purple-600 dark:text-purple-300">
                            {totalAttachments} مرفق في {Object.keys(recordCounts).length} سجل
                          </span>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      {loadingCounts ? (
                        <div className="text-center py-8">
                          <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto"></div>
                          <p className="mt-2 text-slate-500">جاري التحميل...</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                          {RECORD_TYPES.map((recordType) => {
                            const count = recordCounts[recordType.id] || 0;
                            const styles = getRecordTypeStyles(recordType.color);
                            return (
                              <button
                                key={recordType.id}
                                onClick={() => handleOpenRecordAttachments(recordType.id, recordType.name)}
                                className={`relative flex flex-col p-4 rounded-xl border-2 transition-all cursor-pointer group ${styles.bg} ${styles.border} ${styles.hover} shadow-sm hover:shadow-md`}
                              >
                                {/* Count Badge */}
                                <div className={`absolute -top-2 -left-2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-lg ${count > 0
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-300 text-gray-600'
                                  }`}>
                                  {count}
                                </div>

                                {/* Icon */}
                                <div className="text-3xl mb-3">{recordType.icon}</div>

                                {/* Name */}
                                <h4 className={`font-semibold text-sm mb-2 ${styles.text}`}>
                                  {recordType.name}
                                </h4>

                                {/* Footer */}
                                <div className={`flex items-center gap-1 text-xs mt-auto pt-2 border-t ${styles.border} opacity-75`}>
                                  <Paperclip className="w-3 h-3" />
                                  <span>{count} مرفق</span>
                                  <Eye className="w-3 h-3 mr-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Attachments Dialog */}
      <AttachmentsDialog
        open={attachmentsDialogOpen}
        onClose={handleDialogClose}
        personnelId={String(person.id)}
        recordName={selectedRecordName}
        recordType={selectedRecordType}
      />

      {/* Image Preview Dialog */}
      <Dialog open={!!imagePreviewUrl} onOpenChange={(open) => !open && setImagePreviewUrl(null)}>
        <DialogContent className="max-w-4xl p-2 bg-white dark:bg-slate-900 border-none rounded-xl overflow-hidden shadow-2xl">
          <DialogTitle className="sr-only">معاينة الصورة</DialogTitle>
          {imagePreviewUrl && (
            <img
              src={imagePreviewUrl}
              alt="Preview"
              className="w-full h-full max-h-[85vh] object-contain rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Print Customization Dialog */}
      <Dialog open={printCustomDialogOpen} onOpenChange={setPrintCustomDialogOpen}>
        <DialogContent className="max-w-2xl p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 text-right flex flex-col max-h-[90vh]" dir="rtl">
          <DialogHeader className="space-y-2 text-right">
            <DialogTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Printer className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              تخصيص طباعة الاستمارة (تفصيلي)
            </DialogTitle>
            <DialogDescription className="text-slate-600 dark:text-slate-400 text-sm">
              حدد البيانات الدقيقة والبنود التي ترغب في إظهارها في تقرير الطباعة:
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto my-4 pr-1 pl-2 space-y-4 max-h-[60vh]">
            {/* 1. Basic Info Group */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center justify-between border-b pb-2 mb-3">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  المعلومات الأساسية
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const group = ['name', 'rank', 'police_number', 'excel_m', 'birth_date', 'age'];
                    const allSelected = group.every(id => printOptions[id]);
                    setPrintOptions(prev => {
                      const updated = { ...prev };
                      group.forEach(id => { updated[id] = !allSelected; });
                      return updated;
                    });
                  }}
                  className="h-6 text-xs text-blue-600 hover:text-blue-700 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                >
                  {['name', 'rank', 'police_number', 'excel_m', 'birth_date', 'age'].every(id => printOptions[id]) ? "إلغاء تحديد الكل" : "تحديد الكل"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'name', label: 'الاسم الرباعي' },
                  { id: 'rank', label: 'الدرجة الحالية' },
                  { id: 'police_number', label: 'رقم الشرطة' },
                  { id: 'excel_m', label: 'مسلسل الإدارة (م)' },
                  { id: 'birth_date', label: 'تاريخ الميلاد' },
                  { id: 'age', label: 'السن الحالي' },
                ].map(field => (
                  <label key={field.id} className="flex items-center gap-3 cursor-pointer group p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50">
                    <Checkbox
                      checked={printOptions[field.id]}
                      onCheckedChange={(checked) => setPrintOptions(prev => ({ ...prev, [field.id]: !!checked }))}
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300 select-none">
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 2. Job Info Group */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center justify-between border-b pb-2 mb-3">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  البيانات الوظيفية
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const group = ['department', 'sub_department', 'assigned_work', 'hire_date', 'service', 'last_promotion_date', 'last_decision_number', 'batch_number', 'insurance_number', 'seniority_graduation_year', 'seniority_order', 'job_notes'];
                    const allSelected = group.every(id => printOptions[id]);
                    setPrintOptions(prev => {
                      const updated = { ...prev };
                      group.forEach(id => { updated[id] = !allSelected; });
                      return updated;
                    });
                  }}
                  className="h-6 text-xs text-blue-600 hover:text-blue-700 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                >
                  {['department', 'sub_department', 'assigned_work', 'hire_date', 'service', 'last_promotion_date', 'last_decision_number', 'batch_number', 'insurance_number', 'seniority_graduation_year', 'seniority_order', 'job_notes'].every(id => printOptions[id]) ? "إلغاء تحديد الكل" : "تحديد الكل"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'department', label: 'الجهة الأساسية' },
                  { id: 'sub_department', label: 'الجهة الفرعية' },
                  { id: 'assigned_work', label: 'العمل المكلف به' },
                  { id: 'hire_date', label: 'تاريخ التعيين' },
                  { id: 'service', label: 'مدة الخدمة' },
                  { id: 'last_promotion_date', label: 'تاريخ آخر ترقية' },
                  { id: 'last_decision_number', label: 'رقم آخر قرار' },
                  { id: 'batch_number', label: 'رقم الدفعة' },
                  { id: 'insurance_number', label: 'الرقم التأميني' },
                  { id: 'seniority_graduation_year', label: 'سنة التخرج' },
                  { id: 'seniority_order', label: 'ترتيب الأقدمية' },
                  { id: 'job_notes', label: 'ملاحظات وظيفية' },
                ].map(field => (
                  <label key={field.id} className="flex items-center gap-3 cursor-pointer group p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50">
                    <Checkbox
                      checked={printOptions[field.id]}
                      onCheckedChange={(checked) => setPrintOptions(prev => ({ ...prev, [field.id]: !!checked }))}
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300 select-none">
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 3. Personal Info Group */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center justify-between border-b pb-2 mb-3">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  البيانات الشخصية والاجتماعية
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const group = ['national_id', 'mother_name', 'birth_place', 'governorate', 'gender', 'religion', 'marital_status', 'children_count', 'blood_type', 'license_expiry_date'];
                    const allSelected = group.every(id => printOptions[id]);
                    setPrintOptions(prev => {
                      const updated = { ...prev };
                      group.forEach(id => { updated[id] = !allSelected; });
                      return updated;
                    });
                  }}
                  className="h-6 text-xs text-blue-600 hover:text-blue-700 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                >
                  {['national_id', 'mother_name', 'birth_place', 'governorate', 'gender', 'religion', 'marital_status', 'children_count', 'blood_type', 'license_expiry_date'].every(id => printOptions[id]) ? "إلغاء تحديد الكل" : "تحديد الكل"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'national_id', label: 'الرقم القومي' },
                  { id: 'mother_name', label: 'اسم الأم' },
                  { id: 'birth_place', label: 'محل الميلاد' },
                  { id: 'governorate', label: 'المحافظة' },
                  { id: 'gender', label: 'النوع' },
                  { id: 'religion', label: 'الديانة' },
                  { id: 'marital_status', label: 'الحالة الاجتماعية' },
                  { id: 'children_count', label: 'عدد الأبناء' },
                  { id: 'blood_type', label: 'فصيلة الدم' },
                  { id: 'license_expiry_date', label: 'تاريخ انتهاء الرخصة' },
                ].map(field => (
                  <label key={field.id} className="flex items-center gap-3 cursor-pointer group p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50">
                    <Checkbox
                      checked={printOptions[field.id]}
                      onCheckedChange={(checked) => setPrintOptions(prev => ({ ...prev, [field.id]: !!checked }))}
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300 select-none">
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 4. Contact Info Group */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center justify-between border-b pb-2 mb-3">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  بيانات الاتصال والعنوان
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const group = ['phone1', 'phone2', 'detailed_address'];
                    const allSelected = group.every(id => printOptions[id]);
                    setPrintOptions(prev => {
                      const updated = { ...prev };
                      group.forEach(id => { updated[id] = !allSelected; });
                      return updated;
                    });
                  }}
                  className="h-6 text-xs text-blue-600 hover:text-blue-700 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                >
                  {['phone1', 'phone2', 'detailed_address'].every(id => printOptions[id]) ? "إلغاء تحديد الكل" : "تحديد الكل"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'phone1', label: 'رقم الهاتف (١)' },
                  { id: 'phone2', label: 'رقم الهاتف (٢)' },
                  { id: 'detailed_address', label: 'العنوان التفصيلي' },
                ].map(field => (
                  <label key={field.id} className="flex items-center gap-3 cursor-pointer group p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50">
                    <Checkbox
                      checked={printOptions[field.id]}
                      onCheckedChange={(checked) => setPrintOptions(prev => ({ ...prev, [field.id]: !!checked }))}
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300 select-none">
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 5. Extras Group */}
            {(person.image || is_weapons_banned) && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/50">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2 border-b pb-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  خيارات إضافية
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {person.image && (
                    <label className="flex items-center gap-3 cursor-pointer group p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50">
                      <Checkbox
                        checked={printOptions.image}
                        onCheckedChange={(checked) => setPrintOptions(prev => ({ ...prev, image: !!checked }))}
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 select-none">
                        تضمين الصورة الشخصية
                      </span>
                    </label>
                  )}

                  {is_weapons_banned && (
                    <label className="flex items-center gap-3 cursor-pointer group p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50">
                      <Checkbox
                        checked={printOptions.weapons_ban}
                        onCheckedChange={(checked) => setPrintOptions(prev => ({ ...prev, weapons_ban: !!checked }))}
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 select-none">
                        شارة (ممنوع من حمل السلاح)
                      </span>
                    </label>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex gap-2 sm:justify-start flex-row-reverse mt-6">
            <Button
              onClick={() => {
                setPrintCustomDialogOpen(false);
                const queryParams = new URLSearchParams();
                
                // Collect excluded fields
                const fieldKeys = [
                  'name', 'rank', 'police_number', 'excel_m', 'birth_date', 'age',
                  'department', 'sub_department', 'assigned_work', 'hire_date', 'service', 'last_promotion_date', 'last_decision_number', 'batch_number', 'insurance_number', 'seniority_graduation_year', 'seniority_order', 'job_notes',
                  'national_id', 'mother_name', 'birth_place', 'governorate', 'gender', 'religion', 'marital_status', 'children_count', 'blood_type', 'license_expiry_date',
                  'phone1', 'phone2', 'detailed_address'
                ];
                const excludedFields = fieldKeys.filter(k => !printOptions[k]);
                
                if (excludedFields.length > 0) {
                  queryParams.set('exclude_fields', excludedFields.join(','));
                }
                if (!printOptions.image) {
                  queryParams.set('exclude_image', '1');
                }
                if (!printOptions.weapons_ban) {
                  queryParams.set('exclude_weapons_ban', '1');
                }
                
                window.open(route('personnel.profile-report', person.id) + '?' + queryParams.toString(), '_blank');
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6"
            >
              تأكيد وطباعة
            </Button>
            <Button
              variant="outline"
              onClick={() => setPrintCustomDialogOpen(false)}
              className="border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              إلغاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

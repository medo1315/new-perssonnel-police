import { useState, useRef, useEffect, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Activity, Eye, Filter, RefreshCw, X } from 'lucide-react';
import { route } from 'ziggy-js';
import { CustomDataTable } from '@/components/ui/data-table';
import { ReactSelect as Select } from '@/components/ui/react-select-wrapper';
import axios from 'axios';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

interface ActivityLog {
  id: number;
  log_name: string;
  description: string;
  causer_name: string;
  subject_info: string;
  formatted_date: string;
  changes: {
    old?: Record<string, any>;
    new?: Record<string, any>;
    attributes?: Record<string, any>;
  };
}

export default function ActivityLogPage() {
  const { can } = usePermissions();
  const tableRef = useRef<any>(null);
  const [selectedActivity, setSelectedActivity] = useState<ActivityLog | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Filter states
  const [logNames, setLogNames] = useState<{ value: string; label: string }[]>([]);
  const [selectedLogName, setSelectedLogName] = useState<string>('');
  const [eventTypes, setEventTypes] = useState<{ value: string; label: string }[]>([]);
  const [selectedEventType, setSelectedEventType] = useState<string>('');
  const [subjectTypes, setSubjectTypes] = useState<{ value: string; label: string }[]>([]);
  const [selectedSubjectType, setSelectedSubjectType] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  // Refs to store current filter values for DataTable ajax callback
  const filtersRef = useRef({
    logName: '',
    eventType: '',
    subjectType: '',
    fromDate: '',
    toDate: '',
  });

  // Handler functions that update both state and ref immediately
  const handleLogNameChange = (value: string) => {
    setSelectedLogName(value);
    filtersRef.current.logName = value;
  };

  const handleEventTypeChange = (value: string) => {
    setSelectedEventType(value);
    filtersRef.current.eventType = value;
  };

  const handleSubjectTypeChange = (value: string) => {
    setSelectedSubjectType(value);
    filtersRef.current.subjectType = value;
  };

  const handleFromDateChange = (value: string) => {
    setFromDate(value);
    filtersRef.current.fromDate = value;
  };

  const handleToDateChange = (value: string) => {
    setToDate(value);
    filtersRef.current.toDate = value;
  };

  // Fetch filter options on mount
  useEffect(() => {
    const fetchLogNames = async () => {
      try {
        const response = await axios.get(route('activity-log.log-names'));
        const names = response.data.log_names || [];
        setLogNames(names.map((name: string) => ({ value: name, label: name })));
      } catch (error) {
        console.error('Failed to fetch log names:', error);
      }
    };

    const fetchEventTypes = async () => {
      try {
        const response = await axios.get(route('activity-log.event-types'));
        const types = response.data.event_types || [];
        setEventTypes(types);
      } catch (error) {
        console.error('Failed to fetch event types:', error);
      }
    };

    const fetchSubjectTypes = async () => {
      try {
        const response = await axios.get(route('activity-log.subject-types'));
        const types = response.data.subject_types || [];
        setSubjectTypes(types);
      } catch (error) {
        console.error('Failed to fetch subject types:', error);
      }
    };

    fetchLogNames();
    fetchEventTypes();
    fetchSubjectTypes();
  }, []);

  // Apply filters to DataTable
  const applyFilters = () => {
    if (tableRef.current) {
      tableRef.current.reload();
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedLogName('');
    setSelectedEventType('');
    setSelectedSubjectType('');
    setFromDate('');
    setToDate('');
    // Reset ref values immediately
    filtersRef.current = {
      logName: '',
      eventType: '',
      subjectType: '',
      fromDate: '',
      toDate: '',
    };
    if (tableRef.current) {
      tableRef.current.reload();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB') + ' ' +
      date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const getEventBadgeClass = (description: string) => {
    if (description?.includes('created') || description?.includes('إنشاء')) {
      return 'bg-green-100 text-green-800';
    }
    if (description?.includes('updated') || description?.includes('تحديث')) {
      return 'bg-blue-100 text-blue-800';
    }
    if (description?.includes('deleted') || description?.includes('حذف')) {
      return 'bg-red-100 text-red-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  // Translate field names to Arabic
  const translateFieldName = (fieldName: string): string => {
    const translations: Record<string, string> = {
      // Common fields
      'id': 'المعرف',
      'name': 'الاسم',
      'email': 'البريد الإلكتروني',
      'password': 'كلمة المرور',
      'created_at': 'تاريخ الإنشاء',
      'updated_at': 'تاريخ التحديث',
      'deleted_at': 'تاريخ الحذف',

      // Personnel fields
      'rank_id': 'الدرجة',
      'police_number': 'الرقم الشرطي',
      'birth_date': 'تاريخ الميلاد',
      'hire_date': 'تاريخ التعيين',
      'image': 'الصورة',
      'department_id': 'الجهة',
      'sub_department_id': 'الجهة الفرعية',
      'national_id': 'الرقم القومي',
      'phone1': 'الهاتف 1',
      'phone2': 'الهاتف 2',
      'gender': 'النوع',
      'religion': 'الديانة',
      'marital_status': 'الحالة الاجتماعية',
      'blood_type': 'فصيلة الدم',
      'address': 'العنوان',
      'detailed_address': 'العنوان التفصيلي',
      'governorate_id': 'المحافظة',
      'mother_name': 'اسم الأم',
      'birth_place': 'محل الميلاد',
      'children_count': 'عدد الأبناء',

      // File/Attachment fields
      'file_name': 'اسم الملف',
      'file_url': 'رابط الملف',
      'file_size': 'حجم الملف',
      'file_type': 'نوع الملف',
      'stored_name': 'اسم التخزين',
      'storage_path': 'مسار التخزين',
      'is_compressed': 'مضغوط',
      'compressed_size': 'الحجم بعد الضغط',
      'personnel_record_id': 'معرف سجل الموظف',

      // Department fields
      'title': 'العنوان',
      'description': 'الوصف',
      'color': 'اللون',
      'icon': 'الأيقونة',
      'rank_category_id': 'فئة الدرجة',

      // Record fields
      'personnel_id': 'معرف الموظف',
      'record_type': 'نوع السجل',

      // Ledger fields
      'ledger_id': 'معرف الدفتر',
      'person_id': 'معرف الشخص',
      'serial_number': 'الرقم التسلسلي',
      'field_id': 'معرف الحقل',
      'entry_id': 'معرف الإدخال',
      'key': 'المفتاح',
      'label': 'التسمية',
      'type': 'النوع',
      'sort_order': 'ترتيب الفرز',
      'required': 'مطلوب',
      'category': 'الفئة',
      'value_string': 'قيمة نصية',
      'value_number': 'قيمة رقمية',
      'value_date': 'قيمة تاريخ',
      'value_boolean': 'قيمة منطقية',
      'value_json': 'قيمة JSON',

      // Other fields
      'assigned_work': 'العمل المعين',
      'batch_number': 'رقم الدفعة',
      'seniority_order': 'ترتيب الأقدمية',
      'seniority_graduation_year': 'سنة التخرج للأقدمية',
      'insurance_number': 'رقم التأمين',
      'confirmation_decision_date': 'تاريخ قرار التثبيت',
      'confirmation_date_after_extension': 'تاريخ التثبيت بعد التمديد',
      'officer_candidate_nominee': 'مرشح ضابط',
      'first_extension': 'التمديد الأول',
      'second_extension': 'التمديد الثاني',
      'military_trustees': 'أمناء عسكريون',
      'job_notes': 'ملاحظات العمل',
    };

    return translations[fieldName] || fieldName;
  };

  const ledgerTranslations: Record<string, string> = {
    'weapons-ban-criminal-ledger': 'دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)',
    'leave-balance-ledger': 'دفتر رصيد الاجازات',
    'weapons-ban-political-ledger': 'دفتر قيد الأفراد الممنوعين من حمل السلاح (سياسي)',
    'weapons-ban-medical-ledger': 'دفتر قيد الأفراد الممنوعين من حمل السلاح (طبي)',
    'reserve-transfer-ledger': 'دفتر النقل للاحتياط',
    'alimony-ledger': 'دفتر النفقة الشرعية',
    'installments-ledger': 'دفتر الاقساط الشهرية',
    'medical-decisions-ledger': 'دفتـــر قيد الافراد العاملين بالقرارات الطبية',
    'high-qualifications-ledger': 'دفتر الافراد الحاصلين علي مؤهلات عليا',
    'incentive-bonuses-ledger': 'دفتــــــــــر العـــلاوات التشجيعيــــة',
    'bonuses-register-ledger': 'دفــــتر قيد العلاوات',
    'suspended-personnel-ledger': 'دفــــتر قيد الموقوفين عن العمل',
    'absent-personnel-ledger': 'دفتر قيد الأفــــــراد المنقطعين عن العمل',
    'penalties-clearance-ledger': 'دفتر محـــو الجزاءات الإدارية',
    'minor-penalties-ledger': 'دفتـــر الجــــزاءات صغــــري',
    'memorandum-census-ledger': 'دفتـــر حصر المذكـــــرات',
    'monthly-installments-ledger': 'دفتـــــــر الاقـــــســـــــاط الشهــــــــرية',
    'promotions-ledger': 'دفتــــر قيد الترقيات (عادية - استثنائية)',
    'officers-delegated-work-ledger': 'دفتر قيد الأمناء المسند اليهم بعض أعمال السادة الضباط',
    'external-delegation-ledger': 'دفتر الندب الخارجي',
    'probation-period-ledger': 'دفتر الموضوعين تحت الأختبار والمرجأ تثبيتهم',
    'internal-delegation-ledger': 'دفتر الندب الداخلي',
    'complaints-ledger': 'دفتر قيــــد الشكـــــاوي',
    'evaluation-confirmation-ledger': 'دفتر التقييم و التثبيت',
    'promotions-assistants-ledger': 'دفتر الترقيات (عادية / استثنائية) (معاونين)',
    'promotions-deputies-ledger': 'دفتر الترقيات (عادية / استثنائية) (مساعدين)',
    'promotion-training-groups-ledger': 'دفتر فرق التأهيل للترقي',
    'internal-transfers-ledger': 'دفتر التنقلات الداخلية',
    'secret-reports-appeal-ledger': 'دفتر التظلم من التقارير السرية',
    'external-departments-transfers-ledger': 'دفتر تنقلات الأفراد خارج الإداره',
    'postponed-promotions-ledger': 'دفــــتر قيد الافراد المؤجلة ترقيتهم',
    'officers-candidates-ledger': 'دفـــــتر قيد الامناء المرشحين لكادر الضباط',
    'assistants-candidates-ledger': 'دفـــــتر قيد الأفراد المرشحين لكادر الأمناء',
    'secret-reports-ledger': 'دفتـــــــر التقاريــــــــــر السريــــــــــــية',
    'educational-teams-officers-ledger': 'حصر الفرق التعليمية (صف)',
    'educational-teams-soldiers-ledger': 'حصر الفرق التعليمية (جنود)',
    'educational-teams-assistants-ledger': 'حصر الفرق التعليمية (أمناء ومساعدين)',
    'general-periodic-training-category-one-ledger': 'دفتر الفرق الدورية العامة - الفئة الأولى',
    'general-periodic-training-category-two-ledger': 'دفتر الفرق الدورية العامة - الفئة الثانية',
    'general-periodic-training-category-three-ledger': 'دفتر الفرق الدورية العامة - الفئة الثالثة',
  };

  const formatValue = (key: string, value: any) => {
    if (value === null || value === undefined) return '';

    // If it's an object, stringify it
    if (typeof value === 'object') return JSON.stringify(value);

    // Translate Ledger ID
    if (key === 'ledger_id' && typeof value === 'string') {
      return ledgerTranslations[value] || value;
    }

    // Check if it's a date field or looks like a date
    const isDateField = /date|at$/i.test(key);
    if (isDateField && typeof value === 'string') {
      // Try to parse date
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('ar-EG-u-nu-arab', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    }

    return String(value);
  };

  // Handle click events from DataTable
  const handleTableClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const viewBtn = target.closest('.view-details-btn');

    if (viewBtn) {
      const activityData = viewBtn.getAttribute('data-activity');
      if (activityData) {
        try {
          const activity = JSON.parse(activityData);
          setSelectedActivity(activity);
          setDetailsOpen(true);
        } catch (err) {
          console.error('Failed to parse activity data', err);
        }
      }
    }
  };



  const columns = useMemo(() => [
    {
      title: '#',
      data: 'id',
      className: 'min-w-[60px]',
      render: (data: any) => {
        return `<span class="font-mono text-gray-500">${data}</span>`;
      },
      orderable: true,
    },
    {
      title: 'الحدث',
      data: 'description',
      className: 'min-w-[150px]',
      render: (data: any) => {
        let badgeClass = 'bg-gray-100 text-gray-800';
        if (data?.includes('created') || data?.includes('إنشاء')) {
          badgeClass = 'bg-green-100 text-green-800';
        } else if (data?.includes('updated') || data?.includes('تحديث')) {
          badgeClass = 'bg-blue-100 text-blue-800';
        } else if (data?.includes('deleted') || data?.includes('حذف')) {
          badgeClass = 'bg-red-100 text-red-800';
        }
        return `<span class="inline-flex px-2 py-1 rounded-full text-xs font-medium ${badgeClass}">${data || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'نوع السجل',
      data: 'log_name',
      className: 'min-w-[120px]',
      render: (data: any) => {
        return `<span class="inline-flex px-2 py-1 rounded border text-xs font-medium">${data || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'المستخدم',
      data: 'causer_name',
      className: 'min-w-[120px]',
      render: (data: any) => {
        return `<span class="text-gray-700 font-medium">${data || 'System'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'الهدف',
      data: 'subject_info',
      className: 'min-w-[150px]',
      render: (data: any) => {
        return `<span class="text-gray-600 text-sm">${data || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'التاريخ',
      data: 'formatted_date',
      className: 'min-w-[160px]',
      render: (data: any) => {
        return `<span class="text-gray-500 text-sm">${data || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'إجراءات',
      data: null,
      className: 'min-w-[100px] text-center',
      render: (_data: any, _type: any, row: any) => {
        const activityData = JSON.stringify(row).replace(/"/g, '&quot;');
        return `
          <button type="button" class="view-details-btn inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors" data-activity="${activityData}">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
            تفاصيل
          </button>
        `;
      },
      orderable: false,
      searchable: false,
    },
  ], []);

  const ajaxOptions = useMemo(() => ({
    url: route('activity-log.list'),
    type: 'GET',
    data: (d: any) => {
      d.log_name = filtersRef.current.logName;
      d.event_type = filtersRef.current.eventType;
      d.subject_type = filtersRef.current.subjectType;
      d.from_date = filtersRef.current.fromDate;
      d.to_date = filtersRef.current.toDate;
      return d;
    },
  }), []);

  const tableOptions = useMemo(() => ({
    processing: true,
    serverSide: true,
    scrollX: true,
    order: [[5, 'desc']],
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
  } as any), []);

  if (!can('view-activity-logs')) {
    return (
      <DashboardLayout>
        <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
          <div className="text-center space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض سجلات النشاط</h2>
            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Head title="سجل النشاط" />

      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">سجل النشاط</h1>
            <p className="text-sm text-gray-500">مراقبة جميع الأنشطة والتغييرات في النظام</p>
          </div>
        </div>

        {/* Filters Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="w-5 h-5" />
              فلاتر البحث
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 items-end pb-4">
              {/* Log Name Filter */}
              <div className="flex-1 min-w-[180px]">
                <label className="text-sm font-medium mb-2 block">نوع السجل</label>
                <Select
                  isClearable
                  placeholder="جميع الأنواع"
                  options={logNames}
                  value={selectedLogName}
                  onChange={(value) => handleLogNameChange(value)}
                />
              </div>

              {/* Event Type Filter */}
              <div className="flex-1 min-w-[150px]">
                <label className="text-sm font-medium mb-2 block">نوع الحدث</label>
                <Select
                  isClearable
                  placeholder="جميع الأحداث"
                  options={eventTypes}
                  value={selectedEventType}
                  onChange={(value) => handleEventTypeChange(value)}
                />
              </div>

              {/* Subject Type Filter */}
              <div className="flex-1 min-w-[180px]">
                <label className="text-sm font-medium mb-2 block">نوع الهدف</label>
                <Select
                  isClearable
                  placeholder="جميع الأنواع"
                  options={subjectTypes}
                  value={selectedSubjectType}
                  onChange={(value) => handleSubjectTypeChange(value)}
                />
              </div>

              {/* From Date */}
              <div className="flex-1 min-w-[150px]">
                <label className="text-sm font-medium mb-2 block">من تاريخ</label>
                <MyDatePicker
                  value={fromDate}
                  onChange={(date) => handleFromDateChange(date)}
                />
              </div>

              {/* To Date */}
              <div className="flex-1 min-w-[150px]">
                <label className="text-sm font-medium mb-2 block">إلى تاريخ</label>
                <MyDatePicker
                  value={toDate}
                  onChange={(date) => handleToDateChange(date)}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button onClick={applyFilters} className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  تطبيق
                </Button>
                <Button onClick={resetFilters} variant="outline" className="gap-2">
                  <X className="w-4 h-4" />
                  إعادة تعيين
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              جميع الأنشطة
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6" onClick={handleTableClick}>
            <div className="custom-datatable-wrapper rounded-xl overflow-hidden shadow-lg">
              <CustomDataTable
                ref={tableRef}
                className="display"
                columns={columns}
                ajax={ajaxOptions}
                options={tableOptions}
              />
            </div>
          </CardContent>
        </Card>

        {/* Details Dialog */}
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                تفاصيل النشاط #{selectedActivity?.id}
              </DialogTitle>
              <DialogDescription className="sr-only">
                عرض تفاصيل التغييرات والنشاط الذي قام به المستخدم أو النظام
              </DialogDescription>
            </DialogHeader>

            {selectedActivity && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">الحدث</label>
                    <p className="font-semibold">{selectedActivity.description}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">نوع السجل</label>
                    <p className="font-semibold">{selectedActivity.log_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">المستخدم</label>
                    <p className="font-semibold">{selectedActivity.causer_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">الهدف</label>
                    <p className="font-semibold">{selectedActivity.subject_info}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-500">التاريخ والوقت</label>
                    <p className="font-semibold">{selectedActivity.formatted_date}</p>
                  </div>
                </div>

                {/* Changes / Deleted Data */}
                {(() => {
                  const isDelete = selectedActivity.description?.toLowerCase().includes('deleted') || selectedActivity.description?.includes('حذف');
                  const deletedData = isDelete ? (selectedActivity.changes?.attributes || selectedActivity.changes?.old) : null;

                  if (isDelete && deletedData) {
                    return (
                      <div className="border-t pt-4">
                        <h4 className="font-semibold mb-3 text-lg text-red-600">البيانات المحذوفة</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm border-collapse">
                            <thead>
                              <tr className="bg-red-50 dark:bg-red-900/20">
                                <th className="text-right p-3 border border-red-200 dark:border-red-800 font-semibold w-1/3">الحقل</th>
                                <th className="text-right p-3 border border-red-200 dark:border-red-800 font-semibold">القيمة</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.keys(deletedData).map((key) => (
                                <tr key={key} className="hover:bg-red-100 dark:hover:bg-red-900/30">
                                  <td className="p-3 border border-red-200 dark:border-red-800 font-medium">{translateFieldName(key)}</td>
                                  <td className="p-3 border border-red-200 dark:border-red-800">
                                    <span className="text-red-700 dark:text-red-400 break-all">
                                      {formatValue(key, deletedData[key])}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  }

                  // Default Compare View
                  if (selectedActivity.changes?.old || selectedActivity.changes?.new) {
                    return (
                      <div className="border-t pt-4">
                        <h4 className="font-semibold mb-3 text-lg">التغييرات</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm border-collapse">
                            <thead>
                              <tr className="bg-gray-100 dark:bg-gray-800">
                                <th className="text-right p-3 border border-gray-200 dark:border-gray-700 font-semibold w-1/4">الحقل</th>
                                {selectedActivity.changes?.old && (
                                  <th className="text-right p-3 border border-gray-200 dark:border-gray-700 font-semibold text-red-600 w-[37.5%]">القيمة القديمة</th>
                                )}
                                {selectedActivity.changes?.new && (
                                  <th className="text-right p-3 border border-gray-200 dark:border-gray-700 font-semibold text-green-600 w-[37.5%]">القيمة الجديدة</th>
                                )}
                              </tr>
                            </thead>
                            <tbody>
                              {Object.keys({
                                ...(selectedActivity.changes?.old || {}),
                                ...(selectedActivity.changes?.new || {})
                              }).map((key) => (
                                <tr key={key} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                  <td className="p-3 border border-gray-200 dark:border-gray-700 font-medium bg-gray-50 dark:bg-gray-800/30">{translateFieldName(key)}</td>
                                  {selectedActivity.changes?.old && (
                                    <td className="p-3 border border-gray-200 dark:border-gray-700 bg-red-50 dark:bg-red-900/10">
                                      <span className="text-red-700 dark:text-red-400 break-all">
                                        {selectedActivity.changes.old[key] !== undefined
                                          ? formatValue(key, selectedActivity.changes.old[key])
                                          : '-'}
                                      </span>
                                    </td>
                                  )}
                                  {selectedActivity.changes?.new && (
                                    <td className="p-3 border border-gray-200 dark:border-gray-700 bg-green-50 dark:bg-green-900/10">
                                      <span className="text-green-700 dark:text-green-400 break-all">
                                        {selectedActivity.changes.new[key] !== undefined
                                          ? formatValue(key, selectedActivity.changes.new[key])
                                          : '-'}
                                      </span>
                                    </td>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  }
                })()}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

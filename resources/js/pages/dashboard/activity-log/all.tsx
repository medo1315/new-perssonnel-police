import { useState, useRef, useEffect, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Activity, Eye, Filter, FilterX, RefreshCw, X } from 'lucide-react';
import { route } from 'ziggy-js';
import { CustomDataTable } from '@/components/ui/data-table';
import { ReactSelect as Select } from '@/components/ui/react-select-wrapper';
import axios from 'axios';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import MyAsyncSelect from '@/components/ui/myComponent/myAsyncSelect';
import { formatDateArabic } from '@/lib/utils';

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
  const [selectedPersonnel, setSelectedPersonnel] = useState<any>(null);
  const [ledgers, setLedgers] = useState<{ value: string; label: string }[]>([]);
  const [selectedLedger, setSelectedLedger] = useState<any>(null);
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [users, setUsers] = useState<{ value: string; label: string }[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isFiltering, setIsFiltering] = useState(false);

  // Refs to store current filter values for DataTable ajax callback
  const filtersRef = useRef({
    personnel_id: '',
    ledger_id: '',
    logName: '',
    eventType: '',
    subjectType: '',
    fromDate: '',
    toDate: '',
    causer_id: '',
  });

  // Handler functions that update both state and ref immediately
  // Handler functions now only update state, useEffect handles reload
  const handlePersonnelChange = (option: any) => setSelectedPersonnel(option);
  const handleLedgerChange = (option: any) => setSelectedLedger(option);
  const handleFromDateChange = (value: string) => setFromDate(value);
  const handleToDateChange = (value: string) => setToDate(value);
  const handleUserChange = (option: any) => setSelectedUser(option);


  // Fetch ledgers on mount
  useEffect(() => {
    const fetchLedgers = async () => {
      try {
        const response = await axios.get(route('activity-log.ledgers'));
        setLedgers(response.data.ledgers || []);
      } catch (error) {
        console.error('Failed to fetch ledgers:', error);
      }
    };

    const fetchUsers = async () => {
      try {
        const response = await axios.get(route('activity-log.users'));
        setUsers(response.data.users || []);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };

    fetchLedgers();
    fetchUsers();
  }, []);

  // Sync state with filtersRef and trigger table reload
  useEffect(() => {
    // Note: selectedPersonnel is an object (from MyAsyncSelect)
    // while selectedLedger and selectedUser are just flat values (from ReactSelect wrapper)
    filtersRef.current = {
      ...filtersRef.current,
      personnel_id: selectedPersonnel?.value || '',
      ledger_id: selectedLedger || '',
      fromDate: fromDate,
      toDate: toDate,
      causer_id: selectedUser || '',
    };

    if (tableRef.current) {
      const api = tableRef.current.getApi();
      if (api) {
        api.ajax.reload();
      }
    }
  }, [selectedPersonnel, selectedLedger, selectedUser, fromDate, toDate]);

  // Apply filters to DataTable
  const applyFilters = () => {
    if (tableRef.current) {
      setIsFiltering(true);
      tableRef.current.getApi()?.ajax.reload(null, false);
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedPersonnel(null);
    setSelectedUser(null);
    setSelectedLedger(null);
    setFromDate('');
    setToDate('');
  };

  const loadPersonnelOptions = async (inputValue: string, callback: (options: any[]) => void) => {
    if (!inputValue || inputValue.length < 2) {
      callback([]);
      return;
    }

    try {
      const response = await axios.get(route('personnel.search'), {
        params: { search: inputValue }
      });
      const data = response.data.data || [];
      const options = data.map((person: any) => ({
        value: person.id,
        label: `${person.rank || ''} / ${person.name} (${person.police_number || person.excel_m || ''})`,
        ...person
      }));
      callback(options);
    } catch (error) {
      console.error('Failed to fetch personnel:', error);
      callback([]);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return formatDateArabic(date) + ' ' +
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

  // --- Translations ---

  const FIELD_TRANSLATIONS: Record<string, string> = {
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
    'is_archived': 'حالة الأرشفة',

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
    'members': 'الأفراد المشاركين',
    'members_json': 'الأفراد المشاركين',
    'team_id': 'معرف الفريق',
    'mission_id': 'معرف المأمورية',
    'from_date': 'من تاريخ',
    'to_date': 'إلى تاريخ',
  };

  const LEDGER_TRANSLATIONS: Record<string, string> = {
    'absent-personnel-ledger': 'دفتر قيد الأفــــــراد المنقطعين عن العمل',
    'additional-salaries-ledger': 'دفتر قيد الرواتب الإضافية',
    'alimony-ledger': 'دفتر النفقة الشرعية',
    'annual-leave-ledger': 'دفتر الأجازات الدورية',
    'appointment-confirmation-service-ledger': 'دفتر التعيين والتثبيت بالخدمة',
    'assistants-candidates-ledger': 'دفـــــتر قيد الأفراد المرشحين لكادر الأمناء',
    'assistants-officers-promotions-ledger': 'دفتر ترقيات المساعدين و المعاونين',
    'bonuses-register-ledger': 'دفــــتر قيد العلاوات',
    'complaints-ledger': 'دفتر قيــــد الشكـــــاوي',
    'conscripts-police-applications-ledger': 'دفتــــر المجندين الراغبين للعمل بهيئة الشرطة (جندي اول سائق)',
    'personnel-referred-to-reserve-ledger': 'دفتــــر الافراد المحالين للاحتياط',
    'daily-conditions-ledger': 'دفتر يومية الأحوال',
    'disciplinary-cases-register-ledger': 'مسلسل قيد الدعاوي التأديبية الابتدائية',
    'disease-reporting-ledger': 'دفتر قيد الإبلاغ بالمرضى للأفراد',
    'drivers-booklets-delivery-ledger': 'دفتر تسليم كراسات السائقين افراد',
    'drivers-ledger': 'دفتــــر الأفــــــــــــراد الســــــائقين',
    'educational-teams-assistants-ledger': 'حصر الفرق التعليمية (أمناء ومساعدين)',
    'educational-teams-officers-ledger': 'حصر الفرق التعليمية (صف)',
    'educational-teams-soldiers-ledger': 'حصر الفرق التعليمية (جنود)',
    'emergency-leave-ledger': 'دفتر الأجازات الطارئة',
    'evaluation-confirmation-ledger': 'دفتر التقييم و التثبيت',
    'evaluations-ledger': 'دفتر التقييمات',
    'external-delegation-ledger': 'دفتر الندب الخارجي',
    'external-departments-transfers-ledger': 'دفتر التنقلات الخارجية',
    'external-mission-ledger': 'دفتر المأموريات الخارجية',
    'financial-deduction-ledger': 'دفتر الخصم المالي',
    'foreign-ministry-secondment-ledger': 'دفــــتر الإعارة لوزارة الخارجية ومأموريات قوات حفظ السلام',
    'general-periodic-training-category-one-ledger': 'سجل حصر الأفراد الذين أتموا التدريب الدوري العام (الفئة الأولى)',
    'general-periodic-training-category-three-ledger': 'سجل حصر الأفراد الذين أتموا التدريب الدوري العام (الفئة الثالثة) وكبار السن',
    'general-periodic-training-category-two-ledger': 'سجل حصر الأفراد الذين أتموا التدريب الدوري العام (الفئة الثانية)',
    'hajj-umrah-ledger': 'دفتر الحج والعمرة',
    'high-qualifications-ledger': 'دفتر الافراد الحاصلين علي مؤهلات عليا',
    'incentive-bonuses-ledger': 'دفتــــــــــر العـــلاوات التشجيعيــــة',
    'internal-delegation-ledger': 'دفتر الندب الداخلي',
    'internal-mission-ledger': 'دفتر المأموريات الداخلية',
    'internal-transfers-ledger': 'دفتر التنقلات الداخلية',
    'judicial-follow-up-ledger': 'دفتــر المتابعة القضائية في الدعاوي الجنائية والمدنية',
    'leave-balance-ledger': 'دفتر رصيد الاجازات',
    'major-penalties-ledger': 'دفتر الجزاءات الكبرى',
    'medical-decisions-ledger': 'دفتـــر قيد الافراد العاملين بالقرارات الطبية (عمل خفيف - المرضى النفسيين - قرار 259- مادة 51)',
    'memorandum-census-ledger': 'دفتـــر حصر المذكـــــرات',
    'military-cards-ledger': 'دفتر البطاقات العسكرية',
    'minor-penalties-ledger': 'دفتـــر الجــــزاءات صغــــري',
    'monthly-installments-ledger': 'دفتر القروض والاقساط المستحقة',
    'officers-candidates-ledger': 'دفـــــتر قيد الامناء المرشحين لكادر الضباط (ليســــانس - شـــرف)',
    'officers-delegated-work-ledger': 'دفتر قيد الأمناء المسند اليهم بعض أعمال السادة الضباط',
    'officers-promotions-ledger': 'دفتر ترقيات الامناء',
    'outgoing-mail-ledger': 'دفتــــر الصــــــــــادر',
    'incoming-mail-ledger': 'دفتــــر الــــــــــوارد',
    'peacekeeping-mission-ledger': 'دفتر مأمورية حفظ السلام',
    'penalties-clearance-ledger': 'دفتر محـــو الجزاءات الإدارية',
    'pensions-register-ledger': 'دفتر قيد أفراد المعاشات و المنهي خدمتهم',
    'periodic-training-completion-ledger': 'دفتر سجل حصر الأفراد الذين أتموا التدريب الدوري العام والتكراري',
    'police-sergeants-replacement-ledger': 'دفتر حصر أمناء الشرطة الصادر لهم قرار بالإحلال محل الساده الضباط',
    'postponed-promotions-ledger': 'دفــــتر قيد الافراد المؤجلة ترقيتهم',
    'probation-period-ledger': 'دفتر الموضوعين تحت الأختبار والمرجأ تثبيتهم',
    'professionals-additional-salaries-ledger': 'دفتر الرواتب الإضافية للمهنيين',
    'promotion-training-groups-ledger': 'دفتر فرق التأهيل للترقي',
    'promotions-assistants-ledger': 'دفتر الترقيات (عادية / استثنائية) (معاونين)',
    'promotions-deputies-ledger': 'دفتر الترقيات (عادية / استثنائية) (مساعدين)',
    'promotions-soldiers-ledger': 'دفتر الترقيات (عادية / استثنائية) (الصف والجنود)',
    'reserve-transfer-ledger': 'دفتر المحالين للإحتياط',
    'secret-observation-ledger': 'دفتر قيد الأفراد الموضوعين تحت الملاحظة السرية',
    'secret-reports-appeal-ledger': 'دفتر التظلم من التقارير السرية',
    'secret-reports-ledger': 'دفتـــــــر التقاريــــــــــر السريــــــــــــة',
    'service-termination-absence-ledger': 'دفتــــر إنهاء الخدمة ( للانقطاع عن العمل )',
    'service-termination-death-ledger': 'دفتر قيد إنهاء الخدمة للوفاة - الوفاة الاصابية - استشهاد',
    'service-termination-evaluation-ledger': 'دفتر قيد إنهاء الخدمة للتقييم',
    'service-termination-ledger': 'دفتر قيد انهاء الخدمة للنقل لوظيفة مدنية - عدم اللياقة الطبية',
    'service-termination-resignation-ledger': 'دفتر إنهاء الخدمة (( بالاستقالة ))',
    'service-termination-retirement-ledger': 'دفتر قيد إنهاء الخدمة لبلوغ السن القانوني - أسباب أخرى',
    'sick-leave-ledger': 'دفتر الأجازات المرضية',
    'special-leave-ledger': 'دفتر الأجازات الخاصة',
    'specialized-training-courses-ledger': 'دفتر الحاصلين على فرق تدريبية تخصصية',
    'suspended-personnel-ledger': 'دفــــتر قيد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون)',
    'university-enrollment-ledger': 'دفتر الأفراد المنتسبين للجامعات والمعاهد العليا',
    'weapons-ban-criminal-ledger': 'دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)',
    'weapons-ban-medical-ledger': 'دفتر قيد الأفراد الممنوعين من حمل السلاح (طبي)',
    'weapons-ban-political-ledger': 'دفتر قيد الأفراد الممنوعين من حمل السلاح (سياسي)',
    'work-injuries-ledger': 'دفتر قيد إصابات العمل',
    'promotions-ledger': 'سجل الترقيات (تحديث الرتب)',
    'daily-mission-ledger': 'دفتر المأموريات اليومية',
    'cultural-parade-ledger': 'دفتر الطابور الثقافي',
    'deprived-periodic-bonuses-ledger': 'دفتر قيد المحرومين من العلاوات الدورية',
  };

  const LOG_NAME_TRANSLATIONS: Record<string, string> = {
    'default': 'عام',
    'personnel': 'بيانات فرد',
    'attachment': 'مرفقات',
    'attachment-pdf': 'مرفقات PDF',
    'record': 'سجل بيانات',
    'personnel_record': 'سجل بيانات فرد',
    'user': 'مستخدم',
    'role': 'صلاحية',
    'team': 'فريق عمل',
    'department': 'جهة',
    'rank': 'درجة',
    'rank_category': 'فئة درجات',
    'governate': 'محافظة',
    'mission': 'مأمورية',
    'mission_member': 'عضو مأمورية',
    'ledger_definition': 'تعريف دفتر',
    'ledger_entry': 'قيد في دفتر',
    'rest': 'الراحات',
    ...LEDGER_TRANSLATIONS
  };

  const translateFieldName = (fieldName: string): string => {
    return FIELD_TRANSLATIONS[fieldName] || fieldName;
  };

  const translateLogName = (logName: string): string => {
    return LOG_NAME_TRANSLATIONS[logName] || LEDGER_TRANSLATIONS[logName] || logName;
  };

  const toArabicNumerals = (num: string | number): string => {
    const arabicMap = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(num).replace(/\d/g, (d) => arabicMap[parseInt(d)]);
  };

  const formatValue = (key: string, value: any) => {
    if (value === null || value === undefined) return '';

    if (key === 'is_archived') {
      return value === true || value === 1 || value === '1' ? 'مؤرشف' : 'غير مؤرشف';
    }

    // Decode and handle string values that might be JSON
    if (typeof value === 'string') {
      let decoded = value;
      // Simple way to check if it has HTML entities and decode them
      if (value.includes('&quot;') || value.includes('&amp;')) {
        const txt = document.createElement('textarea');
        txt.innerHTML = value;
        decoded = txt.value;
      }

      // Attempt to parse as JSON if it looks like an array or object
      if ((decoded.startsWith('[') && decoded.endsWith(']')) || (decoded.startsWith('{') && decoded.endsWith('}'))) {
        try {
          const parsed = JSON.parse(decoded);

          // If it's an array (likely participating members)
          if (Array.isArray(parsed)) {
            return parsed.map(item => {
              const p = item.person || item;
              if (p && typeof p === 'object' && p.name) {
                const rank = typeof p.rank === 'object' ? (p.rank.title || '') : (p.rank || '');
                const police = p.police_number || p.excel_m || '';
                let entry = `${rank} / ${p.name}`;
                if (police) entry += ` (${toArabicNumerals(police)})`;
                return entry;
              }
              return typeof item === 'object' ? JSON.stringify(item) : String(item);
            }).join(' - ');
          }

          // If it's a single object (likely a single person or related model)
          if (parsed && typeof parsed === 'object') {
            const p = parsed.person || parsed;
            if (p && p.name) {
              const rank = typeof p.rank === 'object' ? (p.rank.title || '') : (p.rank || '');
              return `${rank} / ${p.name}`;
            }
            return JSON.stringify(parsed);
          }
        } catch (e) {
          // Not valid JSON or parse failed, continue with decoded/original
        }
      }

      // Fallback for decoded string
      value = decoded;
    }

    // If it's already an array (passed as object)
    if (Array.isArray(value)) {
      return value.map(item => {
        const p = item.person || item;
        if (p && typeof p === 'object' && p.name) {
          const rank = typeof p.rank === 'object' ? (p.rank.title || '') : (p.rank || '');
          return `${rank} / ${p.name}`;
        }
        return JSON.stringify(item);
      }).join(' - ');
    }

    // If it's an object (not null, not array)
    if (typeof value === 'object') {
      const p = value.person || value;
      if (p && p.name) {
        const rank = typeof p.rank === 'object' ? (p.rank.title || '') : (p.rank || '');
        return `${rank} / ${p.name}`;
      }
      return JSON.stringify(value);
    }

    // Translate Ledger ID
    if (key === 'ledger_id' && typeof value === 'string') {
      return LEDGER_TRANSLATIONS[value] || value;
    }

    // Check if it's a date field or looks like a date
    const isDateField = /date|at$/i.test(key);
    if (isDateField && typeof value === 'string') {
      // Try to parse date
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return formatDateArabic(date);
      }
    }

    return String(value);
  };

  // Handle click events from DataTable
  const handleTableClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const viewBtn = target.closest('.view-details-btn') as HTMLElement;

    if (viewBtn && tableRef.current) {
      try {
        const api = tableRef.current.getApi();
        if (api) {
          const rowData = api.row(viewBtn.closest('tr')).data();
          if (rowData) {
            setSelectedActivity(rowData);
            setDetailsOpen(true);
          }
        }
      } catch (err) {
        console.error('Failed to get activity data from table', err);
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
      className: 'text-center min-w-[150px]',
      render: (data: any) => {
        let badgeClass = 'bg-gray-100 text-gray-800';
        if (data?.includes('created') || data?.includes('إنشاء')) {
          badgeClass = 'bg-green-100 text-green-800';
        } else if (data?.includes('updated') || data?.includes('تحديث')) {
          badgeClass = 'bg-blue-100 text-blue-800';
        } else if (data?.includes('deleted') || data?.includes('حذف')) {
          badgeClass = 'bg-red-100 text-red-800';
        }
        return `<span class="inline-flex px-2 py-1 rounded-full text-sm font-bold ${badgeClass}">${data || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'نوع السجل',
      data: 'log_name',
      className: 'text-center min-w-[120px]',
      render: (data: any) => {
        const translated = translateLogName(data);
        return `<span class="inline-flex px-2 py-1 rounded border text-sm font-bold">${translated || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'المستخدم',
      data: 'causer_name',
      className: 'text-center min-w-[120px]',
      render: (data: any) => {
        return `<span class="text-gray-800 dark:text-slate-100 font-bold text-sm">${data || 'System'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'الهدف',
      data: 'subject_info',
      className: 'text-center min-w-[150px]',
      render: (data: any) => {
        const translated = translateLogName(data);
        return `<span class="text-gray-800 dark:text-slate-200 font-bold text-sm">${translated || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'التاريخ',
      data: 'formatted_date',
      className: 'text-center min-w-[160px]',
      render: (data: any) => {
        return `<span class="text-gray-700 dark:text-slate-200 font-bold text-sm">${data || '-'}</span>`;
      },
      orderable: true,
    },
    {
      title: 'إجراءات',
      data: null,
      className: 'min-w-[100px] text-center',
      render: (_data: any, _type: any, _row: any) => {
        return `
          <button type="button" class="view-details-btn inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors">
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
      d.personnel_id = filtersRef.current.personnel_id;
      d.ledger_id = filtersRef.current.ledger_id;
      d.from_date = filtersRef.current.fromDate;
      d.to_date = filtersRef.current.toDate;
      d.causer_id = filtersRef.current.causer_id;
      return d;
    }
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
        <PageGradientHeader
            title="سجل النشاط"
            description="مراقبة جميع الأنشطة والتغييرات في النظام"
            pageInfo={{
                title: 'سجل نشاط النظام',
                description: 'صفحة متخصصة لتتبع كل حركة وتغيير يحدث داخل النظام من قبل المستخدمين.',
                sections: [
                    {
                        title: 'ماذا يعرض السجل؟',
                        items: [
                            'جميع عمليات الإضافة (إنشاء سجل جديد).',
                            'جميع عمليات التعديل (تحديث بيانات موجودة).',
                            'جميع عمليات الحذف مع توثيق اسم المستخدم الذي قام بالإجراء والوقت.'
                        ]
                    },
                    {
                        title: 'إمكانيات الفلترة والتتبع',
                        items: [
                            'يمكنك البحث عن أنشطة فرد معين لتتبع كل التغييرات التي طرأت على بياناته.',
                            'تصفية النشاط بناءً على اسم المستخدم (المُدخل) لمعرفة ما قام به.',
                            'تحديد فترة زمنية أو اسم دفتر بعينه لمعاينة كافة تحركاته.'
                        ]
                    }
                ],
                tips: [
                    'الضغط على زر "تفاصيل" بجوار أي قيد سيعرض لك القيم القديمة والقيم الجديدة بشكل دقيق.',
                    'تساعد هذه الصفحة في التدقيق والمراجعة الإدارية واكتشاف الأخطاء أو التلاعب.'
                ]
            }}
        />

        {/* Main Card containing Filters and Table */}
        <Card className="border-none shadow-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-br from-white to-gray-50/50 dark:from-slate-900 dark:to-slate-800 border-b pb-4">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-900 dark:text-blue-400">
                <Filter className="w-5 h-5" />
                فلاتر البحث
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {/* Action Bar (Filter Toggle & Active Filters) */}
            <div className="p-6 pb-2">

              {/* Active filters badges */}
              {(selectedPersonnel || selectedLedger || selectedUser || fromDate || toDate) && (
                <div className="flex flex-wrap items-center gap-2 p-3 bg-blue-50/60 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30 animate-in fade-in duration-200 mb-4">
                  <div className="flex items-center gap-1.5 ml-2">
                    <Filter className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">الفلاتر النشطة:</span>
                  </div>
                  {selectedPersonnel && (
                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                      الاسم: {selectedPersonnel.label}
                      <button type="button" onClick={() => handlePersonnelChange(null)} className="w-4 h-4 rounded-md bg-indigo-200/80 group-hover:bg-red-200 dark:bg-indigo-800 dark:group-hover:bg-red-900 text-indigo-600 group-hover:text-red-600 dark:text-indigo-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}
                  {selectedLedger && (
                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500 dark:bg-purple-400" />
                      الدفتر: {ledgers.find(l => String(l.value) === String(selectedLedger))?.label || selectedLedger}
                      <button type="button" onClick={() => handleLedgerChange(null)} className="w-4 h-4 rounded-md bg-purple-200/80 group-hover:bg-red-200 dark:bg-purple-800 dark:group-hover:bg-red-900 text-purple-600 group-hover:text-red-600 dark:text-purple-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}
                  {selectedUser && (
                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 dark:bg-teal-400" />
                      المستخدم: {users.find(u => String(u.value) === String(selectedUser))?.label || selectedUser}
                      <button type="button" onClick={() => handleUserChange(null)} className="w-4 h-4 rounded-md bg-teal-200/80 group-hover:bg-red-200 dark:bg-teal-800 dark:group-hover:bg-red-900 text-teal-600 group-hover:text-red-600 dark:text-teal-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}
                  {fromDate && (
                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                      من: {fromDate}
                      <button type="button" onClick={() => handleFromDateChange('')} className="w-4 h-4 rounded-md bg-amber-200/80 group-hover:bg-red-200 dark:bg-amber-800 dark:group-hover:bg-red-900 text-amber-600 group-hover:text-red-600 dark:text-amber-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}
                  {toDate && (
                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
                      إلى: {toDate}
                      <button type="button" onClick={() => handleToDateChange('')} className="w-4 h-4 rounded-md bg-rose-200/80 group-hover:bg-red-200 dark:bg-rose-800 dark:group-hover:bg-red-900 text-rose-600 group-hover:text-red-600 dark:text-rose-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}

                  <div className="w-px h-5 bg-blue-200 dark:bg-blue-800 mx-0.5" />

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 border border-red-200/80 dark:border-red-800 transition-all duration-200 cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
                  >
                    <FilterX className="w-3.5 h-3.5" />
                    مسح الكل
                  </button>
                </div>
              )}

              {/* Collapsible Filters Section */}
              <div className="p-5 bg-gradient-to-b from-slate-50 to-white dark:from-slate-700 dark:to-slate-800 rounded-xl border border-slate-200 dark:border-slate-600 shadow-sm mb-4">
                <div className="flex flex-wrap items-end gap-6">
                  {/* Personnel Search Filter */}
                  <div className="flex-1 min-w-[250px]">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">بحث بالاسم أو الرقم الشرطي</label>
                    <MyAsyncSelect
                      placeholder="ابحث عن فرد..."
                      loadOptions={loadPersonnelOptions}
                      value={selectedPersonnel}
                      onChange={handlePersonnelChange}
                    />
                  </div>

                  {/* Ledger Filter */}
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">تصفية حسب اسم الدفتر</label>
                    <Select
                      isClearable
                      placeholder="اختر الدفتر..."
                      options={ledgers}
                      value={selectedLedger}
                      onChange={handleLedgerChange}
                      className="react-select-container"
                      classNamePrefix="react-select"
                    />
                  </div>

                  {/* User Filter */}
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">تصفية حسب المستخدم</label>
                    <Select
                      isClearable
                      placeholder="اختر المستخدم..."
                      options={users}
                      value={selectedUser}
                      onChange={handleUserChange}
                      className="react-select-container"
                      classNamePrefix="react-select"
                    />
                  </div>

                  {/* From Date */}
                  <div className="min-w-[150px]">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">من تاريخ</label>
                    <MyDatePicker
                      value={fromDate}
                      onChange={(date) => handleFromDateChange(date)}
                      placeholder="YYYY/MM/DD"
                    />
                  </div>

                  {/* To Date */}
                  <div className="min-w-[150px]">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">إلى تاريخ</label>
                    <MyDatePicker
                      value={toDate}
                      onChange={(date) => handleToDateChange(date)}
                      placeholder="YYYY/MM/DD"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Table Section */}
            <div className="p-6" onClick={handleTableClick}>
              <div className="flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-gray-100 mb-6">
                <Activity className="w-5 h-5 text-blue-600" />
                جميع الأنشطة
              </div>
              <div className="custom-datatable-wrapper rounded-xl overflow-hidden shadow-md border border-gray-100 dark:border-gray-800">
                <CustomDataTable
                  ref={tableRef}
                  ajax={ajaxOptions}
                  columns={columns}
                  options={tableOptions}
                  onDraw={() => setIsFiltering(false)}
                />
              </div>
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
                    <p className="font-semibold">{translateLogName(selectedActivity.log_name)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">المستخدم</label>
                    <p className="font-semibold">{selectedActivity.causer_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">الهدف</label>
                    <p className="font-semibold">{translateLogName(selectedActivity.subject_info)}</p>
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
                  const hasChanges = Object.keys(selectedActivity.changes?.old || {}).length > 0 || 
                                   Object.keys(selectedActivity.changes?.new || {}).length > 0;

                  if (hasChanges) {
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

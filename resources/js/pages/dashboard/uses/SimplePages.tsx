import { router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  ClipboardList,
  Eye,
  Car,
  FileText,
  Users,
  Plus,
  Download,
  Search,
} from 'lucide-react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ReactSelect } from '../../../components/ui/react-select-wrapper';
import { toast } from 'sonner';
import type { Personnel } from '@/types';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { DATA_FIELDS, PERSONNEL_DATA_CATEGORIES } from '@/pages/dashboard/utils/personnelDataFields';
import { calculateDetailedService, formatDetailedAge, formatDetailedService } from '@/pages/dashboard/contexts/AppContext';
import { arabicIncludes } from '@/pages/dashboard/utils/arabicSearch';
import { exportToCsv } from '@/pages/dashboard/utils/exportCsv';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SharedData, User } from '@/types';

interface RankCategoryOption {
  id: string;
  label: string;
  ranks: string[];
}

const REPORT_RANK_CATEGORIES: RankCategoryOption[] = [
  {
    id: 'police-trustees',
    label: 'أمناء الشرطة',
    ranks: [
      'امين شرطه أول',
      'امين شرطه ثان',
      'امين شرطه ثالث',
      'امين شرطه ممتاز',
      'امين شرطه ممتاز أول',
      'امين شرطه ممتاز ثانى',
    ],
  },
  {
    id: 'police-assistants',
    label: 'مساعدوا الشرطة',
    ranks: [
      'مساعد أول',
      'مساعد ثان',
      'مساعد ثالث',
      'مساعد ممتاز',
    ],
  },
  {
    id: 'nco-soldiers',
    label: 'ضباط الصف والجنود',
    ranks: [
      'رقيب أول',
      'رقيب',
      'عريف',
      'جندي',
    ],
  },
  {
    id: 'security-assistants',
    label: 'معاونوا الأمن',
    ranks: [
      'معاون أمن ممتاز',
      'معاون أمن أول',
      'معاون أمن ثاني',
      'معاون أمن ثالث',
      'معاون أمن ممتاز أول',
      'معاون أمن ممتاز ثاني',
    ],
  },
];

const FIELD_LABELS: Record<string, string> = {
  caseNumber: 'رقم القضية',
  caseYear: 'سنة القضية',
  chargeType: 'نوع الاتهام',
  incidentSummary: 'ملخص الواقعة',
  courtVerdict: 'حكم المحكمة',
  verdictDate: 'تاريخ الحكم',
  rehabilitationDate: 'تاريخ رد الاعتبار',
  rehabilitationCertificateNumber: 'رقم شهادة رد الاعتبار',
  decisionNumber: 'رقم القرار',
  decisionIssueDate: 'تاريخ إصدار القرار',
  implementationDate: 'تاريخ التنفيذ',
  decisionDate: 'تاريخ القرار',
  penalty: 'الجزاء',
  penaltyType: 'نوع الجزاء',
  penaltyAmount: 'مقدار الجزاء',
  penaltyDate: 'تاريخ الجزاء',
  notes: 'ملاحظات',
  from: 'من',
  to: 'إلى',
};

interface FieldDefinition {
  name: string;
  label: string;
}

Object.values(DATA_FIELDS).forEach((fields: any) => {
  (fields as FieldDefinition[]).forEach((field) => {
    if (field?.name && field?.label && !FIELD_LABELS[field.name]) {
      FIELD_LABELS[field.name] = field.label;
    }
  });
});

const getFieldLabel = (key: string) => FIELD_LABELS[key] ?? key;

const formatFieldValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '-';
  }

  if (Array.isArray(value)) {
    return value.map((item) => formatFieldValue(item)).join('، ');
  }

  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  return String(value);
};

// صفحة التقييمات
export function EvaluationsPage() {
  const page = usePage<SharedData & { personnel?: Personnel[] }>();
  const { auth, personnel = [] } = page.props;
  const user = auth.user;
  const [selectedPerson, setSelectedPerson] = useState<Personnel | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [evaluationForm, setEvaluationForm] = useState({
    decision: '',
    rating: '',
    notes: '',
  });
  const [recordedEvaluations, setRecordedEvaluations] = useState<Record<string, {
    decision: string;
    rating: string;
    notes: string;
    evaluatedAt: string;
  }>>({});
  const [searchQuery, setSearchQuery] = useState('');

  // الأفراد الذين تجاوزت خدمتهم 20 سنة
  const eligiblePersonnel = useMemo(() => {
    return (personnel || []).filter((p) => {
      if (!p.hireDate) return false;
      const { years } = calculateDetailedService(p.hireDate);
      return years >= 20;
    });
  }, [personnel]);

  // خريطة سريعة للوصول للفرد بالمعرّف
  const eligibleMap = useMemo(() => {
    const map: Record<string, Personnel> = {};
    eligiblePersonnel.forEach((person) => {
      map[person.id] = person;
    });
    return map;
  }, [eligiblePersonnel]);

  const tableData = useMemo(() => {
    return eligiblePersonnel
      .filter((person) => !recordedEvaluations[person.id])
      .map((person) => ({
        id: person.id,
        name: person.name,
        policeNumber: person.policeNumber || '-',
        rank: person.rank || '-',
        department: person.subDepartment || person.department || '-',
        ageDetailed: person.birthDate ? formatDetailedAge(person.birthDate) : '-',
        serviceDetailed: person.hireDate ? formatDetailedService(person.hireDate) : '-',
      }));
  }, [eligiblePersonnel, recordedEvaluations]);

  const totalEligible = eligiblePersonnel.length;
  const pendingCount = tableData.length;
  const completedCount = totalEligible - pendingCount;

  const filteredTableData = useMemo(() => {
    if (!searchQuery.trim()) return tableData;
    const query = searchQuery.trim();
    return tableData.filter((person) =>
      arabicIncludes(person.name ?? '', query) ||
      arabicIncludes(String(person.policeNumber ?? ''), query) ||
      arabicIncludes(person.rank ?? '', query) ||
      arabicIncludes(person.department ?? '', query)
    );
  }, [searchQuery, tableData]);

  const exportToCSV = () => {
    if (!tableData.length) {
      toast.info('لا توجد بيانات لتصديرها');
      return;
    }

    const headers = ['#', 'الاسم', 'رقم الشرطة', 'الدرجة', 'الجهة', 'العمر', 'فترة الخدمة'];
    const rows = tableData.map((row, index) => [
      (index + 1).toString(),
      row.name,
      row.policeNumber,
      row.rank,
      row.department,
      row.ageDetailed,
      row.serviceDetailed,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((r) => r.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `تقييمات_${formatDateArabic(new Date()).replace(/\//g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEvaluateSubmit = () => {
    if (!selectedPerson) return;
    if (!evaluationForm.decision || !evaluationForm.rating) {
      toast.error('الرجاء اختيار القرار والتقييم');
      return;
    }

    setRecordedEvaluations((prev) => ({
      ...prev,
      [selectedPerson.id]: {
        decision: evaluationForm.decision,
        rating: evaluationForm.rating,
        notes: evaluationForm.notes,
        evaluatedAt: new Date().toISOString(),
      },
    }));

    toast.success(`تم حفظ تقييم ${selectedPerson.name}`);
    setDialogOpen(false);
  };

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const timeoutId = window.setTimeout(() => {
      const wrapper = document.querySelector('.custom-datatable-wrapper.evaluation-table');
      if (!wrapper) {
        return;
      }

      const handleClick = (event: Event) => {
        const target = event.target as HTMLElement;
        const nameElement = target.closest<HTMLElement>('.evaluations-edit-name');
        const actionButton = target.closest<HTMLElement>('[data-action][data-person-id]');

        if (nameElement?.dataset.personId) {
          router.visit(`/personnel/edit/${nameElement.dataset.personId}`);
          return;
        }

        if (actionButton) {
          const action = actionButton.getAttribute('data-action');
          const personId = actionButton.getAttribute('data-person-id');
          if (!action || !personId) return;

          if (action === 'view') {
            router.visit(`/personnel/view/${personId}`);
            return;
          }

          if (action === 'evaluate') {
            const person = eligibleMap[personId];
            if (!person) return;
            setSelectedPerson(person);
            setEvaluationForm({ decision: '', rating: '', notes: '' });
            setDialogOpen(true);
          }
        }
      };

      wrapper.addEventListener('click', handleClick);
      cleanup = () => wrapper.removeEventListener('click', handleClick);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      if (cleanup) {
        cleanup();
      }
    };
  }, [eligibleMap]);

  const columns = useMemo(() => [
    {
      title: 'الاسم',
      data: 'name',
      render: (data: any, _type: any, row: any) => `
        <span class="evaluations-edit-name font-semibold text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100 cursor-pointer transition-colors" data-person-id="${row.id}">
          ${data}
        </span>
      `,
    },
    {
      title: 'رقم الشرطة',
      data: 'policeNumber',
      render: (data: any) => `<span class="font-mono text-slate-700 dark:text-white font-semibold">${toArabicNumerals(data)}</span>`
    },
    {
      title: 'الدرجة',
      data: 'rank',
      render: (data: any) => `<span class="text-blue-800 dark:text-blue-300 font-semibold">${data}</span>`
    },
    { title: 'الجهة', data: 'department' },
    {
      title: 'العمر',
      data: 'ageDetailed',
      searchable: false,
      render: (data: any) => `<span class="font-mono text-slate-700 dark:text-white font-semibold text-xs">${data}</span>`
    },
    {
      title: 'فترة الخدمة',
      data: 'serviceDetailed',
      render: (data: any) => `<span class="font-mono text-slate-700 dark:text-white font-semibold text-xs">${data}</span>`
    },
    {
      title: 'الإجراءات',
      data: 'id',
      orderable: false,
      searchable: false,
      render: (_data: any, _type: any, row: any) => {
        return `
          <div class="flex items-center justify-center gap-2" data-row-id="${row.id}">
            <button type="button" class="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition" data-action="view" data-person-id="${row.id}">
              عرض
            </button>
            <button type="button" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition" data-action="evaluate" data-person-id="${row.id}">
              تقييم
            </button>
          </div>
        `;
      },
    },
  ], []);

  return (
    <div className="space-y-6" dir="rtl">
      <PageGradientHeader
        title="التقييمات"
        description="إدارة تقييمات الأفراد الذين تجاوزت خدمتهم 20 سنة"
        pageInfo={{
          title: 'تقييمات الأفراد',
          description: 'هذه الصفحة تعرض الأفراد الذين تجاوزت خدمتهم 20 سنة ويحتاجون لقرار (تمديد، ترقية، إحالة للمعاش).',
          sections: [
            {
              title: 'المؤهلون للتقييم',
              icon: '📋',
              items: [
                'يظهر فقط الأفراد ذوي خدمة 20 سنة فأكثر.',
                'يمكن البحث بالاسم، الدرجة، رقم الشرطة.',
                'الإحصاءيات تظهر إجمالي المستحقين والمنجزة والمتبقي.',
              ]
            },
            {
              title: 'كيفية التقييم',
              icon: '✅',
              items: [
                'اضغط زر "تقييم" لإدخال القرار والتقييم.',
                'خيارات القرار: تمديد الخدمة / ترقية / إحالة للمعاش.',
                'بعد التقييم ينتقل الفرد لسجل المنجزة.',
              ]
            },
          ],
          tips: [
            'يمكن استخراج قائمة المستحقين بصيغة Excel.',
            'التقييم يتم على مستوى الجلسة الحالية فقط.',
          ]
        }}
      />

      <div className="flex flex-wrap items-center justify-end gap-2 text-right">
        <Badge variant="secondary" className="px-3 py-1 text-sm">
          إجمالي المستحقين: {toArabicNumerals(totalEligible)}
        </Badge>
        <Badge variant="outline" className="px-3 py-1 text-sm">
          تم تقييمهم: {toArabicNumerals(completedCount)}
        </Badge>
        <Badge className="px-3 py-1 text-sm">
          متبقٍ للتقييم: {toArabicNumerals(pendingCount)}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5" />
            الأفراد المؤهلون للتقييم
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="ابحث بالاسم أو الدرجة أو رقم الشرطة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 sm:h-11 md:h-12 text-sm sm:text-base"
              />
            </div>
            <Button
              className="bg-green-600 hover:bg-green-700 gap-2 h-10 sm:h-11 md:h-12 text-sm sm:text-base"
              onClick={exportToCSV}
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">إستخراج Excel</span>
              <span className="sm:hidden">إستخراج Excel</span>
            </Button>
          </div>

          {filteredTableData.length > 0 ? (
            <CustomDataTable
              className="evaluation-table"
              columns={columns}
              data={filteredTableData}
              pageLength={10}
            />
          ) : (
            <p className="text-center text-muted-foreground py-8">
              لا يوجد أفراد مؤهلون للتقييم حالياً
            </p>
          )}
        </CardContent>
      </Card>

      {completedCount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">سجل التقييمات المنجزة (للمراجعة فقط)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(recordedEvaluations).map(([id, record]) => {
              const person = eligibleMap[id];
              if (!person) return null;
              return (
                <div key={id} className="border border-slate-200 rounded-lg p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-800">{person.name}</span>
                      <span className="text-slate-500 text-xs">رقم الشرطة: {toArabicNumerals(person.policeNumber || '-')}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <Badge variant="outline">القرار: {record.decision}</Badge>
                      <Badge variant="outline">التقييم: {record.rating}</Badge>
                      <span className="text-slate-500">تم في {formatDateArabic(record.evaluatedAt)}</span>
                    </div>
                  </div>
                  {record.notes && (
                    <p className="mt-3 text-slate-600 bg-slate-50 rounded-md p-2">
                      {record.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>تقييم الفرد</DialogTitle>
            <DialogDescription className="sr-only">
              نموذج تقييم الأفراد الذين تجاوزت خدمتهم 20 سنة لاتخاذ قرارات التمديد أو الترقية أو التقاعد
            </DialogDescription>
          </DialogHeader>

          {selectedPerson && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                <div>
                  <span className="text-slate-600">الاسم: </span>
                  <span className="font-medium">{selectedPerson.name}</span>
                </div>
                <div>
                  <span className="text-slate-600">الدرجة: </span>
                  <span className="font-medium">{selectedPerson.rank}</span>
                </div>
                <div>
                  <span className="text-slate-600">رقم الشرطة: </span>
                  <span className="font-medium">{toArabicNumerals(selectedPerson.policeNumber)}</span>
                </div>
                <div>
                  <span className="text-slate-600">فترة الخدمة: </span>
                  <span className="font-medium text-blue-700">{selectedPerson.hireDate ? formatDetailedService(selectedPerson.hireDate) : '-'}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="evaluation-decision">القرار *</Label>
                  <Select
                    value={evaluationForm.decision}
                    onValueChange={(value: string) => setEvaluationForm((prev) => ({ ...prev, decision: value }))}
                  >
                    <SelectTrigger id="evaluation-decision">
                      <SelectValue placeholder="اختر القرار" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="extend">تمديد الخدمة</SelectItem>
                      <SelectItem value="promote">ترقية</SelectItem>
                      <SelectItem value="retire">إحالة للمعاش</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="evaluation-rating">التقييم *</Label>
                  <Select
                    value={evaluationForm.rating}
                    onValueChange={(value: string) => setEvaluationForm((prev) => ({ ...prev, rating: value }))}
                  >
                    <SelectTrigger id="evaluation-rating">
                      <SelectValue placeholder="اختر التقييم" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">ممتاز</SelectItem>
                      <SelectItem value="very-good">جيد جداً</SelectItem>
                      <SelectItem value="good">جيد</SelectItem>
                      <SelectItem value="acceptable">مقبول</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="evaluation-notes">ملاحظات</Label>
                  <Textarea
                    id="evaluation-notes"
                    value={evaluationForm.notes}
                    onChange={(event) => setEvaluationForm((prev) => ({ ...prev, notes: event.target.value }))}
                    placeholder="أضف ملاحظات إضافية..."
                    rows={4}
                    className="text-right"
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              إلغاء
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleEvaluateSubmit}>
              حفظ التقييم
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// صفحة الموضوعين تحت الملاحظة
export function ObservationsPage() {
  const page = usePage<SharedData & { personnel?: Personnel[] }>();
  const { personnel = [] } = page.props;
  const [searchQuery, setSearchQuery] = useState('');
  const [reportsDialogOpen, setReportsDialogOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Personnel | null>(null);

  // استخراج الأفراد الموضوعين تحت الملاحظة حالياً
  const underObservationRecords = useMemo(() => {
    const records: Array<{
      personnelId: string;
      rank: string;
      name: string;
      policeNumber: string;
      department: string;
      subDepartment?: string;
      decisionNumber: string;
      decisionYear: string;
      placementDate: string;
      placementReason: string;
      lastReportDate?: string;
      notes?: string;
    }> = [];

    personnel.forEach((person) => {
      if (person.secretObservations && person.secretObservations.length > 0) {
        // حساب تاريخ آخر تقرير سري
        let lastReportDate: string | undefined;
        if (person.secretReports && person.secretReports.length > 0) {
          const sorted = [...(person.secretReports || [])].sort((a: any, b: any) => {
            const yearA = parseInt(a.year) || 0;
            const yearB = parseInt(b.year) || 0;
            return yearB - yearA;
          });
          if (sorted[0]?.year) {
            lastReportDate = sorted[0].year;
          }
        }

        person.secretObservations.forEach((observation: any) => {
          if (observation.currentlyUnderObservation) {
            records.push({
              personnelId: person.id,
              rank: person.rank || '',
              name: person.name,
              policeNumber: String(person.policeNumber || ''),
              department: person.department || '',
              subDepartment: person.subDepartment,
              decisionNumber: observation.decisionNumber || '',
              decisionYear: observation.decisionYear || '',
              placementDate: observation.placementDate || '',
              placementReason: observation.placementReason,
              lastReportDate: lastReportDate,
              notes: observation.notes,
            });
          }
        });
      }
    });

    return records;
  }, [personnel]);

  // تصفية السجلات بناءً على البحث
  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return underObservationRecords;

    return underObservationRecords.filter((record) => {
      return (
        arabicIncludes(record.name, searchQuery) ||
        arabicIncludes(record.rank, searchQuery) ||
        arabicIncludes(record.policeNumber, searchQuery) ||
        arabicIncludes(record.department, searchQuery) ||
        arabicIncludes(record.subDepartment || '', searchQuery) ||
        arabicIncludes(record.decisionNumber, searchQuery) ||
        arabicIncludes(record.decisionYear, searchQuery) ||
        arabicIncludes(record.lastReportDate || '', searchQuery) ||
        arabicIncludes(record.placementReason, searchQuery)
      );
    });
  }, [underObservationRecords, searchQuery]);

  const totalCount = underObservationRecords.length;

  const tableData = useMemo(() => {
    return filteredRecords.map((record) => ({
      id: `${record.personnelId}-${record.decisionNumber}`,
      personnelId: record.personnelId,
      name: record.name,
      rank: record.rank || '-',
      policeNumber: record.policeNumber || '-',
      department: record.department || '-',
      subDepartment: record.subDepartment || '-',
      decisionNumber: record.decisionNumber || '-',
      decisionYear: record.decisionYear || '-',
      placementDate: formatDateArabic(record.placementDate),
      placementReason: record.placementReason || '-',
      lastReportDate: record.lastReportDate || '-',
      notes: record.notes || '-',
    }));
  }, [filteredRecords]);

  const tableColumns = useMemo(
    () => [
      {
        title: 'الاسم',
        data: 'name',
        className: 'text-right',
        render: (_data: any, _type: any, row: any) => `
          <div class="flex flex-col text-right">
            <span class="observations-edit-name font-semibold text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100 cursor-pointer transition-colors" data-person-id="${row.personnelId}">
              ${row.name}
            </span>
            <span class="text-xs text-slate-500 dark:text-slate-400 font-mono">${toArabicNumerals(row.policeNumber)}</span>
          </div>
        `,
      },
      {
        title: 'الدرجة',
        data: 'rank',
        className: 'text-right',
        render: (_data: any, _type: any, row: any) => `
          <span class="text-sm font-semibold text-blue-800 dark:text-blue-300">${row.rank}</span>
        `,
      },
      {
        title: 'الجهة',
        data: 'department',
        className: 'text-right',
      },
      {
        title: 'الجهة الفرعية',
        data: 'subDepartment',
        className: 'text-right',
      },
      {
        title: 'رقم القرار',
        data: 'decisionNumber',
        className: 'text-right',
        render: (_data: any, _type: any, row: any) => `
          <span class="text-sm font-semibold text-slate-700 dark:text-white font-mono">${toArabicNumerals(row.decisionNumber)}</span>
        `,
      },
      {
        title: 'سنة القرار',
        data: 'decisionYear',
        className: 'text-right',
        render: (data: any) => `<span class="font-mono text-sm">${toArabicNumerals(data)}</span>`
      },
      {
        title: 'تاريخ الوضع',
        data: 'placementDate',
        className: 'text-right',
        render: (data: any) => `<span class="font-mono text-sm">${formatDateArabic(data)}</span>`
      },
      {
        title: 'تاريخ آخر تقرير',
        data: 'lastReportDate',
        className: 'text-center',
        render: (_data: any, _type: any, row: any) => `
          <span class="inline-flex items-center px-2 py-1 rounded-md font-mono ${row.lastReportDate === '-'
            ? 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
            : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200 font-semibold'
          }">
            ${toArabicNumerals(row.lastReportDate)}
          </span>
        `,
      },
      {
        title: 'سبب الوضع',
        data: 'placementReason',
        className: 'text-right',
        render: (_data: any, _type: any, row: any) => `
          <div class="text-sm text-slate-700 dark:text-slate-200 max-w-[260px] truncate" title="${row.placementReason}">
            ${row.placementReason}
          </div>
        `,
      },
      {
        title: 'الإجراءات',
        data: null,
        orderable: false,
        className: 'text-center',
        render: (_data: any, _type: any, row: any) => `
          <div class="flex items-center justify-center gap-2">
            <button class="observations-view-btn px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm" data-person-id="${row.personnelId}">
              <svg class="w-4 h-4 inline-block ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              عرض التقارير
            </button>
          </div>
        `,
      },
    ],
    []
  );

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const timeoutId = window.setTimeout(() => {
      const wrapper = document.querySelector('.custom-datatable-wrapper.observations-table');
      if (!wrapper) {
        return;
      }

      const handleClick = (event: Event) => {
        const target = event.target as HTMLElement;
        const viewButton = target.closest<HTMLElement>('.observations-view-btn');
        const editName = target.closest<HTMLElement>('.observations-edit-name');

        if (viewButton?.dataset.personId) {
          const personId = viewButton.dataset.personId;
          const person = personnel.find(p => p.id === personId);
          if (person) {
            setSelectedPerson(person);
            setReportsDialogOpen(true);
          }
          return;
        }

        if (editName?.dataset.personId) {
          const personId = editName.dataset.personId;
          if (personId) {
            router.visit(`/personnel/edit/${personId}`);
          }
        }
      };

      wrapper.addEventListener('click', handleClick);
      cleanup = () => wrapper.removeEventListener('click', handleClick);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      if (cleanup) {
        cleanup();
      }
    };
  }, [tableData, personnel]);

  // دالة استخراج Excel
  const handleExportCsv = () => {
    if (filteredRecords.length === 0) {
      toast.error('لا توجد بيانات لاستخراجها');
      return;
    }

    const csvData = filteredRecords.map((record) => ({
      'الدرجة': record.rank,
      'الاسم': record.name,
      'رقم الشرطة': record.policeNumber,
      'الجهة': record.department,
      'الجهة الفرعية': record.subDepartment || '-',
      'رقم القرار': record.decisionNumber,
      'سنة القرار': record.decisionYear,
      'تاريخ الوضع': formatDateArabic(record.placementDate),
      'تاريخ آخر تقرير': record.lastReportDate || '-',
      'سبب الوضع': record.placementReason,
      'ملاحظات': record.notes || '-',
    }));

    exportToCsv('الموضوعين_تحت_الملاحظة.csv', csvData);
    toast.success(`تم استخراج ${filteredRecords.length} سجل بنجاح`);
  };

  return (
    <div className="space-y-6">
      <PageGradientHeader
        title="الأفراد الموضوعون تحت الملاحظة"
        description="متابعة الأفراد الموضوعين تحت الملاحظة وتحديث بيانات المتابعات"
        pageInfo={{
          title: 'الموضوعون تحت الملاحظة',
          description: 'هذه الصفحة تعرض الأفراد الموضوعين تحت الملاحظة حالياً، وتعرض تاريخ آخر تقرير سري لكل فرد.',
          sections: [
            {
              title: 'بيانات كل سجل',
              icon: '👁️',
              items: [
                'اسم الفرد، الدرجة، رقم القرار، سنة القرار.',
                'تاريخ وضعه تحت الملاحظة وسبب الوضع.',
                'تاريخ آخر تقرير سري مرتبط به.',
              ]
            },
            {
              title: 'الإجراءات',
              icon: '⚙️',
              items: [
                'زر "عرض التقارير" لعرض التقارير السرية المرتبطة بالفرد.',
                'انقر على اسم الفرد لتعديل بياناته.',
                'يمكن تصدير القائمة بصيغة Excel.',
              ]
            },
          ],
          tips: [
            'التقارير السرية تُضبط من صفحة المراقبة السرية لكل فرد.',
            'عدم وجود تاريخ آخر تقرير = لم يتم رفع تقرير حتى الآن.',
          ]
        }}
      >
        <div className="flex w-full items-center justify-between gap-6">
          <div className="flex-1 text-right space-y-2">
            <h1 className="text-3xl text-white">الأفراد الموضوعون تحت الملاحظة</h1>
            <p className="text-blue-100 dark:text-blue-200">
              متابعة الأفراد الموضوعين تحت الملاحظة وتحديث بيانات المتابعات
            </p>
          </div>
          <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
            <Eye className="w-10 h-10 text-white" />
          </div>
        </div>
      </PageGradientHeader>

      {/* شريط البحث والتصدير */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* حقل البحث */}
            <div className="relative flex-1 w-full">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="ابحث بالاسم، الدرجة، رقم الشرطة، الجهة، رقم القرار، تاريخ آخر تقرير..."
                value={searchQuery}
                onChange={(e) => e.target && setSearchQuery(e.target.value)}
                className="pr-10"
                dir="rtl"
              />
            </div>

            {/* زر التصدير */}
            <Button
              onClick={handleExportCsv}
              disabled={filteredRecords.length === 0}
              className="bg-green-600 hover:bg-green-700 gap-2 whitespace-nowrap"
            >
              <Download className="w-5 h-5" />
              استخراج Excel
            </Button>
          </div>

          {/* عرض نتائج البحث */}
          {searchQuery && (
            <div className="mt-4 text-sm text-muted-foreground">
              <span className="font-semibold">{toArabicNumerals(filteredRecords.length)}</span> نتيجة من أصل{' '}
              <span className="font-semibold">{toArabicNumerals(totalCount)}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              الأفراد تحت الملاحظة
            </span>
            <Badge variant="secondary">{toArabicNumerals(filteredRecords.length)} سجل</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {totalCount === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              لا يوجد أفراد تحت الملاحظة حالياً
            </p>
          ) : filteredRecords.length === 0 ? (
            <div className="text-center py-8">
              <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                لم يتم العثور على أي سجلات تطابق معايير البحث "{searchQuery}"
              </p>
            </div>
          ) : (
            <CustomDataTable
              columns={tableColumns}
              data={tableData}
              className="observations-table"
              pageLength={10}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog لعرض التقارير السرية */}
      <Dialog open={reportsDialogOpen} onOpenChange={setReportsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              التقارير السرية - {selectedPerson?.name}
            </DialogTitle>
            <DialogDescription className="sr-only">
              عرض سجل التقارير السرية السنوية والتقديرات للأفراد تحت الملاحظة
            </DialogDescription>
          </DialogHeader>

          {selectedPerson && (
            <div className="space-y-4">
              {/* معلومات الفرد */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-sm">
                <div>
                  <span className="text-slate-600 dark:text-slate-400">الاسم: </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPerson.name}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">الدرجة: </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPerson.rank}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">رقم الشرطة: </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPerson.policeNumber}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">الجهة: </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPerson.subDepartment || selectedPerson.department}</span>
                </div>
              </div>

              {/* التقارير السرية */}
              {selectedPerson.secretReports && selectedPerson.secretReports.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    التقارير السرية ({selectedPerson.secretReports.length})
                  </h3>
                  {selectedPerson.secretReports
                    .sort((a: any, b: any) => {
                      const yearA = parseInt(a.year) || 0;
                      const yearB = parseInt(b.year) || 0;
                      return yearB - yearA;
                    })
                    .slice(0, 3) // Limit to latest 3 reports
                    .map((report: any, index: number) => (
                      <Card key={report.id || index} className="border-2 border-slate-200 dark:border-slate-700">
                        <CardContent className="p-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                              <p className="text-xs text-slate-500 dark:text-slate-400">عام التقرير</p>
                              <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{report.year}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-slate-500 dark:text-slate-400">الدرجة</p>
                              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{report.degree || '-'}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-slate-500 dark:text-slate-400">التقدير</p>
                              <Badge
                                variant="secondary"
                                className={`text-sm font-semibold ${report.rating === 'ممتاز'
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
                                  : report.rating === 'جيد جداً'
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                                    : report.rating === 'جيد'
                                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200'
                                      : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                                  }`}
                              >
                                {report.rating || '-'}
                              </Badge>
                            </div>
                          </div>
                          {report.notes && (
                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">ملاحظات</p>
                              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                                {report.notes}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                  <p className="text-slate-500 dark:text-slate-400">لا توجد تقارير سرية مسجلة لهذا الفرد</p>
                </div>
              )}

              {/* زر الإغلاق */}
              <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button
                  variant="outline"
                  onClick={() => setReportsDialogOpen(false)}
                  className="min-w-[120px]"
                >
                  إغلاق
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// صفحة السائقين
export function DriversPage() {
  const page = usePage<SharedData & { personnel?: Personnel[] }>();
  const { personnel = [] } = page.props;
  const [searchQuery, setSearchQuery] = useState('');

  const driverRecords = useMemo(() => {
    return (personnel || []).flatMap((person) => {
      if (!person.drivers || person.drivers.length === 0) return [];

      return person.drivers.map((driver: any) => ({
        id: `${person.id}-${driver.id || driver.appointmentDate || driver.licenseIssueDate}`,
        personnelId: person.id,
        name: person.name,
        rank: person.rank || '-',
        policeNumber: person.policeNumber || '-',
        department: person.department || '-',
        subDepartment: person.subDepartment || '-',
        governorate: person.governorate || '-',
        appointment: driver.appointment || '-',
        appointmentDate: formatDateArabic(driver.appointmentDate),
        licenseCategory: driver.licenseCategory || '-',
        licenseIssueDate: formatDateArabic(driver.licenseIssueDate),
        licenseExpiryDate: formatDateArabic(driver.licenseExpiryDate),
        licenseImage: driver.licenseImage || null,
        forceStatus: driver.forceStatus || '-',
        liftReason: driver.liftReason || '-',
        notes: driver.notes || '-',
      }));
    });
  }, [personnel]);

  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return driverRecords;

    return driverRecords.filter((record) => {
      return (
        arabicIncludes(record.name, searchQuery) ||
        arabicIncludes(record.policeNumber, searchQuery) ||
        arabicIncludes(record.rank, searchQuery) ||
        arabicIncludes(record.subDepartment, searchQuery) ||
        arabicIncludes(record.governorate, searchQuery)
      );
    });
  }, [driverRecords, searchQuery]);

  const tableData = useMemo(
    () =>
      filteredRecords.map((record) => ({
        id: record.id,
        personnelId: record.personnelId,
        name: record.name,
        policeNumber: record.policeNumber,
        rank: record.rank,
        subDepartment: record.subDepartment,
        governorate: record.governorate,
        licenseCategory: record.licenseCategory,
        licenseIssueDate: record.licenseIssueDate,
        licenseExpiryDate: record.licenseExpiryDate,
        licenseImage: record.licenseImage,
      })),
    [filteredRecords]
  );

  const handleExportCsv = useCallback(() => {
    if (!tableData.length) {
      toast.info('لا توجد بيانات لتصديرها');
      return;
    }

    exportToCsv(
      `السائقين_${formatDateArabic(new Date()).replace(/\//g, '-')}.csv`,
      tableData.map((row) => ({
        'الاسم': row.name,
        'رقم الشرطة': row.policeNumber,
        'الدرجة': row.rank,
        'الجهة الفرعية': row.subDepartment,
        'المحافظة': row.governorate,
        'فئة الرخصة': row.licenseCategory,
        'تاريخ إصدار الرخصة': row.licenseIssueDate,
        'تاريخ انتهاء الرخصة': row.licenseExpiryDate,
      }))
    );
  }, [tableData]);

  const driverColumns = useMemo(
    () => [
      {
        title: 'الاسم',
        data: 'name',
        className: 'text-right',
        render: (_data: any, _type: any, row: any) => `
          <span class="drivers-edit-name font-semibold text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100 cursor-pointer transition-colors" data-person-id="${row.personnelId}">
            ${row.name}
          </span>
        `,
      },
      {
        title: 'رقم الشرطة',
        data: 'policeNumber',
        className: 'text-right',
        render: (data: any) => `<span class="text-sm font-semibold text-slate-700 dark:text-white font-mono">${toArabicNumerals(data)}</span>`
      },
      {
        title: 'الدرجة',
        data: 'rank',
        className: 'text-right',
        render: (data: any) => `<span class="text-sm font-semibold text-blue-800 dark:text-blue-300">${data}</span>`
      },
      {
        title: 'الجهة الفرعية',
        data: 'subDepartment',
        className: 'text-right',
      },
      {
        title: 'المحافظة',
        data: 'governorate',
        className: 'text-right',
      },
      {
        title: 'فئة الرخصة',
        data: 'licenseCategory',
        className: 'text-right',
      },
      {
        title: 'تاريخ إصدار الرخصة',
        data: 'licenseIssueDate',
        className: 'text-right whitespace-nowrap',
        render: (data: any) => `<span class="font-mono text-xs">${formatDateArabic(data)}</span>`
      },
      {
        title: 'تاريخ انتهاء الرخصة',
        data: 'licenseExpiryDate',
        className: 'text-right whitespace-nowrap',
        render: (data: any) => `<span class="font-mono text-xs font-semibold text-red-600 dark:text-red-400">${formatDateArabic(data)}</span>`
      },
      {
        title: 'مرفق الرخصة',
        data: 'licenseImage',
        orderable: false,
        className: 'text-center',
        render: (_data: any, _type: any, row: any) => {
          if (!row.licenseImage) {
            return '<span class="text-slate-400 text-sm">لا يوجد</span>';
          }
          return `
            <a href="${row.licenseImage}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
              </svg>
              عرض
            </a>
          `;
        },
      },
    ],
    []
  );

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const timeoutId = window.setTimeout(() => {
      const wrapper = document.querySelector('.custom-datatable-wrapper.drivers-table');
      if (!wrapper) {
        return;
      }

      const handleClick = (event: Event) => {
        const target = event.target as HTMLElement;
        const editName = target.closest<HTMLElement>('.drivers-edit-name');

        if (editName?.dataset.personId) {
          const personId = editName.dataset.personId;
          if (personId) {
            router.visit(`/personnel/edit/${personId}`);
          }
        }
      };

      wrapper.addEventListener('click', handleClick);
      cleanup = () => wrapper.removeEventListener('click', handleClick);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      if (cleanup) {
        cleanup();
      }
    };
  }, [tableData]);

  return (
    <div className="space-y-6">
      <PageGradientHeader
        title="السائقين"
        description="عرض جميع السائقين في الإدارة"
      >
        <div className="flex w-full items-center justify-between gap-6">
          <div className="flex-1 text-right space-y-2">
            <h1 className="text-3xl text-white">السائقين</h1>
            <p className="text-blue-100 dark:text-blue-200">عرض جميع السائقين في الإدارة</p>
          </div>
          <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
            <Car className="w-10 h-10 text-white" />
          </div>
        </div>
      </PageGradientHeader>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="ابحث بالاسم، رقم الشرطة، الدرجة، الجهة، المحافظة..."
                value={searchQuery}
                onChange={(event) => event.target && setSearchQuery(event.target.value)}
                className="pr-10"
                dir="rtl"
              />
            </div>
            <Button
              onClick={handleExportCsv}
              disabled={!tableData.length}
              className="bg-green-600 hover:bg-green-700 gap-2 whitespace-nowrap"
            >
              <Download className="w-5 h-5" />
              استخراج Excel
            </Button>
          </div>

          {searchQuery && (
            <div className="mt-4 text-sm text-muted-foreground">
              <span className="font-semibold">{tableData.length}</span> نتيجة من أصل{' '}
              <span className="font-semibold">{driverRecords.length}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Car className="w-5 h-5" />
              قائمة السائقين
            </span>
            <Badge variant="secondary">{tableData.length} سائق</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tableData.length > 0 ? (
            <CustomDataTable
              columns={driverColumns}
              data={tableData}
              className="drivers-table"
              pageLength={10}
            />
          ) : (
            <p className="text-center text-muted-foreground py-8">
              لا يوجد سائقين مسجلين حالياً
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// صفحة التقارير
export function ReportsPage() {
  const page = usePage<SharedData & { personnel?: Personnel[] }>();
  const { personnel = [] } = page.props;

  const [selectedReportCategory, setSelectedReportCategory] = useState('');
  const [activeTab, setActiveTab] = useState<'reports' | 'queries'>('queries');
  const [showResults, setShowResults] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedRankCategory, setSelectedRankCategory] = useState('');
  const [selectedSubRank, setSelectedSubRank] = useState('');

  const getCategoryLabel = (value: string) =>
    PERSONNEL_DATA_CATEGORIES.find((category: any) => category.value === value)?.label ?? value;

  const categoryOptions = useMemo(
    () =>
      PERSONNEL_DATA_CATEGORIES.map((category: { value: string; label: string; field?: string }) => ({
        value: category.value,
        label: category.label,
      })),
    []
  );

  const departments = useMemo(() => {
    return Array.from(
      new Set(
        (personnel || [])
          .map((p) => p.subDepartment)
          .filter((dept): dept is string => Boolean(dept))
      )
    );
  }, [personnel]);

  const availableSubRanks = useMemo(() => {
    if (!selectedRankCategory) return [];

    const category = REPORT_RANK_CATEGORIES.find((category: { id: string; ranks: string[] }) => category.id === selectedRankCategory);
    if (!category) return [];

    const baseRanks = category.ranks.map((rank) => rank.trim());
    let dynamicRanks: string[] = [];

    if (selectedRankCategory === 'security-assistants') {
      const baseSet = new Set(baseRanks);
      dynamicRanks = Array.from(
        new Set(
          (personnel || [])
            .map((p) => (p.rank || '').trim())
            .filter((rank) => rank && rank.includes('معاون أمن') && !baseSet.has(rank))
        )
      );
    }

    return Array.from(new Set([...baseRanks, ...dynamicRanks])).filter(Boolean);
  }, [selectedRankCategory, personnel]);

  useEffect(() => {
    setSelectedSubRank('');
  }, [selectedRankCategory]);

  const rankCategoryOptions = useMemo(() => [
    { value: '', label: 'الكل' },
    ...(REPORT_RANK_CATEGORIES as Array<{ id: string; label: string }>).map((category) => ({ value: category.id, label: category.label })),
  ], []);

  const subRankOptions = useMemo(() => [
    { value: '', label: 'الكل' },
    ...availableSubRanks.map((rank) => ({ value: rank, label: rank })),
  ], [availableSubRanks]);

  const departmentOptions = useMemo(() => [
    { value: '', label: 'الكل' },
    ...departments.map((dept) => ({ value: dept, label: dept })),
  ], [departments]);

  const filteredPersonnel = useMemo(() => {
    const categoryRanksSet = new Set(availableSubRanks.map((rank) => rank.trim()));

    return (personnel || []).filter((p) => {
      const personRank = (p.rank || '').trim();
      const personSubDepartment = p.subDepartment;

      if (selectedDepartment && personSubDepartment !== selectedDepartment) return false;

      if (selectedRankCategory && !categoryRanksSet.has(personRank)) return false;

      if (selectedSubRank && personRank !== selectedSubRank) return false;

      return true;
    });
  }, [personnel, selectedDepartment, selectedRankCategory, selectedSubRank, availableSubRanks]);

  const personnelTableData = useMemo(() => {
    return filteredPersonnel.map((person) => ({
      id: person.id,
      personId: person.id,
      name: person.name,
      rank: (person.rank || '-').trim(),
      policeNumber: person.policeNumber || '-',
      department: person.subDepartment || person.department || '-',
    }));
  }, [filteredPersonnel]);

  const baseTableColumns = useMemo(
    () => [
      {
        title: 'الاسم',
        data: 'name',
        className: 'text-right',
        render: (_data: any, _type: any, row: any) => `
          <div class="flex flex-col text-right">
            <span class="reports-edit-name font-semibold text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100 cursor-pointer transition-colors" data-person-id="${row.personId ?? row.id}">
              ${row.name}
            </span>
            <span class="text-xs text-slate-500 dark:text-slate-400 font-mono">${toArabicNumerals(row.policeNumber)}</span>
          </div>
        `,
      },
      {
        title: 'الدرجة',
        data: 'rank',
        className: 'text-right',
        render: (data: any) => `<span class="text-sm font-semibold text-blue-800 dark:text-blue-300">${data}</span>`
      },
      {
        title: 'رقم الشرطة',
        data: 'policeNumber',
        className: 'text-right font-mono',
        render: (data: any) => `<span class="text-sm font-semibold text-slate-700 dark:text-white font-mono">${toArabicNumerals(data)}</span>`
      },
      {
        title: 'الجهة الفرعية',
        data: 'department',
        className: 'text-right',
      },
      {
        title: 'الإجراءات',
        data: null,
        orderable: false,
        className: 'text-center',
        render: (_data: any, _type: any, row: any) => `
          <div class="flex items-center justify-center gap-2">
            <button class="reports-view-btn px-3 py-1 rounded-md bg-blue-600 text-white shadow-sm hover:bg-blue-700 transition-colors" data-person-id="${row.personId ?? row.id}">
              عرض
            </button>
            <button class="reports-edit-btn px-3 py-1 rounded-md border border-blue-600 text-blue-600 hover:bg-blue-50 transition-colors" data-person-id="${row.personnelId ?? row.id}">
              تعديل
            </button>
          </div>
        `,
      },
    ],
    []
  );

  const selectedReportFieldKey = useMemo(() => {
    if (!selectedReportCategory) {
      return '';
    }
    const categoryMeta = PERSONNEL_DATA_CATEGORIES.find((category: any) => category.value === selectedReportCategory);
    return categoryMeta?.field ?? '';
  }, [selectedReportCategory]);

  const selectedReportCategoryLabel = useMemo(() => {
    if (!selectedReportCategory) {
      return '';
    }
    return getCategoryLabel(selectedReportCategory);
  }, [selectedReportCategory]);

  const { reportTableData, reportSectionKeys } = useMemo(() => {
    if (!selectedReportFieldKey) {
      return { reportTableData: [] as Array<Record<string, string>>, reportSectionKeys: [] as string[] };
    }

    const sectionKeysSet = new Set<string>();
    const rows: Array<Record<string, string>> = [];

    filteredPersonnel.forEach((person) => {
      const sectionItems = (person as any)[selectedReportFieldKey] as Record<string, unknown>[] | undefined;

      if (Array.isArray(sectionItems) && sectionItems.length) {
        sectionItems.forEach((item, index) => {
          const flattenedEntry: Record<string, string> = {};

          Object.entries(item || {}).forEach(([key, value]) => {
            if (key === 'id') {
              return;
            }
            const formattedValue = formatFieldValue(value);
            if (formattedValue === '-') {
              return;
            }
            flattenedEntry[key] = formattedValue;
            sectionKeysSet.add(key);
          });

          if (!Object.keys(flattenedEntry).length) {
            return;
          }

          rows.push({
            id: (item as any)?.id ? String((item as any).id) : `${person.id}-${index}`,
            personId: person.id,
            name: person.name,
            rank: (person.rank || '-').trim(),
            policeNumber: String(person.policeNumber || '-'),
            department: person.subDepartment || person.department || '-',
            ...flattenedEntry,
          });
        });
      }
    });

    return {
      reportTableData: rows,
      reportSectionKeys: Array.from(sectionKeysSet),
    };
  }, [filteredPersonnel, selectedReportFieldKey]);

  const reportDynamicColumns = useMemo(
    () =>
      reportSectionKeys.map((key) => ({
        title: getFieldLabel(key),
        data: key,
        className: 'text-right whitespace-pre-wrap',
      })),
    [reportSectionKeys]
  );

  const reportTableColumns = useMemo(() => {
    const actionsColumn = baseTableColumns.find((column) => column.title === 'الإجراءات');
    const nonActionColumns = baseTableColumns.filter((column) => column.title !== 'الإجراءات');

    return actionsColumn
      ? [...nonActionColumns, ...reportDynamicColumns, actionsColumn]
      : [...baseTableColumns, ...reportDynamicColumns];
  }, [baseTableColumns, reportDynamicColumns]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const timeoutId = window.setTimeout(() => {
      const wrappers = Array.from(
        document.querySelectorAll<HTMLElement>('.custom-datatable-wrapper.reports-table')
      );
      if (!wrappers.length) {
        return;
      }

      const handleClick = (event: Event) => {
        const target = event.target as HTMLElement;
        const viewButton = target.closest<HTMLElement>('.reports-view-btn');
        const editButton = target.closest<HTMLElement>('.reports-edit-btn');
        const editName = target.closest<HTMLElement>('.reports-edit-name');

        if (viewButton?.dataset.personId) {
          router.visit(`/personnel/edit/${viewButton.dataset.personId}`);
          return;
        }

        if (editButton?.dataset.personId) {
          router.visit(`/personnel/edit/${editButton.dataset.personId}`);
          return;
        }

        if (editName?.dataset.personId) {
          const personId = editName.dataset.personId;
          if (personId) {
            router.visit(`/personnel/edit/${personId}`);
          }
        }
      };

      wrappers.forEach((wrapper) => wrapper.addEventListener('click', handleClick));
      cleanup = () => wrappers.forEach((wrapper) => wrapper.removeEventListener('click', handleClick));
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      if (cleanup) {
        cleanup();
      }
    };
  }, [personnelTableData, reportTableData]);

  const resetFilters = () => {
    setSelectedDepartment('');
    setSelectedRankCategory('');
    setSelectedSubRank('');
    setShowResults(false);
  };

  const handleExport = useCallback(() => {
    const dataToExport = activeTab === 'reports' ? reportTableData : personnelTableData;

    if (activeTab === 'reports') {
      if (!showResults) {
        toast.info('يرجى إنشاء التقرير أولًا قبل التصدير');
        return;
      }

      if (!dataToExport.length) {
        toast.info('لا توجد بيانات لتصديرها');
        return;
      }
    } else if (!dataToExport.length) {
      toast.info('لا توجد بيانات لتصديرها');
      return;
    }

    const baseFileName =
      activeTab === 'reports' && selectedReportCategoryLabel
        ? `تقرير_${selectedReportCategoryLabel.replace(/\s+/g, '-')}`
        : 'تقرير_الدرجات';

    exportToCsv(
      `${baseFileName}_${formatDateArabic(new Date()).replace(/\//g, '-')}.csv`,
      dataToExport
    );
  }, [activeTab, personnelTableData, reportTableData, selectedReportCategoryLabel, showResults]);

  const handleGenerateReport = () => {
    if (!selectedReportCategory) {
      toast.error('الرجاء اختيار قسم التقرير أولاً');
      return;
    }

    const chosenLabel = getCategoryLabel(selectedReportCategory);
    const categoryMeta = PERSONNEL_DATA_CATEGORIES.find((category: any) => category.value === selectedReportCategory);
    const fieldKey = categoryMeta?.field;

    let hasData = false;
    if (fieldKey) {
      hasData = filteredPersonnel.some((person) => {
        const sectionItems = (person as any)[fieldKey];
        return Array.isArray(sectionItems) && sectionItems.some((item) => {
          if (!item) return false;
          return Object.entries(item).some(([key, value]) => key !== 'id' && value !== null && value !== undefined && value !== '');
        });
      });
    }

    setShowResults(true);

    if (hasData) {
      toast.success(`تم تجهيز تقرير قسم ${chosenLabel}`);
    } else {
      toast.info(`لا توجد سجلات في قسم ${chosenLabel} وفق الفلاتر الحالية`);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <PageGradientHeader
          title="التقارير والاستعلامات"
          description="إنشاء تقارير وعمل استعلامات على البيانات"
        >
          <div className="flex w-full items-center justify-between gap-6">
            <div className="flex-1 text-right space-y-2">
              <h1 className="text-3xl text-white">التقارير والاستعلامات</h1>
              <p className="text-blue-100 dark:text-blue-200">إنشاء تقارير وعمل استعلامات على البيانات</p>
            </div>
            <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
              <FileText className="w-10 h-10 text-white" />
            </div>
          </div>
        </PageGradientHeader>

        <Tabs
          defaultValue="queries"
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as 'reports' | 'queries')}
          className="space-y-6"
          dir="rtl"
        >
          <TabsList className="w-full grid grid-cols-2 h-16 bg-slate-100 dark:bg-slate-900 rounded-xl p-2 mb-4">
            <TabsTrigger
              value="queries"
              className="flex items-center justify-center gap-2 flex-row-reverse text-base h-full rounded-lg transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md"
            >
              <Search className="w-4 h-4" />
              الاستعلامات
            </TabsTrigger>
            <TabsTrigger
              value="reports"
              className="flex items-center justify-center gap-2 flex-row-reverse text-base h-full rounded-lg transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md"
            >
              <FileText className="w-4 h-4" />
              التقارير
            </TabsTrigger>
          </TabsList>

          <TabsContent value="queries" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  فلاتر البحث
                </CardTitle>
                <div className="flex flex-wrap gap-2 justify-end">
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white gap-2"
                    onClick={handleExport}
                    disabled={!personnelTableData.length}
                  >
                    <Download className="w-4 h-4" />
                    أستخراج Excel
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>الدرجة</Label>
                    <ReactSelect
                      value={selectedRankCategory}
                      onChange={(value: string) => setSelectedRankCategory(value)}
                      options={rankCategoryOptions}
                      placeholder="اختر الفئة"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الدرجة الفرعية</Label>
                    <ReactSelect
                      value={selectedSubRank}
                      onChange={(value: string) => setSelectedSubRank(value)}
                      options={subRankOptions}
                      placeholder="اختر الدرجة الفرعية"
                      isDisabled={!selectedRankCategory}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الجهة الفرعية</Label>
                    <ReactSelect
                      value={selectedDepartment}
                      onChange={(value: string) => setSelectedDepartment(value)}
                      options={departmentOptions}
                      placeholder="اختر الجهة الفرعية"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={resetFilters}
                    >
                      إعادة تعيين
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>نتائج البحث</span>
                  <Badge variant="secondary">{personnelTableData.length} فرد</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {personnelTableData.length > 0 ? (
                  <CustomDataTable
                    columns={baseTableColumns}
                    data={personnelTableData}
                    className="reports-table"
                    pageLength={10}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 py-12 text-center text-muted-foreground">
                    <Search className="w-10 h-10" />
                    <p>قم بتحديث الفلاتر لعرض النتائج المتاحة.</p>
                    <p className="text-xs text-slate-400">يتم تحديث النتائج مباشرة بدون الحاجة لإنشاء تقرير.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  فلاتر البحث
                </CardTitle>
                <div className="flex flex-wrap gap-2 justify-end">
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
                    onClick={handleGenerateReport}
                  >
                    <FileText className="w-4 h-4" />
                    إنشاء التقرير
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white gap-2"
                    onClick={handleExport}
                    disabled={!showResults || !reportTableData.length}
                  >
                    <Download className="w-4 h-4" />
                    أستخراج Excel
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>الدرجة</Label>
                    <ReactSelect
                      value={selectedRankCategory}
                      onChange={(value: string) => setSelectedRankCategory(value)}
                      options={rankCategoryOptions}
                      placeholder="اختر الفئة"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الدرجة الفرعية</Label>
                    <ReactSelect
                      value={selectedSubRank}
                      onChange={(value: string) => setSelectedSubRank(value)}
                      options={subRankOptions}
                      placeholder="اختر الدرجة الفرعية"
                      isDisabled={!selectedRankCategory}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الجهة الفرعية</Label>
                    <ReactSelect
                      value={selectedDepartment}
                      onChange={(value: string) => setSelectedDepartment(value)}
                      options={departmentOptions}
                      placeholder="اختر الجهة الفرعية"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={resetFilters}
                    >
                      إعادة تعيين
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="space-y-1 min-w-[220px]">
                      <Label className="text-sm font-semibold text-slate-700">قسم التقرير</Label>
                      <p className="text-xs text-slate-500">اختر الجهة الذي تريد تضمينه في التقرير</p>
                    </div>
                    <div className="flex-1 min-w-[280px]">
                      <ReactSelect
                        className="w-full"
                        value={selectedReportCategory}
                        onChange={(value: string) => setSelectedReportCategory(value)}
                        options={categoryOptions}
                        placeholder="اختر الجهة المطلوب"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>نتائج البحث</span>
                  <Badge variant="secondary">{reportTableData.length} سجل</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {showResults ? (
                  reportTableData.length > 0 ? (
                    <CustomDataTable
                      key={selectedReportCategory || 'reports-default'}
                      columns={reportTableColumns}
                      data={reportTableData}
                      className="reports-table"
                      pageLength={10}
                    />
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      لا توجد سجلات مطابقة
                    </p>
                  )
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 py-12 text-center text-muted-foreground">
                    <FileText className="w-10 h-10" />
                    <p>ابدأ بتحديد المعايير وأضغط "إنشاء التقرير" لعرض النتائج.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>


    </>
  );
}

// صفحة الإعدادات
export function SettingsPage() {
  const { auth } = usePage<SharedData>().props;
  const user = auth.user;

  if (user?.role !== 'officer') {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">ليس لديك صلاحية الوصول لهذه الصفحة</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1>الإعدادات</h1>
        <p className="text-muted-foreground mt-1">إدارة إعدادات النظام</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* إدارة المستخدمين */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              إدارة المستخدمين
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              عرض وإضافة وحذف المستخدمين وتعديل صلاحياتهم
            </p>
            <Button variant="outline" className="w-full">
              <Users className="w-4 h-4 ml-2" />
              إدارة المستخدمين
            </Button>
          </CardContent>
        </Card>

        {/* النسخ الاحتياطي */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              النسخ الاحتياطي
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              إنشاء نسخة احتياطية من البيانات يومياً بشكل تلقائي
            </p>
            <Button variant="outline" className="w-full">
              <FileText className="w-4 h-4 ml-2" />
              عمل نسخة احتياطية
            </Button>
          </CardContent>
        </Card>

        {/* إضافة بيانات */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              إضافة بيانات
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              إضافة جهات فرعية جديدة أو أعمال مسندة
            </p>
            <div className="space-y-2">
              <Input placeholder="إضافة جهة فرعية جديدة" dir="rtl" />
              <Button variant="outline" className="w-full">
                <Plus className="w-4 h-4 ml-2" />
                إضافة
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
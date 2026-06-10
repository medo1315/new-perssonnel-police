import { useState, useEffect, useMemo, useRef } from 'react';
import { usePage, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Eye, Download } from 'lucide-react';
import { ReactSelect } from '../../../components/ui/react-select-wrapper';
import { CustomDataTable } from '@/components/ui/data-table';
import { AttachmentsDialog } from './AttachmentsDialog';
import { AddAttachmentDialog, FileWithDescription } from './AddAttachmentDialog';
import { toast } from 'sonner';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { toArabicNumerals } from '@/lib/utils';
import { route } from 'ziggy-js';
import { RECORD_TYPES, PersonnelRecord, RecordAttachment } from '@/types/records.types';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';
import { PageGradientHeader } from '@/components/PageGradientHeader';

// Utility function for Arabic text search
const arabicIncludes = (text: string, query: string): boolean => {
  if (!text || !query) return false;
  return text.toLowerCase().includes(query.toLowerCase());
};
// RECORD_TYPES now imported from @/types/records.types

interface Person {
  id: string;
  name: string;
  rank: string;
  policeNumber: string;
}

interface AllRecordsPageProps {
  personnel?: Person[];
}

export default function AllRecordsPage({ }: AllRecordsPageProps) {
  const { can } = usePermissions();
  const { props } = usePage();
  const tableRef = useRef<any>(null);
  const searchRef = useRef<string>('');
  const [personnelRecords, setPersonnelRecords] = useState<Record<string, PersonnelRecord[]>>({});
  const [selectedRecordType, setSelectedRecordType] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<PersonnelRecord | null>(null);
  const [attachmentsDialogOpen, setAttachmentsDialogOpen] = useState(false);
  const [addAttachmentDialogOpen, setAddAttachmentDialogOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Check if we have a specific person from URL params
  const urlPersonId = (props as any)?.person || null;
  const urlPersonName = (props as any)?.name || null;

  // Auto-select the person if coming from RecordsTab
  useEffect(() => {
    if (urlPersonId && urlPersonName) {
      setSearchQuery(decodeURIComponent(urlPersonName));
    }
  }, [urlPersonId, urlPersonName]);

  // Keep searchRef in sync
  useEffect(() => {
    searchRef.current = searchQuery;
  }, [searchQuery]);

  // Helper function to get records for a person
  const getPersonnelRecords = (personId: string): PersonnelRecord[] => {
    return personnelRecords[personId] || [];
  };

  // Helper function to add a record for a person
  const addRecord = (personId: string, record: PersonnelRecord) => {
    setPersonnelRecords(prev => ({
      ...prev,
      [personId]: [...(prev[personId] || []), record]
    }));
  };

  // Helper function to add an attachment to a record
  const addAttachment = (personId: string, recordId: string, attachment: Omit<RecordAttachment, 'id' | 'created_at'>) => {
    setPersonnelRecords(prev => ({
      ...prev,
      [personId]: prev[personId]?.map(record => {
        if (record.id === recordId) {
          return {
            ...record,
            attachments: [...record.attachments, {
              ...attachment,
              id: Date.now(),
              created_at: new Date().toISOString()
            }]
          };
        }
        return record;
      }) || []
    }));
  };

  // Helper function to remove an attachment from a record
  const removeAttachment = (personId: string, recordId: string, attachmentId: number) => {
    setPersonnelRecords(prev => ({
      ...prev,
      [personId]: prev[personId]?.map(record => {
        if (record.id === recordId) {
          return {
            ...record,
            attachments: record.attachments.filter((a: RecordAttachment) => a.id !== attachmentId)
          };
        }
        return record;
      }) || []
    }));
  };


  const getRecordTypeInfo = (recordType: string) => {
    return RECORD_TYPES.find(type => type.id === recordType) || { name: recordType };
  };



  const getRecordTypeColor = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      red: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      green: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      teal: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
      pink: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
      gray: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
      yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      indigo: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
      amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
      cyan: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200'
    };
    return colorMap[color] || colorMap.gray;
  };

  // Reload table when record type changes
  useEffect(() => {
    if (selectedRecordType && tableRef.current?.table) {
      tableRef.current.table().ajax.reload();
    }
  }, [selectedRecordType]);

  // Handle table button clicks - using document delegation for DataTables compatibility
  useEffect(() => {
    const handleTableButtonClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Handle name click
      const nameSpan = target.closest('[data-action="view-name"]');
      if (nameSpan) {
        const personId = nameSpan.getAttribute('data-person-id');
        if (personId) {
          router.visit(route('personnel.view', personId));
        }
        return;
      }

      const button = target.closest('button.action-btn');
      if (!button) return;

      // Check if this button is within our table
      const tableWrapper = button.closest('.custom-datatable-wrapper');
      if (!tableWrapper) return;

      e.preventDefault();
      e.stopPropagation();

      const containerDiv = button.closest('[data-person-id]') as HTMLElement;
      if (!containerDiv) return;

      // Get person data from data attributes
      const personId = containerDiv.getAttribute('data-person-id');
      const personName = containerDiv.getAttribute('data-person-name');
      const personRank = containerDiv.getAttribute('data-person-rank');
      const personPoliceNumber = containerDiv.getAttribute('data-person-police-number');

      if (!personId || !personName) return;

      // Create person object from data attributes
      const person = {
        id: personId,
        name: personName,
        rank: personRank || '',
        policeNumber: personPoliceNumber || '',
      };

      // Get record type info
      const recordType = RECORD_TYPES.find(t => t.id === selectedRecordType);

      // Create record for this person
      const record: PersonnelRecord = {
        id: `${person.id}-${selectedRecordType}-0`,
        recordType: selectedRecordType,
        recordName: recordType?.name || selectedRecordType,
        description: `${recordType?.name || selectedRecordType} للفرد ${person.name}`,
        attachments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (button.classList.contains('view-attachments-btn')) {
        handleViewAttachments(person, record);
      } else if (button.classList.contains('add-attachment-btn')) {
        handleAddAttachment(person, record);
      }
    };

    // Use document-level event delegation for DataTables compatibility
    document.addEventListener('click', handleTableButtonClick);
    return () => {
      document.removeEventListener('click', handleTableButtonClick);
    };
  }, [selectedRecordType]);

  const handleViewAttachments = (person: any, record: PersonnelRecord) => {
    setSelectedRecord({
      ...record,
      id: `${person.id}-${record.recordType}`,
      createdAt: new Date().toISOString(),
      updatedAt: record.updatedAt
    });
    setAttachmentsDialogOpen(true);
  };

  const handleAddAttachment = (person: any, record: PersonnelRecord) => {
    setSelectedRecord({
      ...record,
      id: `${person.id}-${record.recordType}`,
      createdAt: new Date().toISOString(),
      updatedAt: record.updatedAt
    });
    setAddAttachmentDialogOpen(true);
  };

  const handleFileUpload = (files: FileWithDescription[], _recordType?: string) => {
    if (!selectedRecord) return;

    // Extract personId from the selectedRecord.id
    const personId = selectedRecord.id.split('-')[0];

    files.forEach(({ file, description }) => {
      const attachment: Omit<RecordAttachment, 'id' | 'created_at'> = {
        file_name: file.name,
        file_type: file.type || 'unknown',
        file_size: file.size,
        added_by: urlPersonName || 'System',
        compressed_size: 0,
        is_compressed: 'false'
      };

      addAttachment(personId, selectedRecord.id, attachment);
    });

    toast.success(`تم إضافة ${files.length} ملف بنجاح`);
  };

  const handleRemoveAttachment = (attachmentId: number) => {
    if (!selectedRecord) return;

    const personId = selectedRecord.id.split('-')[0];
    removeAttachment(personId, selectedRecord.id, attachmentId);
    toast.success('تم حذف الملف بنجاح');
  };

  const handleExportPdf = async () => {
    if (isExporting) return;

    setIsExporting(true);
    const toastId = toast.loading('جاري تجهيز ملف PDF المجمع... قد يستغرق ذلك وقتاً حسب عدد وحجم المرفقات');

    try {
      const params = new URLSearchParams();
      if (selectedRecordType) params.append('record_type', selectedRecordType);
      if (searchQuery) params.append('search', searchQuery);

      const url = route('person-records.export-pdf') + '?' + params.toString();

      const response = await fetch(url);
      if (!response.ok) throw new Error('فشل توليد الملف');

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `records-export-${new Date().getTime()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);

      toast.success('تم تحميل الملف بنجاح', { id: toastId });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('حدث خطأ أثناء تصدير الملف. يرجى المحاولة مرة أخرى', { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };


  if (!can('view-person-records')) {
    return (
      <DashboardLayout>
        <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
          <div className="text-center space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض سجلات الأفراد</h2>
            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto space-y-6 p-6" dir="ltr" style={{ textAlign: 'left' }}>
        {/* Header */}
        <PageGradientHeader
            title={urlPersonId ? 'سجلات الفرد' : 'إدارة السجلات'}
            description="إدارة وعرض جميع السجلات والدفاتر والمرفقات الخاصة بالأفراد"
            className="mb-6"
            pageInfo={{
                title: 'إدارة السجلات والدفاتر',
                description: 'تستخدم هذه الصفحة لإدارة واستعراض تمامی السجلات (مثل العلاوات، التنقلات، الأجازات) والمرفقات التابعة لكل فرد.',
                sections: [
                    {
                        title: 'طريقة العرض والبحث',
                        items: [
                            'اختر نوع الملف: يجب اختيار نوع الدفتر أو السجل من القائمة المنسدلة أولاً لعرض الأفراد المندرجين تحته.',
                            'البحث المخصص: يمكنك البحث بالاسم أو رقم الشرطة ضمن نوع السجل المحدد لتضييق النتائج.'
                        ]
                    },
                    {
                        title: 'التعامل مع المرفقات',
                        items: [
                            'عرض المرفقات: اضغط على زر "عرض" للاطلاع على جميع الملفات المرفقة (مثل الصور أو الـ PDF) للفرد في هذا السجل.',
                            'إضافة مرفق: اضغط على "إضافة" لرفع ملفات جديدة للسجل المحدد، حيث يمكنك اختيار أكثر من ملف وإضافة وصف لكل منها.'
                        ]
                    },
                    {
                        title: 'التصدير والطباعة',
                        items: [
                            'إستخراج PDF: يقوم بتوليد ملف PDF مجمع يحتوي على جميع المرفقات لجميع الأفراد في السجل المحدد (حسب البحث الحالي).'
                        ]
                    }
                ],
                tips: [
                    'يمكنك النقر على اسم أي فرد في الجدول للانتقال إلى صفحته الشخصية لمعاينة بياناته بشكل كامل.'
                ]
            }}
        >
          {urlPersonId && (
              <div className="mt-3">
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 py-1.5 px-3 text-sm">
                      {decodeURIComponent(urlPersonName || '')}
                  </Badge>
              </div>
          )}
        </PageGradientHeader>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6" style={{ flexDirection: 'column' }}>
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-4" style={{ flexDirection: 'row' }}>
            {/* Record Type Selector */}
            <div className="flex-1 lg:max-w-xs">
              <ReactSelect
                options={RECORD_TYPES.map((type) => ({ value: type.id, label: type.name }))}
                value={selectedRecordType}
                onChange={(value: string) => setSelectedRecordType(value)}
                placeholder="اختر نوع الملف..."
                className="text-base text-left"
              />
            </div>

            {/* Search Bar */}
            <div className="flex-1">
              <Input
                type="text"
                placeholder="ابحث بالاسم، الدرجة، أو رقم الشرطة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 text-base text-left dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-400"
              />
            </div>

            {/* Clear Filters */}
            {(selectedRecordType || searchQuery) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedRecordType('');
                  setSearchQuery('');
                }}
                className="h-11 text-base dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                مسح الكل
              </Button>
            )}

            {/* Export Button */}
            {can('export-data') && (
              <Button
                className="bg-green-600 hover:bg-green-700 gap-2 h-11 text-base dark:bg-green-700 dark:hover:bg-green-800 text-white disabled:opacity-50"
                onClick={handleExportPdf}
                disabled={isExporting}
              >
                {isExporting ? <span className="animate-pulse">جاري الاستخراج...</span> : <span>إستخراج PDF</span>}
                <Download className={`w-4 h-4 ${isExporting ? 'animate-bounce' : ''}`} />
              </Button>
            )}
          </div>
        </div>


        {/* No Record Type Selected */}
        {!selectedRecordType && (
          <div className="flex justify-center pt-24 min-h-screen">
            <Card className="text-center py-16 w-full max-w-2xl border-dashed bg-slate-50/50 dark:bg-slate-800/30">
              <CardContent>
                <div className="text-slate-500 dark:text-slate-400 flex flex-col items-center text-center">
                  <div className="text-7xl mb-6">📁</div>

                  <h3 className="text-2xl font-bold mb-4 text-slate-700 dark:text-slate-200">
                    اختر نوع الملف
                  </h3>

                  <p className="text-lg max-w-md leading-relaxed">
                    يرجى اختيار نوع الملف من القائمة المنسدلة أعلاه لعرض الأفراد المندرجين وتحت هذا الملف وإدارة مرفقاتهم
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

        )}

        {/* Personnel Records Table */}
        {selectedRecordType && (
          <Card className="shadow-lg dark:bg-slate-800 dark:border-slate-700">
            <CardHeader className="bg-gray-50 dark:bg-slate-700 border-b dark:border-slate-600">
              <CardTitle className="flex items-center space-x-3 space-x text-xl dark:text-slate-100">
                <span>👥</span>
                <span>الأفراد الذين لديهم ملف {getRecordTypeInfo(selectedRecordType).name}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 dark:bg-slate-800">
              <div className="custom-datatable-wrapper rounded-xl overflow-hidden shadow-lg">
                <CustomDataTable
                  ref={tableRef}
                  className="display"
                  columns={[
                    {
                      title: 'الفرد',
                      data: 'name',
                      className: 'min-w-[180px]',
                      render: (_data: any, _type: any, row: any) => {
                        return `
                          <div class="flex items-center space-x-3">
                            <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">
                              ${row.name}
                            </span>
                          </div>
                        `;
                      },
                      orderable: true,
                    },
                    {
                      title: 'الدرجة',
                      data: 'rank',
                      className: 'min-w-[100px]',
                      render: (data: any) => {
                        return `<span class="text-blue-800 dark:text-blue-300 font-bold">${data}</span>`;
                      },
                      orderable: true,
                    },
                    {
                      title: 'رقم الشرطة',
                      data: 'police_number',
                      className: 'min-w-[100px]',
                      render: (data: any) => {
                        return `<span class="font-mono text-slate-700 dark:text-white font-bold">${toArabicNumerals(data)}</span>`;
                      },
                      orderable: true,
                    },
                    {
                      title: 'الجهة',
                      data: 'sub_department',
                      className: 'min-w-[150px]',
                      render: (data: any) => {
                        return `<span class="text-slate-700 dark:text-white font-bold">${data || '-'}</span>`;
                      },
                      orderable: true,
                    },
                    {
                      title: 'المحافظة',
                      data: 'governorate',
                      className: 'min-w-[100px]',
                      render: (data: any) => {
                        return `<span class="text-slate-600 dark:text-white font-bold">${data || '-'}</span>`;
                      },
                      orderable: true,
                    },
                    {
                      title: 'عدد المرفقات',
                      data: 'records_count',
                      className: 'min-w-[80px] text-center',
                      render: (data: any) => {
                        const count = data || 0;
                        const bgColor = count > 0
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
                        return `<span class="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-sm font-bold ${bgColor}">${toArabicNumerals(count)}</span>`;
                      },
                      orderable: true,
                    },
                    {
                      title: 'إجراءات',
                      data: 'id' as any,
                      className: 'min-w-[150px] text-center',
                      render: (_data: any, _type: any, row: any) => {
                        return `
                          <div class="flex gap-2 justify-center" data-person-id="${row.id}" data-person-name="${row.name}" data-person-rank="${row.rank}" data-person-police-number="${row.police_number}">
                            ${can('view-attachments') ? `
                            <button type="button" class="action-btn view-attachments-btn justify-center whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive h-8 rounded-md px-3 has-[>svg]:px-2.5 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 dark:bg-blue-700 dark:hover:bg-blue-800" title="عرض المرفقات" style="cursor: pointer;">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye w-4 h-4" style="pointer-events: none;">
                                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>
                                <circle cx="12" cy="12" r="3"></circle>
                              </svg>
                              عرض
                            </button>` : ''}
                            ${can('add-person-records') ? `
                            <button type="button" class="action-btn add-attachment-btn justify-center whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive border-2 border-gray-400 bg-background text-foreground hover:text-accent-foreground h-8 rounded-md px-3 has-[>svg]:px-2.5 flex items-center gap-2 hover:bg-green-50 hover:border-green-300 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-600" title="إضافة مرفق" style="cursor: pointer;">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus w-4 h-4" style="pointer-events: none;">
                                <path d="M5 12h14"></path>
                                <path d="M12 5v14"></path>
                              </svg>
                              إضافة
                            </button>` : ''}
                          </div>
                        `;
                      },
                      orderable: false,
                      searchable: false,
                    },
                  ]}
                  ajax={{
                    url: route('person-records.all'),
                    type: 'GET',
                    data: (d: any) => {
                      d.record_type = selectedRecordType;
                      return d;
                    },
                  } as any}
                  options={{
                    processing: true,
                    serverSide: true,
                    pageLength: 25,
                    scrollX: true,
                    autoWidth: false,
                    searching: true,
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
                        if (td.querySelector('.action-btn')) return;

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
                  } as any}
                  search={searchQuery}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Attachments Dialog */}
        <AttachmentsDialog
          open={attachmentsDialogOpen}
          onClose={() => setAttachmentsDialogOpen(false)}
          personnelId={selectedRecord?.id?.split('-')[0] || ''}
          recordName={selectedRecord?.recordName || ''}
          recordType={selectedRecord?.recordType || ''}
          onRefresh={() => {
            if (tableRef.current) {
              const api = tableRef.current.getApi?.() || tableRef.current.dt?.() || tableRef.current.api?.();
              if (api) {
                api.ajax.reload(null, false);
              }
            }
          }}
        />

        {/* Add Attachment Dialog */}
        <AddAttachmentDialog
          open={addAttachmentDialogOpen}
          onClose={() => setAddAttachmentDialogOpen(false)}
          onAdd={handleFileUpload}
          recordName={selectedRecord?.recordName || ''}
          selectedRecordType={selectedRecordType}
          personnelId={selectedRecord?.id?.split('-')[0]}
          onRefresh={() => {
            if (tableRef.current) {
              const api = tableRef.current.getApi?.() || tableRef.current.dt?.() || tableRef.current.api?.();
              if (api) {
                api.ajax.reload(null, false);
              }
            }
          }}
        />
      </div>
    </DashboardLayout>
  );
}

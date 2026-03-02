import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { FileText, Plus, Eye, FolderOpen } from 'lucide-react';
import { toast } from 'sonner';
import { AttachmentsDialog } from './AttachmentsDialog';
import { AddAttachmentDialog, FileWithDescription } from './AddAttachmentDialog';
import type { PersonnelRecord, RecordAttachment } from '@/types/records.types';
import { toArabicNumerals } from '@/lib/utils';
import { route } from 'ziggy-js';
import { router } from '@inertiajs/react';

interface RecordsTabProps {
  personId: string;
  personName: string;
  personRank: string;
  personPoliceNumber: string;
  appointmentDate: string;
  personSubDepartment?: string;
  birthDate?: string;
}

export function RecordsTab({
  personId,
  personName,
  personRank,
  personPoliceNumber,
  appointmentDate,
  personSubDepartment,
  birthDate
}: RecordsTabProps) {
  const [records, setRecords] = useState<PersonnelRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<PersonnelRecord | null>(null);
  const [attachmentsDialogOpen, setAttachmentsDialogOpen] = useState(false);
  const [addAttachmentDialogOpen, setAddAttachmentDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch records
  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      // Assuming there's an endpoint to get records for a person
      const response = await fetch(route('personnel.records', personId));
      const data = await response.json();
      if (data.success) {
        setRecords(data.records || []);
      }
    } catch (error) {
      console.error('Failed to fetch records:', error);
    } finally {
      setLoading(false);
    }
  }, [personId]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  // No longer needed: initializePersonnelRecords

  const handleViewAttachments = (record: PersonnelRecord) => {
    setSelectedRecord(record);
    setAttachmentsDialogOpen(true);
  };

  const handleAddAttachment = (record: PersonnelRecord) => {
    setSelectedRecord(record);
    setAddAttachmentDialogOpen(true);
  };

  const handleFileUpload = (_files: FileWithDescription[], _recordType?: string) => {
    fetchRecords();
    toast.success('تم إضافة الملف بنجاح');
  };

  const handleRemoveAttachment = (_attachmentId: string) => {
    fetchRecords();
    toast.success('تم حذف الملف بنجاح');
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('ar-EG-u-nu-arab');
  };

  return (
    <div className="space-y-8">
      {/* Personnel Info Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800 shadow-lg">
        <CardContent className="p-8">
          <div className="flex items-center space-x-6 space-x-reverse">
            <Avatar className="w-20 h-20 border-4 border-white shadow-lg">
              <AvatarImage src="" alt={personName} />
              <AvatarFallback className="text-xl bg-blue-600 text-white">
                {personName?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <h3 className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-4">
                {personName}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm">
                <div className="flex items-center space-x-3 space-x-reverse bg-white/50 dark:bg-white/10 rounded-lg p-3">
                  <span className="font-medium text-blue-700 dark:text-blue-300">الدرجة:</span>
                  <span className="text-blue-900 dark:text-blue-100 font-semibold">{personRank}</span>
                </div>
                <div className="flex items-center space-x-3 space-x-reverse bg-white/50 dark:bg-white/10 rounded-lg p-3">
                  <span className="font-medium text-blue-700 dark:text-blue-300">رقم الشرطة:</span>
                  <span className="text-blue-900 dark:text-blue-100 font-semibold font-mono">{toArabicNumerals(personPoliceNumber)}</span>
                </div>
                <div className="flex items-center space-x-3 space-x-reverse bg-white/50 dark:bg-white/10 rounded-lg p-3">
                  <span className="font-medium text-blue-700 dark:text-blue-300">الجهة الفرعية:</span>
                  <span className="text-blue-900 dark:text-blue-100 font-semibold">{personSubDepartment || '-'}</span>
                </div>
                <div className="flex items-center space-x-3 space-x-reverse bg-white/50 dark:bg-white/10 rounded-lg p-3">
                  <span className="font-medium text-blue-700 dark:text-blue-300">تاريخ الميلاد:</span>
                  <span className="text-blue-900 dark:text-blue-100 font-semibold">{formatDate(birthDate)}</span>
                </div>
                <div className="flex items-center space-x-3 space-x-reverse bg-white/50 dark:bg-white/10 rounded-lg p-3">
                  <span className="font-medium text-blue-700 dark:text-blue-300">تاريخ التعيين:</span>
                  <span className="text-blue-900 dark:text-blue-100 font-semibold">{formatDate(appointmentDate)}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Records Table */}
      <Card className="shadow-lg">
        <CardHeader className="bg-gray-50 dark:bg-gray-800 border-b">
          <CardTitle className="flex items-center space-x-3 space-x-reverse text-xl">
            <FolderOpen className="w-6 h-6 text-blue-600" />
            <span>سجلات الفرد</span>
            <Badge variant="outline" className="mr-auto font-mono font-semibold">
              {toArabicNumerals(records.length)} {records.length === 1 ? 'سجل' : 'سجلات'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                  <th className="text-right p-4 font-semibold text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800">
                    اسم السجل
                  </th>
                  <th className="text-center p-4 font-semibold text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800">
                    عدد المرفقات
                  </th>
                  <th className="text-center p-4 font-semibold text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800">
                    آخر تحديث
                  </th>
                  <th className="text-center p-4 font-semibold text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500">جاري التحميل...</td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500">لا توجد سجلات حالياً</td>
                  </tr>
                ) : records.map((record: PersonnelRecord, index: number) => (
                  <tr key={record.id} className={`border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                    <td className="p-4">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="font-medium text-gray-900 dark:text-gray-100">{record.recordName}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <Badge
                        variant={record.attachments.length > 0 ? "default" : "secondary"}
                        className={`min-w-[60px] font-mono font-semibold ${record.attachments.length > 0 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                      >
                        {toArabicNumerals(record.attachments.length)}
                      </Badge>
                    </td>
                    <td className="p-4 text-center text-sm text-gray-600 dark:text-gray-400 font-mono">
                      {formatDate(record.updatedAt)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center space-x-3 space-x-reverse">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewAttachments(record)}
                          className="flex items-center space-x-2 space-x-reverse hover:bg-blue-50 hover:border-blue-300"
                        >
                          <Eye className="w-4 h-4" />
                          <span>عرض</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddAttachment(record)}
                          className="flex items-center space-x-2 space-x-reverse hover:bg-green-50 hover:border-green-300"
                        >
                          <Plus className="w-4 h-4" />
                          <span>إضافة</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Attachments Dialog */}
      <AttachmentsDialog
        open={attachmentsDialogOpen}
        onClose={() => setAttachmentsDialogOpen(false)}
        personnelId={personId}
        recordName={selectedRecord?.recordName || ''}
        recordType={selectedRecord?.recordType || ''}
        onRefresh={fetchRecords}
      />

      {/* Add Attachment Dialog */}
      <AddAttachmentDialog
        open={addAttachmentDialogOpen}
        onClose={() => setAddAttachmentDialogOpen(false)}
        onAdd={handleFileUpload}
        recordName={selectedRecord?.recordName || ''}
        personnelId={personId}
        selectedRecordType={selectedRecord?.recordType}
        onRefresh={fetchRecords}
      />
    </div>
  );
}

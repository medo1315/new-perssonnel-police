import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Download, Trash2, Eye, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { route } from 'ziggy-js';
import { AddAttachmentDialog } from './AddAttachmentDialog';
import { toArabicNumerals } from '@/lib/utils';

import { RecordAttachment } from '@/types/records.types';

interface AttachmentsDialogProps {
  open: boolean;
  onClose: () => void;
  personnelId: string;
  recordName: string;
  recordType: string;
  onRefresh?: () => void;
}

export function AttachmentsDialog({
  open,
  onClose,
  personnelId,
  recordName,
  recordType,
  onRefresh
}: AttachmentsDialogProps) {
  const [attachments, setAttachments] = useState<RecordAttachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  // Fetch attachments when dialog opens
  useEffect(() => {
    if (open && personnelId && recordType) {
      fetchAttachments();
    }
  }, [open, personnelId, recordType]);

  const fetchAttachments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(route('person-records.attachments'), {
        params: {
          personnel_id: personnelId,
          record_type: recordType,
        }
      });
      setAttachments(response.data.attachments || []);
    } catch (error) {
      console.error('Failed to fetch attachments:', error);
      toast.error('فشل في تحميل المرفقات');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (attachmentId: number) => {
    const url = route('person-records.attachment.view', { id: attachmentId });
    window.open(url, '_blank');
  };

  const handleDownload = (attachmentId: number, fileName: string) => {
    const url = route('person-records.attachment.download', { id: attachmentId });
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (attachmentId: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المرفق؟')) return;

    try {
      await axios.delete(route('person-records.attachment.delete', { id: attachmentId }));
      setAttachments(prev => prev.filter(a => a.id !== attachmentId));
      onRefresh?.();
      toast.success('تم حذف المرفق بنجاح');
    } catch (error) {
      console.error('Failed to delete attachment:', error);
      toast.error('فشل في حذف المرفق');
    }
  };

  const handleAddSuccess = () => {
    setAddDialogOpen(false);
    fetchAttachments(); // Refresh the list
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return toArabicNumerals(0) + ' B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return toArabicNumerals(parseFloat((bytes / Math.pow(k, i)).toFixed(2))) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG-u-nu-arab', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getFileExtension = (mimeType: string, fileName: string): string => {
    // First try to get extension from filename
    const fileExt = fileName.split('.').pop()?.toUpperCase();
    if (fileExt && fileExt.length <= 5) return fileExt;

    // MIME type to extension mapping
    const mimeMap: Record<string, string> = {
      // Documents
      'application/pdf': 'PDF',
      'application/msword': 'DOC',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
      'application/vnd.ms-excel': 'XLS',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
      'application/vnd.ms-powerpoint': 'PPT',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
      'text/plain': 'TXT',
      'text/html': 'HTML',
      'text/css': 'CSS',
      'text/csv': 'CSV',
      'application/json': 'JSON',
      'application/xml': 'XML',
      'application/rtf': 'RTF',
      // Images
      'image/jpeg': 'JPG',
      'image/png': 'PNG',
      'image/gif': 'GIF',
      'image/webp': 'WEBP',
      'image/svg+xml': 'SVG',
      'image/bmp': 'BMP',
      'image/tiff': 'TIFF',
      // Audio
      'audio/mpeg': 'MP3',
      'audio/wav': 'WAV',
      'audio/ogg': 'OGG',
      'audio/aac': 'AAC',
      // Video
      'video/mp4': 'MP4',
      'video/mpeg': 'MPEG',
      'video/webm': 'WEBM',
      'video/quicktime': 'MOV',
      'video/x-msvideo': 'AVI',
      // Archives
      'application/zip': 'ZIP',
      'application/x-rar-compressed': 'RAR',
      'application/x-7z-compressed': '7Z',
      'application/gzip': 'GZ',
      'application/x-tar': 'TAR',
    };

    return mimeMap[mimeType.toLowerCase()] || mimeType.split('/').pop()?.toUpperCase() || 'FILE';
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="w-fit min-w-[50vw] max-w-[98vw] sm:max-w-[98vw] h-auto max-h-[90vh] overflow-y-auto overflow-x-hidden p-6 md:p-8">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl">
                المرفقات - {recordName}
              </DialogTitle>
              <Button onClick={() => setAddDialogOpen(true)} className="mr-4">
                <Plus className="w-4 h-4 ml-2" />
                إضافة مرفق
              </Button>
            </div>
          </DialogHeader>

          <div className="space-y-6">
            {/* Attachments List */}
            <div className="space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                  <span className="mr-2 text-gray-500">جاري التحميل...</span>
                </div>
              ) : attachments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>لا توجد مرفقات حالياً</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setAddDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة مرفق جديد
                  </Button>
                </div>
              ) : (
                attachments.map((attachment, index) => (
                  <Card key={attachment.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-lg font-bold text-gray-400 w-6 text-center font-mono">
                            {toArabicNumerals(index + 1)}
                          </span>
                          <div
                            className={`w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center ${['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(attachment.file_type) ? 'cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-900/40 transition-colors' : ''
                              }`}
                            onClick={() => {
                              if (['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(attachment.file_type)) {
                                handleView(attachment.id);
                              }
                            }}
                          >
                            {['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(attachment.file_type) ? (
                              <Eye className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            ) : (
                              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                              {attachment.file_name}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <Badge variant="secondary" className="text-xs">
                                {getFileExtension(attachment.file_type, attachment.file_name)}
                              </Badge>
                              <span className="text-sm text-gray-500 font-mono font-semibold">
                                {formatFileSize(attachment.file_size)}
                              </span>
                              {attachment.is_compressed === 'true' && (
                                <Badge variant="outline" className="text-xs text-green-600 font-mono font-semibold">
                                  مضغوط → {formatFileSize(attachment.compressed_size)}
                                </Badge>
                              )}
                              <span className="text-sm text-gray-400 font-mono">
                                {formatDate(attachment.created_at)}
                              </span>
                              {attachment.added_by && (
                                <Badge variant="outline" className="text-xs text-blue-600 border-blue-200">
                                  أضيف بواسطة: {attachment.added_by}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleView(attachment.id)}
                            title="معاينة"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownload(attachment.id, attachment.file_name)}
                            title="تحميل"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(attachment.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Attachment Dialog */}
      <AddAttachmentDialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        onAdd={handleAddSuccess}
        recordName={recordName}
        personnelId={personnelId}
        selectedRecordType={recordType}
      />
    </>
  );
}

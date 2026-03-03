import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ReactSelect } from '../../../components/ui/react-select-wrapper';
import axios from 'axios';
import { route } from 'ziggy-js';
import { ScannerButton } from '@/components/ScannerButton';
import { toArabicNumerals } from '@/lib/utils';

import { RECORD_TYPES } from '@/types/records.types';

export interface FileWithDescription {
  file: File;
  description: string;
}

interface AddAttachmentDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (files: FileWithDescription[], recordType?: string) => void;
  recordName: string;
  selectedRecordType?: string;
  personnelId?: string;
  onRefresh?: () => void;
}

export function AddAttachmentDialog({
  open,
  onClose,
  onAdd,
  recordName,
  selectedRecordType: initialRecordType,
  personnelId,
  onRefresh
}: AddAttachmentDialogProps) {
  const [selectedFiles, setSelectedFiles] = useState<FileWithDescription[]>([]);
  const [recordType, setRecordType] = useState<string>(initialRecordType || '');
  const [isLoading, setIsLoading] = useState(false);

  // Update record type when prop changes
  useEffect(() => {
    if (initialRecordType) {
      setRecordType(initialRecordType);
    }
  }, [initialRecordType]);

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setSelectedFiles([]);
      if (initialRecordType) {
        setRecordType(initialRecordType);
      }
    }
  }, [open, initialRecordType]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles: FileWithDescription[] = Array.from(files).map(file => ({
        file,
        description: ''
      }));
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
    // Reset input value to allow selecting same file again
    event.target.value = '';
  };

  const handleDescriptionChange = (index: number, description: string) => {
    setSelectedFiles(prev => prev.map((item, i) =>
      i === index ? { ...item, description } : item
    ));
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      toast.error('يرجى اختيار ملف واحد على الأقل');
      return;
    }
    if (!recordType) {
      toast.error('يرجى اختيار نوع الملف');
      return;
    }
    if (!personnelId) {
      toast.error('لم يتم تحديد الفرد');
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('personnel_id', personnelId);
      formData.append('record_type', recordType);

      selectedFiles.forEach((item, index) => {
        // Warning if file is very large, but let it try to upload
        if (item.file.size > 10 * 1024 * 1024) {
          toast.warning(`الملف ${item.file.name} حجمه كبير جداً (أكبر من 10 ميجا). قد يفشل الرفع إذا لم تسمح إعدادات السيرفر بذلك.`);
        }
        formData.append('files[]', item.file);
        formData.append(`descriptions[${index}]`, item.description);
      });

      const response = await axios.post(route('person-records.store'), formData);

      if (response.data.success) {
        toast.success(response.data.message || `تم إضافة ${selectedFiles.length} ملف بنجاح`);
        onAdd(selectedFiles, recordType);
        setSelectedFiles([]);
        onRefresh?.();
        onClose();

        // تحديث البيانات تلقائياً في الصفحة
        import('@inertiajs/react').then(({ router }) => {
          router.reload({ only: ['personnel', 'records'] });
        });
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      if (error.message === 'FILE_TOO_LARGE') return;

      const responseData = error.response?.data;
      let errorMessage = responseData?.message || 'حدث خطأ أثناء رفع الملفات';

      // Handle Laravel validation structured errors
      if (responseData?.errors) {
        const firstError = Object.values(responseData.errors)[0];
        if (Array.isArray(firstError) && firstError.length > 0) {
          errorMessage = firstError[0];
        }
      }

      toast.error(errorMessage);
      if (errorMessage.includes('failed to upload')) {
        toast.info('نصيحة: قد يكون حجم الملف أكبر من المسموح به في إعدادات السيرفر (PHP).', { duration: 5000 });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return toArabicNumerals(0) + ' Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return toArabicNumerals(parseFloat((bytes / Math.pow(k, i)).toFixed(2))) + ' ' + sizes[i];
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-fit min-w-[50vw] max-w-[98vw] sm:max-w-[98vw] h-auto max-h-[90vh] overflow-y-auto overflow-x-hidden p-6 md:p-8">
        <DialogHeader>
          <DialogTitle className="text-xl">
            إضافة مرفقات - {recordName}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Record Type Selector */}
          {/* Record Type Selector - Only show if not pre-selected */}
          {!initialRecordType && (
            <div className="space-y-2">
              <Label>نوع الملف</Label>
              <ReactSelect
                options={RECORD_TYPES.map((type) => ({ value: type.id, label: type.name }))}
                value={recordType}
                onChange={(value: string) => setRecordType(value)}
                placeholder="اختر نوع الملف..."
                className="text-base"
              />
            </div>
          )}

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="file">اختر الملفات</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  id="file"
                  className="hidden"
                  onChange={handleFileSelect}
                  multiple
                />
                <label
                  htmlFor="file"
                  className="flex flex-col items-center cursor-pointer"
                >
                  <Upload className="w-10 h-10 text-gray-400 mb-2" />
                  <span className="text-xs text-gray-600 dark:text-gray-400 text-center">
                    انقر لاختيار ملفات من الجهاز
                  </span>
                </label>
              </div>

              <div className="border-2 border-dashed border-blue-200 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-900/10 rounded-lg p-6 hover:border-blue-400 transition-colors flex flex-col items-center justify-center">
                <ScannerButton
                  onCapture={(file) => {
                    const newFile: FileWithDescription = {
                      file,
                      description: ''
                    };
                    setSelectedFiles(prev => [...prev, newFile]);
                  }}
                  className="w-full h-full bg-transparent border-0 hover:bg-transparent shadow-none"
                  label="سحب من الماسح الضوئي"
                />
                <span className="text-[10px] text-blue-600 dark:text-blue-400 mt-1">سحب مباشر (كاميرا/جهاز)</span>
              </div>
            </div>
          </div>

          {/* Selected Files List */}
          {selectedFiles.length > 0 && (
            <div className="space-y-3">
              <Label>الملفات المختارة ({toArabicNumerals(selectedFiles.length)})</Label>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {selectedFiles.map((item, index) => (
                  <div key={index} className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap">
                          مرفق {toArabicNumerals(index + 1)}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-blue-900 dark:text-blue-100 truncate">
                            {item.file.name}
                          </p>
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            {formatFileSize(item.file.size)}
                          </p>
                          <Input
                            value={item.description}
                            onChange={(e) => handleDescriptionChange(index, e.target.value)}
                            placeholder="وصف الملف (اختياري)..."
                            className="mt-2 text-sm"
                          />
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveFile(index)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1 h-auto"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={selectedFiles.length === 0 || !recordType || isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الرفع...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 ml-2" />
                  إضافة {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ''} ملف
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
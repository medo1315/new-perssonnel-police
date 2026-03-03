import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ReactSelect } from '../../../components/ui/react-select-wrapper';
import { toast } from 'sonner';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';

interface AddRankModalProps {
  isOpen: boolean;
  onClose: () => void;
  rankCategories: Array<{
    id: string;
    title: string;
  }>;
}

export function AddRankModal({ isOpen, onClose, rankCategories }: AddRankModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    icon: '',
    color: '#3b82f6', // Default blue color
    category_id: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCategoryChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      category_id: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.category_id) {
      toast.error('الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    setIsSubmitting(true);

    try {
      await router.post(route('dashboard.ranks.store'), formData, {
        onSuccess: () => {
          toast.success('تمت إضافة الدرجة بنجاح');
          onClose();
          // Reset form
          setFormData({
            title: '',
            icon: '',
            color: '#3b82f6',
            category_id: ''
          });
        },
        onError: (errors) => {
          const errorMessage = Object.values(errors).join('\n');
          toast.error(errorMessage || 'حدث خطأ أثناء إضافة الدرجة');
        },
      });
    } catch (error) {
      toast.error('حدث خطأ غير متوقع');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>إضافة درجة جديدة</DialogTitle>
          <DialogDescription>
            قم بإضافة درجة جديدة مع تحديد فئتها ولونها
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">درجة</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="أدخل درجة"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="icon">الأيقونة (اختياري)</Label>
            <Input
              id="icon"
              name="icon"
              value={formData.icon}
              onChange={handleChange}
              placeholder="أدخل رمز الأيقونة (مثل: fa-user)"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">اللون</Label>
            <div className="flex items-center gap-2">
              <Input
                id="color"
                name="color"
                type="color"
                value={formData.color}
                onChange={handleChange}
                className="w-16 h-10 p-1"
              />
              <span className="text-sm text-gray-500">{formData.color}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>الفئة</Label>
            <ReactSelect
              options={rankCategories.map((category) => ({ value: category.id, label: category.title }))}
              value={formData.category_id}
              onChange={(value: string) => handleCategoryChange(value)}
              placeholder="اختر الفئة"
              className="w-full text-base font-normal text-right"
            />
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

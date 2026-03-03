import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Pencil, Loader2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { toArabicNumerals, formatDateForInput } from '@/lib/utils';
import axios from 'axios';
import { route } from 'ziggy-js';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

interface EditVacationDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    vacation: {
        id: number;
        name: string;
        rank: string;
        type: string;
        fromDate: string | null;
        toDate: string | null;
        notes: string;
    } | null;
}

export function EditVacationDialog({ open, onClose, onSuccess, vacation }: EditVacationDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        fromDate: '',
        toDate: '',
        notes: '',
    });

    useEffect(() => {
        if (vacation) {
            setFormData({
                fromDate: vacation.fromDate || formatDateForInput(new Date()),
                toDate: vacation.toDate || formatDateForInput(new Date()),
                notes: vacation.notes || '',
            });
        }
    }, [vacation]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (new Date(formData.toDate) < new Date(formData.fromDate)) {
            toast.error('تاريخ العودة لا يمكن أن يكون قبل تاريخ البداية');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.put(route('vacations.update', { id: vacation!.id }), formData);
            if (response.data.success) {
                toast.success(response.data.message);
                onSuccess();
                onClose();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء تعديل البيانات');
        } finally {
            setIsLoading(false);
        }
    };

    if (!vacation) return null;

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[400px] max-w-[95vw] p-6" dir="rtl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                        <Pencil className="w-5 h-5 text-amber-600" />
                        تعديل أجازة
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col gap-0">
                    <div className="max-h-[70vh] overflow-y-auto px-1 custom-scrollbar scroll-smooth">
                        <div className="space-y-6 py-4">
                            {/* Person Info (read-only) */}
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-500">الفرد</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{vacation.rank} / {vacation.name}</span>
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                    <span className="text-sm text-slate-500">نوع الأجازة</span>
                                    <span className="font-bold text-blue-700 dark:text-blue-400">{vacation.type}</span>
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-right block font-semibold text-slate-700">من تاريخ</Label>
                                    <MyDatePicker
                                        value={formData.fromDate}
                                        onChange={(date) => setFormData({ ...formData, fromDate: date })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-right block font-semibold text-slate-700">إلى تاريخ</Label>
                                    <MyDatePicker
                                        value={formData.toDate}
                                        onChange={(date) => setFormData({ ...formData, toDate: date })}
                                    />
                                </div>
                            </div>

                            {/* Duration Display */}
                            {formData.fromDate && formData.toDate && (
                                <div className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-300 ${new Date(formData.toDate) < new Date(formData.fromDate)
                                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 animate-pulse'
                                    : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                                    }`}>
                                    <div className="flex items-center gap-2">
                                        <div className={`p-1.5 rounded-lg ${new Date(formData.toDate) < new Date(formData.fromDate) ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                            <Clock className="size-4" />
                                        </div>
                                        <span className={`text-sm font-bold ${new Date(formData.toDate) < new Date(formData.fromDate) ? 'text-red-700' : 'text-blue-700'}`}>
                                            {new Date(formData.toDate) < new Date(formData.fromDate) ? 'خطأ في التاريخ!' : 'المدة المحسوبة:'}
                                        </span>
                                    </div>
                                    <span className={`text-sm font-black ${new Date(formData.toDate) < new Date(formData.fromDate) ? 'text-red-700' : 'text-blue-700'}`}>
                                        {new Date(formData.toDate) < new Date(formData.fromDate)
                                            ? 'تاريخ العودة قبل البداية'
                                            : `${toArabicNumerals(Math.floor((new Date(formData.toDate).getTime() - new Date(formData.fromDate).getTime()) / (1000 * 60 * 60 * 24)) + 1)} يوم`
                                        }
                                    </span>
                                </div>
                            )}

                            {/* Notes */}
                            <div className="space-y-2">
                                <Label className="text-right block font-semibold text-slate-700">ملاحظات</Label>
                                <Textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder="أي ملاحظات إضافية..."
                                    className="resize-none"
                                    rows={3}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="flex gap-3 pt-4 sm:justify-start">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 bg-amber-600 hover:bg-amber-700 h-11 font-bold"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                    جاري الحفظ...
                                </>
                            ) : (
                                "حفظ التعديلات"
                            )}
                        </Button>
                        <Button type="button" variant="outline" onClick={onClose} className="flex-1 h-11">
                            إلغاء
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

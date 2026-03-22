import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, Edit3 } from 'lucide-react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import axios from 'axios';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

interface EditDriverDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    personId: string | null;
}

export function EditDriverDialog({ open, onClose, onSuccess, personId }: EditDriverDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [formData, setFormData] = useState({
        license_start_date: '',
        license_expiry_date: '',
    });

    useEffect(() => {
        if (open && personId) {
            fetchPersonData();
        }
    }, [open, personId]);

    const fetchPersonData = async () => {
        if (!personId) return;
        setIsFetching(true);
        try {
            const response = await axios.get(route('personnel.raw', personId));
            const data = response.data.data;
            setFormData({
                license_start_date: data.license_start_date || '',
                license_expiry_date: data.license_expiry_date || '',
            });
        } catch (error) {
            console.error('Error fetching person data:', error);
            toast.error('حدث خطأ أثناء جلب بيانات الفرد');
        } finally {
            setIsFetching(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!personId) return;

        setIsLoading(true);
        try {
            // Fetch raw data again to ensure we have all required fields for update
            const personRes = await axios.get(route('personnel.raw', personId));
            const personData = personRes.data.data;
            
            const submitData = {
                ...personData,
                license_start_date: formData.license_start_date,
                license_expiry_date: formData.license_expiry_date,
                is_driver: true,
            };

            await axios.post(route('personnel.update', personId), {
                ...submitData,
                _method: 'PUT'
            });

            toast.success('تم تحديث بيانات الرخصة بنجاح');
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء حفظ البيانات');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[450px] max-w-[95vw] p-6" dir="rtl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                        <Edit3 className="w-6 h-6 text-amber-600" />
                        تعديل بيانات الرخصة
                    </DialogTitle>
                </DialogHeader>

                {isFetching ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-right block font-semibold text-slate-700">تاريخ بدء الرخصة</Label>
                                <MyDatePicker
                                    value={formData.license_start_date}
                                    onChange={(date) => setFormData({ ...formData, license_start_date: date })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-right block font-semibold text-slate-700">تاريخ انتهاء الرخصة</Label>
                                <MyDatePicker
                                    value={formData.license_expiry_date}
                                    onChange={(date) => setFormData({ ...formData, license_expiry_date: date })}
                                />
                            </div>
                        </div>

                        <DialogFooter className="gap-3 pt-4">
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 h-11 font-bold"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                        جاري الحفظ...
                                    </>
                                ) : (
                                    "تحديث"
                                )}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="flex-1 h-11"
                            >
                                إلغاء
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}

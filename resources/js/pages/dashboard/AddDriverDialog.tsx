import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, UserPlus, Car } from 'lucide-react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import axios from 'axios';
import AsyncSelect from 'react-select/async';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { router } from '@inertiajs/react';

interface AddDriverDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function AddDriverDialog({ open, onClose, onSuccess }: AddDriverDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        personId: '',
        license_start_date: '',
        license_expiry_date: '',
    });

    const loadPersonnel = async (inputValue: string) => {
        if (!inputValue || inputValue.length < 2) return [];
        try {
            const response = await axios.get(route('personnel.search'), {
                params: { search: inputValue }
            });
            // Filter out those who already have a license if possible, but let's keep it simple for now
            return response.data.data.map((person: any) => ({
                value: person.id,
                label: `${person.rank} / ${person.name}`,
            }));
        } catch (error) {
            console.error('Error loading personnel:', error);
            return [];
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.personId) {
            toast.error('يرجى اختيار الفرد');
            return;
        }

        setIsLoading(true);
        try {
            // Fetch full raw person data to satisfy validation requirements in update
            const personRes = await axios.get(route('personnel.raw', formData.personId));
            const personData = personRes.data.data;

            const submitData = {
                ...personData,
                license_start_date: formData.license_start_date,
                license_expiry_date: formData.license_expiry_date,
                is_driver: true,
            };

            await axios.post(route('personnel.update', formData.personId), {
                ...submitData,
                _method: 'PUT'
            });

            toast.success('تم إضافة السائق بنجاح');
            onSuccess();
            onClose();
            setFormData({ personId: '', license_start_date: '', license_expiry_date: '' });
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
                        <UserPlus className="w-6 h-6 text-blue-600" />
                        إضافة سائق جديد
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label className="text-right block font-semibold text-slate-700">بحث عن فرد</Label>
                        <AsyncSelect
                            cacheOptions
                            loadOptions={loadPersonnel}
                            defaultOptions
                            onChange={(option: any) => setFormData({ ...formData, personId: option?.value || '' })}
                            placeholder="ابحث بالاسم أو رقم الشرطة..."
                            noOptionsMessage={() => "لم يتم العثور على أفراد"}
                            loadingMessage={() => "جاري البحث..."}
                            className="react-select-container"
                            classNamePrefix="react-select"
                            formatOptionLabel={(option: any, { inputValue }: any) =>
                                highlightOptionLabel(option.label, inputValue || '')
                            }
                        />
                    </div>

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
                                "تأكيد الإضافة"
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
            </DialogContent>
        </Dialog>
    );
}

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, User, FileText, Loader2, Plus, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { toArabicNumerals, formatDateForInput } from '@/lib/utils';
import { ReactSelect } from '../../../components/ui/react-select-wrapper';
import axios from 'axios';
import { route } from 'ziggy-js';
import AsyncSelect from 'react-select/async';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { ReminderSection } from '@/components/ReminderSection';

interface AddVacationDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    ledgerNames: {
        annual: string;
        sick: string;
        emergency: string;
        special: string;
        omrah: string;
    };
}

export function AddVacationDialog({ open, onClose, onSuccess, ledgerNames }: AddVacationDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        personId: '',
        type: 'annual',
        fromDate: '',
        toDate: '',
        notes: '',
    });

    const [enableReminder, setEnableReminder] = useState(false);
    const [remindAt, setRemindAt] = useState('');
    const [remindTime, setRemindTime] = useState('');
    const [frequency, setFrequency] = useState('once');

    const vacationOptions = [
        { value: 'annual', label: ledgerNames.annual },
        { value: 'emergency', label: ledgerNames.emergency },
        { value: 'sick', label: ledgerNames.sick },
        { value: 'special', label: ledgerNames.special },
        { value: 'omrah', label: ledgerNames.omrah },
    ];

    const loadPersonnel = async (inputValue: string) => {
        if (!inputValue || inputValue.length < 2) return [];
        try {
            const response = await axios.get(route('personnel.search'), {
                params: { search: inputValue }
            });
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

        if (formData.fromDate && formData.toDate && new Date(formData.toDate) < new Date(formData.fromDate)) {
            toast.error('تاريخ العودة لا يمكن أن يكون قبل تاريخ البداية');
            return;
        }

        setIsLoading(true);
        try {
            const submitData = {
                ...formData,
                enableReminder,
                remindAt: enableReminder ? `${remindAt}T${remindTime}:00` : null,
                frequency: enableReminder ? frequency : null,
            };
            const response = await axios.post(route('vacations.store'), submitData);
            if (response.data.success) {
                toast.success(response.data.message);
                onSuccess();
                onClose();
                // Reset form
                setFormData({
                    personId: '',
                    type: 'annual',
                    fromDate: '',
                    toDate: '',
                    notes: '',
                });
                setEnableReminder(false);
                setRemindAt('');
                setRemindTime('');
                setFrequency('once');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء حفظ البيانات');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[400px] max-w-[95vw] p-6" dir="rtl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                        <Plus className="w-6 h-6 text-blue-600" />
                        إضافة أجازة جديدة
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col gap-0">
                    <div className="max-h-[70vh] overflow-y-auto px-1 custom-scrollbar scroll-smooth">
                        <div className="space-y-6 py-4">
                            {/* Person Selection */}
                            <div className="space-y-2 relative">
                                <Label className="text-right block font-semibold text-slate-700">الفرد</Label>
                                <AsyncSelect
                                    cacheOptions
                                    loadOptions={loadPersonnel}
                                    defaultOptions
                                    onChange={(option: any) => setFormData({ ...formData, personId: option?.value || '' })}
                                    placeholder="ابحث عن الفرد بالاسم أو الرقم العسكري..."
                                    noOptionsMessage={() => "لم يتم العثور على أفراد"}
                                    loadingMessage={() => "جاري البحث..."}
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                    menuPortalTarget={null}
                                    menuPosition="absolute"
                                    formatOptionLabel={(option: any, { inputValue }: any) =>
                                        highlightOptionLabel(option.label, inputValue || '')
                                    }
                                />
                            </div>

                            {/* Vacation Type */}
                            <div className="space-y-2 relative">
                                <Label className="text-right block font-semibold text-slate-700">نوع الأجازة</Label>
                                <ReactSelect
                                    options={vacationOptions}
                                    value={formData.type}
                                    onChange={(val: string) => setFormData({ ...formData, type: val })}
                                    menuPortalTarget={null}
                                />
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
                                            {new Date(formData.toDate) < new Date(formData.fromDate)
                                                ? 'خطأ في التاريخ!'
                                                : `المدة المحسوبة:`
                                            }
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

                            {/* Reminder Section */}
                            <ReminderSection
                                enableReminder={enableReminder}
                                onEnableChange={setEnableReminder}
                                remindAt={remindAt}
                                onDateChange={setRemindAt}
                                remindTime={remindTime}
                                onTimeChange={setRemindTime}
                                frequency={frequency}
                                onFrequencyChange={setFrequency}
                            />
                        </div>
                    </div>

                    <DialogFooter className="flex gap-3 pt-4 sm:justify-start">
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
                                "حفظ الأجازة"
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

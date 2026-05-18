import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Pencil, Loader2, Clock, User, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { toArabicNumerals, formatDateForInput } from '@/lib/utils';
import axios from 'axios';
import { route } from 'ziggy-js';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import AsyncSelect from 'react-select/async';
import { ReactSelect } from '../../../components/ui/react-select-wrapper';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { ReminderSection } from '@/components/ReminderSection';

interface EditVacationDialogProps {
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
    vacation: {
        id: number;
        person_id: number | null;
        name: string;
        rank: string;
        type: string;
        type_key: string;
        fromDate: string | null;
        toDate: string | null;
        notes: string;
        reminder?: {
            id: number;
            remind_at: string;
            frequency: string;
            is_active: boolean;
        } | null;
    } | null;
}

export function EditVacationDialog({ open, onClose, onSuccess, vacation, ledgerNames }: EditVacationDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        personId: '',
        type: '',
        fromDate: '',
        toDate: '',
        notes: '',
    });

    const [enableReminder, setEnableReminder] = useState(false);
    const [remindAt, setRemindAt] = useState('');
    const [remindTime, setRemindTime] = useState('');
    const [frequency, setFrequency] = useState('once');

    useEffect(() => {
        if (vacation) {
            setFormData({
                personId: vacation.person_id?.toString() || '',
                type: vacation.type_key || 'annual',
                fromDate: vacation.fromDate || '',
                toDate: vacation.toDate || '',
                notes: vacation.notes || '',
            });
            
            // Initialize reminder if it exists
            if (vacation.reminder) {
                setEnableReminder(true);
                const dt = new Date(vacation.reminder.remind_at);
                if (!isNaN(dt.getTime())) {
                    const y = dt.getFullYear();
                    const m = String(dt.getMonth() + 1).padStart(2, '0');
                    const d = String(dt.getDate()).padStart(2, '0');
                    const h = String(dt.getHours()).padStart(2, '0');
                    const min = String(dt.getMinutes()).padStart(2, '0');
                    
                    setRemindAt(`${y}-${m}-${d}`);
                    setRemindTime(`${h}:${min}`);
                }
                setFrequency(vacation.reminder.frequency || 'once');
            } else {
                setEnableReminder(false);
                setRemindAt('');
                setRemindTime('');
                setFrequency('once');
            }
        }
    }, [vacation]);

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

            const response = await axios.put(route('vacations.update', { id: vacation!.id }), submitData);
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
            <DialogContent className="w-[450px] max-w-[95vw] p-6" dir="rtl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                        <Pencil className="w-5 h-5 text-amber-600" />
                        تعديل بيانات الأجازة
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col gap-0">
                    <div className="max-h-[70vh] overflow-y-auto px-1 custom-scrollbar scroll-smooth">
                        <div className="space-y-6 py-4">

                            {/* Person Selection */}
                            <div className="space-y-2 relative">
                                <Label className="text-right flex items-center gap-2 font-semibold text-slate-700">
                                    <User className="size-4 text-blue-600" />
                                    الفرد
                                </Label>
                                <AsyncSelect
                                    cacheOptions
                                    loadOptions={loadPersonnel}
                                    defaultOptions={[{
                                        value: vacation.person_id as any,
                                        label: `${vacation.rank} / ${vacation.name}`
                                    }]}
                                    value={formData.personId ? {
                                        value: formData.personId as any,
                                        label: formData.personId == vacation.person_id?.toString()
                                            ? `${vacation.rank} / ${vacation.name}`
                                            : "فرد مختار" // ReactSelect updates label based on loadOptions result
                                    } : null}
                                    onChange={(option: any) => setFormData({ ...formData, personId: option?.value?.toString() || '' })}
                                    placeholder="ابحث عن الفرد..."
                                    noOptionsMessage={() => "لم يتم العثور على أفراد"}
                                    loadingMessage={() => "جاري البحث..."}
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                    formatOptionLabel={(option: any, { inputValue }: any) =>
                                        highlightOptionLabel(option.label, inputValue || '')
                                    }
                                />
                            </div>

                            {/* Vacation Type */}
                            <div className="space-y-2 relative">
                                <Label className="text-right flex items-center gap-2 font-semibold text-slate-700">
                                    <FileText className="size-4 text-amber-600" />
                                    نوع الأجازة
                                </Label>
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
                            className="flex-1 bg-amber-600 hover:bg-amber-700 h-11 font-bold shadow-lg shadow-amber-500/20"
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

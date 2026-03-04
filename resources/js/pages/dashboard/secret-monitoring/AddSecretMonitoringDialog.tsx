import { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Search, Plus, Save, User, Loader2, ShieldAlert, Bell, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { ReactSelect as Select } from '@/components/ui/react-select-wrapper';
import AsyncSelect from 'react-select/async';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import axios from 'axios';
import { route } from 'ziggy-js';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { toArabicNumerals } from '@/lib/utils';
import { ReminderSection } from '@/components/ReminderSection';

interface Personnel {
    id: number;
    name: string;
    rank: string;
    police_number: string;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function AddSecretMonitoringDialog({ open, onOpenChange }: Props) {
    const [loading, setLoading] = useState(false);
    const [reasons, setReasons] = useState('');
    const [decisionNumber, setDecisionNumber] = useState('');
    const [decisionDate, setDecisionDate] = useState('');
    const [desertionDate, setDesertionDate] = useState('');
    const [notes, setNotes] = useState('');
    const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
    const [enableReminder, setEnableReminder] = useState(false);
    const [remindAt, setRemindAt] = useState('');
    const [remindTime, setRemindTime] = useState('12:00');
    const [frequency, setFrequency] = useState('once');

    // Default time to current time rounded up
    useEffect(() => {
        if (enableReminder && !remindAt) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            setRemindAt(`${year}-${month}-${day}`);

            const hours = String(now.getHours() + 1).padStart(2, '0');
            setRemindTime(`${hours}:00`);
        }
    }, [enableReminder]);

    const loadPersonnel = async (inputValue: string) => {
        if (!inputValue || inputValue.length < 2) return [];
        try {
            const response = await axios.get(route('personnel.search'), {
                params: { search: inputValue }
            });
            return response.data.data.map((p: any) => ({
                value: p.id.toString(),
                label: `${p.rank} / ${p.name} (${toArabicNumerals(p.police_number)})`,
            }));
        } catch (error) {
            console.error('Error searching personnel:', error);
            return [];
        }
    };

    const handleSubmit = async () => {
        if (!selectedPersonId) {
            toast.error('الرجاء اختيار الفرد أولاً');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(route('secret-monitoring.store'), {
                personId: selectedPersonId,
                reasons,
                decisionNumber,
                decisionDate,
                desertionDate,
                notes,
                enableReminder,
                remindAt: enableReminder ? `${remindAt} ${remindTime}` : null,
                frequency,
            });

            if (response.data.success) {
                toast.success(response.data.message);

                // Clear state
                setReasons('');
                setDecisionNumber('');
                setDecisionDate('');
                setDesertionDate('');
                setNotes('');
                setSelectedPersonId(null);
                setEnableReminder(false);
                setRemindAt('');
                setRemindTime('12:00');
                setFrequency('once');

                onOpenChange(false);
                router.reload();
            } else {
                toast.error(response.data.message);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء الإضافة');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl p-0 border-none rounded-2xl shadow-2xl bg-white dark:bg-slate-900">
                <div className="p-8 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-4 text-right" dir="rtl">
                        <div className="h-12 w-12 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                            <ShieldAlert className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">إدراج في الملاحظة السرية</DialogTitle>
                            <DialogDescription className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                                إضافة فرد جديد لقيد الملاحظة والمتابعة الأمنية
                            </DialogDescription>
                        </div>
                    </div>
                </div>

                <div className="max-h-[70vh] overflow-y-auto px-1 custom-scrollbar scroll-smooth" dir="rtl">
                    <div className="p-8 space-y-6 text-right">
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">البحث عن الفرد</Label>
                            <AsyncSelect
                                cacheOptions
                                defaultOptions
                                loadOptions={loadPersonnel}
                                placeholder="ابحث بالاسم أو رقم الشرطة..."
                                onChange={(opt: any) => setSelectedPersonId(opt?.value || null)}
                                noOptionsMessage={() => "لا يوجد نتائج"}
                                loadingMessage={() => "جاري البحث..."}
                                className="react-select-container text-right"
                                classNamePrefix="react-select"
                                menuPortalTarget={null}
                                formatOptionLabel={(option: any, { inputValue }: any) =>
                                    highlightOptionLabel(option.label, inputValue || '')
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">أسباب الملاحظة</Label>
                            <Textarea
                                placeholder="اكتب الأسباب بالتفصيل هنا..."
                                value={reasons}
                                onChange={(e) => setReasons(e.target.value)}
                                className="min-h-[100px] text-right bg-slate-50 border-none focus:ring-2 focus:ring-blue-500/20 rounded-xl transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">رقم القرار</Label>
                                <Input
                                    value={decisionNumber}
                                    onChange={(e) => setDecisionNumber(e.target.value)}
                                    placeholder="مثال: 123"
                                    className="h-12 text-right bg-slate-50 border-none focus:ring-2 focus:ring-blue-500/20 rounded-xl"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">تاريخ القرار</Label>
                                <MyDatePicker
                                    value={decisionDate}
                                    onChange={(date) => setDecisionDate(date)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">تاريخ آخر قرار</Label>
                            <MyDatePicker
                                value={desertionDate}
                                onChange={(date) => setDesertionDate(date)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">ملاحظات إضافية</Label>
                            <Input
                                placeholder="أي ملاحظات إضافية..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="h-12 text-right bg-slate-50 border-none focus:ring-2 focus:ring-blue-500/20 rounded-xl"
                            />
                        </div>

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

                <DialogFooter className="p-8 bg-slate-50 dark:bg-slate-800/50 flex-row-reverse gap-4">
                    <Button
                        onClick={handleSubmit}
                        disabled={loading || !selectedPersonId}
                        className="bg-blue-600 hover:bg-blue-700 text-white gap-2 h-12 px-8 rounded-xl shadow-lg shadow-blue-500/20 transition-all font-bold min-w-[140px]"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                <Save size={18} />
                                <span>حفظ القرار</span>
                            </>
                        )}
                    </Button>
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        className="h-12 px-6 rounded-xl text-slate-500 hover:text-slate-700 font-bold"
                    >
                        إلغاء
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

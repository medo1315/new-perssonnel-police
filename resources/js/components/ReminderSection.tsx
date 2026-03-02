import React, { useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Clock, Bell } from 'lucide-react';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

interface ReminderSectionProps {
    enableReminder: boolean;
    onEnableChange: (enabled: boolean) => void;
    remindAt: string;
    onDateChange: (date: string) => void;
    remindTime: string;
    onTimeChange: (time: string) => void;
    frequency: string;
    onFrequencyChange: (frequency: string) => void;
    title?: string;
}

export function ReminderSection({
    enableReminder,
    onEnableChange,
    remindAt,
    onDateChange,
    remindTime,
    onTimeChange,
    frequency,
    onFrequencyChange,
    title = "تفعيل تنبيه للمتابعة (Remind Me)"
}: ReminderSectionProps) {

    // Default time to next hour if enabled and no date set
    useEffect(() => {
        if (enableReminder && !remindAt) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            onDateChange(`${year}-${month}-${day}`);

            const hours = String((now.getHours() + 1) % 24).padStart(2, '0');
            onTimeChange(`${hours}:00`);
        }
    }, [enableReminder, remindAt, onDateChange, onTimeChange]);

    return (
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                    id="enableReminder"
                    checked={enableReminder}
                    onCheckedChange={(checked) => onEnableChange(!!checked)}
                    className="w-5 h-5 rounded-md border-2 border-blue-200 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                />
                <Label
                    htmlFor="enableReminder"
                    className="text-sm font-bold text-blue-700 dark:text-blue-400 cursor-pointer flex items-center gap-2"
                >
                    <Bell className="w-4 h-4" />
                    {title}
                </Label>
            </div>

            {enableReminder && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300 bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-2xl border border-blue-100/50 dark:border-blue-900/30">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">تاريخ التنبيه</Label>
                            <div className="relative">
                                <MyDatePicker
                                    value={remindAt}
                                    onChange={onDateChange}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">وقت التنبيه</Label>
                            <div className="relative">
                                <Input
                                    type="time"
                                    value={remindTime}
                                    onChange={(e) => onTimeChange(e.target.value)}
                                    className="h-12 text-right bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                                />
                                <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">تكرار التنبيه</Label>
                        <select
                            value={frequency}
                            onChange={(e) => onFrequencyChange(e.target.value)}
                            className="w-full h-12 px-4 text-right bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-xl appearance-none cursor-pointer"
                        >
                            <option value="once">مرة واحدة</option>
                            <option value="daily">يومي</option>
                            <option value="weekly">أسبوعي</option>
                            <option value="monthly">شهري</option>
                            <option value="yearly">سنوي</option>
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
}

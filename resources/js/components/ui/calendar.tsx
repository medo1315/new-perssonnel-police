"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { format, setMonth, setYear, startOfToday } from "date-fns";
import { toArabicNumerals } from "../../lib/utils";

import { cn } from "./utils";
import { buttonVariants } from "./button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

type Props = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: Props) {
  const isControlled = props.month !== undefined;

  const initialMonth =
    (props.month as Date | undefined) ?? props.defaultMonth ?? new Date();

  const [internalMonth, setInternalMonth] = React.useState<Date>(initialMonth);

  const month = isControlled ? (props.month as Date) : internalMonth;

  const handleMonthChange = (next: Date) => {
    props.onMonthChange?.(next);
    if (!isControlled) setInternalMonth(next);
  };

  const years = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    const result = [];
    // Show years from 1940 up to 30 years in the future from the current year
    for (let i = currentYear + 30; i >= 1940; i--) {
      result.push(i);
    }
    return result;
  }, []);

  const months = React.useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      value: i.toString(),
      label: format(setMonth(new Date(), i), "LLLL", { locale: props.locale as any }),
    }));
  }, [props.locale]);

  return (
    <div className="p-0 overflow-hidden bg-white dark:bg-slate-900 rounded-2xl shadow-xl">
      <DayPicker
        month={month}
        onMonthChange={handleMonthChange}
        showOutsideDays={showOutsideDays}
        className={cn("p-2", className)}
        dir="ltr"
        formatters={{
          formatDay: (day) => toArabicNumerals(day.getDate()),
        }}
        classNames={{
          months: "flex flex-col",
          month: "space-y-2",
          month_caption: "hidden",
          caption_label: "hidden",
          nav: "hidden",
          month_grid: "w-full border-collapse",
          weekdays: "flex justify-center gap-0.5",
          weekday: "text-slate-400 dark:text-slate-500 rounded-md w-7 font-bold text-[10px] uppercase text-center flex items-center justify-center",
          week: "flex justify-center gap-0.5 mt-0.5",
          day: cn(
            "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 flex items-center justify-center",
            props.mode === "range"
              ? "[&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
              : "rounded-md"
          ),
          day_button: cn(
            buttonVariants({ variant: "ghost" }),
            "size-7 p-0 font-bold hover:bg-blue-50 dark:hover:bg-blue-900/20 aria-selected:opacity-100 rounded-md transition-all duration-200 text-[11px] flex items-center justify-center"
          ),
          range_start: "day-range-start aria-selected:bg-blue-600 aria-selected:text-white",
          range_end: "day-range-end aria-selected:bg-blue-600 aria-selected:text-white",
          selected: "bg-blue-600 text-white hover:bg-blue-700 hover:text-white focus:bg-blue-700 focus:text-white font-black shadow-sm",
          today: "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-black ring-1 ring-inset ring-blue-100 dark:ring-blue-800",
          outside: "day-outside text-slate-300 dark:text-slate-700 opacity-50 aria-selected:text-slate-400/50",
          disabled: "text-slate-200 dark:text-slate-800 opacity-50",
          hidden: "invisible",
          ...classNames,
        }}
        components={{
          MonthCaption: ({ calendarMonth }) => {
            const displayMonth = calendarMonth.date;
            return (
              <div className="space-y-2 mb-2 p-1" dir="rtl">
                <div className="flex items-center justify-between gap-1 bg-slate-50 dark:bg-slate-800/50 p-1 rounded-lg border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => handleMonthChange(new Date(month.getFullYear(), month.getMonth() + 1))}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "icon" }),
                        "size-6 rounded-md hover:bg-white dark:hover:bg-slate-800 transition-all"
                      )}
                    >
                      <ChevronRight className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMonthChange(new Date(month.getFullYear(), month.getMonth() - 1))}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "icon" }),
                        "size-6 rounded-md hover:bg-white dark:hover:bg-slate-800 transition-all"
                      )}
                    >
                      <ChevronLeft className="size-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-0.5 flex-1 min-w-0">
                    <Select
                      value={displayMonth.getMonth().toString()}
                      onValueChange={(val) => handleMonthChange(setMonth(displayMonth, parseInt(val)))}
                    >
                      <SelectTrigger className="h-6 border-none bg-transparent hover:bg-white dark:hover:bg-slate-800 rounded-md font-bold text-[10px] shadow-none px-1 pr-3 min-w-0 overflow-hidden">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-slate-100 dark:border-slate-800">
                        {months.map((m) => (
                          <SelectItem key={m.value} value={m.value} className="text-xs font-bold rounded-md">
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      value={displayMonth.getFullYear().toString()}
                      onValueChange={(val) => handleMonthChange(setYear(displayMonth, parseInt(val)))}
                    >
                      <SelectTrigger className="h-6 border-none bg-transparent hover:bg-white dark:hover:bg-slate-800 rounded-md font-bold text-[10px] shadow-none px-1 pr-3 min-w-[55px]">
                        <SelectValue>{toArabicNumerals(displayMonth.getFullYear())}</SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-slate-100 dark:border-slate-800 max-h-[200px]">
                        {years.map((y) => (
                          <SelectItem key={y} value={y.toString()} className="text-xs font-bold rounded-md">
                            {toArabicNumerals(y)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            );
          }
        }}
        {...props}
      />
      <div className="p-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/30 dark:bg-slate-900/30">
        <button
          type="button"
          onClick={() => handleMonthChange(startOfToday())}
          className="text-[9px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-1 flex items-center gap-1 transition-colors"
        >
          <CalendarIcon className="size-2.5" />
          اليوم
        </button>
        <div className="text-[9px] text-slate-400 font-bold px-1 pointer-events-none tracking-wider">
          {toArabicNumerals(format(new Date(), "yyyy/MM/dd"))}
        </div>
      </div>
    </div>
  );
}

export { Calendar };

import * as React from "react";
import { format, isValid } from "date-fns";
import { arSA } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn, toArabicNumerals } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { ReactSelect, type SelectOption } from "@/components/ui/react-select-wrapper";

// react-date-range imports
import { Calendar } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

// Minimal CSS overrides for RTL plus clearer visual states on the calendar
const calendarStyles = `
  /* Main Container */
  .rdrCalendarWrapper {
    direction: rtl; 
  }

  /* Necessary RTL flips for the calendar layout */
  .rdrWeekDays {
      direction: rtl;
  }
  .rdrDays {
      direction: rtl;
      display: flex;
      flex-wrap: wrap;
  }

  /* Navigation Arrows (Flipped for RTL) */
  .rdrPprevButton i {
      transform: rotate(180deg) translate(0px, 0px) !important; 
      margin: 0 !important;
  }
  .rdrNextButton i {
      transform: rotate(180deg) translate(0px, 0px) !important;
      margin: 0 !important;
  }
  .rdrNextPrevButton {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 0 !important;
  }

  /* Stronger typography and clearer day states */
  .rdrWeekDay {
      color: #475569;
      font-size: 10px !important;
      font-weight: 700 !important;
  }
  .rdrDay {
      color: #1d4ed8 !important;
  }
  .rdrDayNumber {
      top: 4px !important;
      bottom: 4px !important;
  }
  .rdrDayNumber span {
      color: #0f172a !important;
      font-size: 14px !important;
      font-weight: 700 !important;
      line-height: 1 !important;
      position: relative;
      z-index: 1;
  }
  .rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrDayNumber span {
      color: #1e293b !important;
  }
  .rdrDayPassive .rdrDayNumber span {
      color: #cbd5e1 !important;
      font-weight: 600 !important;
  }
  .rdrDayDisabled {
      background-color: #f8fafc !important;
  }
  .rdrDayDisabled .rdrDayNumber span {
      color: #cbd5e1 !important;
      font-weight: 600 !important;
  }
  .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrDayNumber:after {
      border: 1px solid #93c5fd !important;
      background: #f8fbff !important;
      box-shadow: none !important;
      z-index: 0;
  }
  .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrSelected ~ .rdrDayNumber:after,
  .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrStartEdge ~ .rdrDayNumber:after,
  .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrEndEdge ~ .rdrDayNumber:after {
      display: none !important;
  }
  .rdrDayToday:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrDayNumber span {
      color: #2563eb !important;
      font-weight: 700 !important;
  }
  .rdrDayToday .rdrDayNumber span:after {
      background: #93c5fd !important;
      width: 14px !important;
      height: 2px !important;
  }
  .rdrDayToday:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrSelected ~ .rdrDayNumber span:after,
  .rdrDayToday:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrStartEdge ~ .rdrDayNumber span:after,
  .rdrDayToday:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrEndEdge ~ .rdrDayNumber span:after {
      background: #ffffff !important;
  }
  .rdrSelected,
  .rdrStartEdge,
  .rdrEndEdge {
      background: #2563eb !important;
      box-shadow: none !important;
  }
  .rdrInRange {
      background: #eff6ff !important;
  }
  .rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrSelected ~ .rdrDayNumber span,
  .rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrStartEdge ~ .rdrDayNumber span,
  .rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrEndEdge ~ .rdrDayNumber span {
      color: #ffffff !important;
      font-weight: 700 !important;
      text-shadow: none !important;
  }
  .rdrInRange ~ .rdrDayNumber span {
      color: #1d4ed8 !important;
      font-weight: 700 !important;
  }

  .dark .rdrPprevButton i {
      border-color: transparent currentcolor transparent transparent !important;
  }
  .dark .rdrNextButton i {
      border-color: transparent transparent transparent currentcolor !important;
  }
  .dark .rdrPprevButton i, .dark .rdrNextButton i {
      color: #94a3b8;
  }


  /* Basic Dark Mode Legibility (Since original library is light-only) */
  .dark .rdrCalendarWrapper {
      background-color: transparent !important;
  }
  
  /* Fix Dropdown Menus in dark mode (background, padding, and white caret icon) */
  .dark .rdrMonthAndYearPickers select {
      color: #f1f5f9;
      background-color: #1e293b;
      border-radius: 6px;
      padding: 4px 8px 4px 28px !important; /* Increased left padding for the arrow */
      background-image: url('data:image/svg+xml;utf8,<svg width="9px" height="6px" viewBox="0 0 9 6" version="1.1" xmlns="http://www.w3.org/2000/svg"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(-130.000000, -56.000000)" stroke="%23f1f5f9" stroke-width="2"><polyline points="131 57 134.5 60.5 138 57"></polyline></g></g></svg>') !important;
      background-position: left 8px center !important;
      background-repeat: no-repeat !important;
      background-size: 10px !important;
      -webkit-appearance: none;
      -moz-appearance: none;
      appearance: none;
  }
  .dark .rdrMonthAndYearPickers select:hover {
      background-color: #334155;
  }
  .dark .rdrMonthAndYearWrapper {
      color: #f1f5f9;
  }
  
  /* Dark mode colors */
  .dark .rdrDay {
      color: #60a5fa !important;
  }
  .dark .rdrDayNumber span {
      color: #e2e8f0 !important;
  }
  .dark .rdrDayPassive .rdrDayNumber span {
      color: #475569 !important;
  }
  .dark .rdrDayDisabled {
      background-color: #0f172a !important;
  }
  .dark .rdrDayDisabled .rdrDayNumber span {
      color: #334155 !important;
  }
  .dark .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrDayNumber:after {
      border-color: #60a5fa !important;
      background: rgba(37, 99, 235, 0.14) !important;
      box-shadow: none !important;
      z-index: 0;
  }
  .dark .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrSelected ~ .rdrDayNumber:after,
  .dark .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrStartEdge ~ .rdrDayNumber:after,
  .dark .rdrCalendarWrapper:not(.rdrDateRangeWrapper) .rdrDayHovered .rdrEndEdge ~ .rdrDayNumber:after {
      display: none !important;
  }
  .dark .rdrDayToday:not(.rdrDayPassive) .rdrDayNumber span {
      color: #60a5fa !important; /* Brighter blue for "Today" in dark mode */
  }
  .dark .rdrDayToday .rdrDayNumber span:after {
      background: #60a5fa !important;
      width: 14px !important;
      height: 2px !important;
  }
  .dark .rdrDayToday:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrSelected ~ .rdrDayNumber span:after,
  .dark .rdrDayToday:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrStartEdge ~ .rdrDayNumber span:after,
  .dark .rdrDayToday:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrEndEdge ~ .rdrDayNumber span:after {
      background: #ffffff !important;
  }
  .dark .rdrSelected,
  .dark .rdrStartEdge,
  .dark .rdrEndEdge {
      background: #2563eb !important;
      box-shadow: none !important;
  }
  .dark .rdrInRange {
      background: rgba(37, 99, 235, 0.2) !important;
  }
  .dark .rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrSelected ~ .rdrDayNumber span,
  .dark .rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrStartEdge ~ .rdrDayNumber span,
  .dark .rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled) .rdrEndEdge ~ .rdrDayNumber span,
  .dark .rdrDayToday:not(.rdrDayPassive) .rdrSelected ~ .rdrDayNumber span {
      color: #ffffff !important;
  }
  .dark .rdrInRange ~ .rdrDayNumber span {
      color: #bfdbfe !important;
      font-weight: 800 !important;
  }
  .dark .rdrWeekDay {
      color: #94a3b8;
  }
  .dark .rdrNextPrevButton {
      background-color: #1e293b;
  }
  .dark .rdrNextPrevButton:hover {
      background-color: #334155;
  }
  .dark .rdrDayHovered {
      background: #1e293b !important;
  }
  .dark .rdrDayStartPreview, .dark .rdrDayInPreview, .dark .rdrDayEndPreview {
      background: transparent !important;
  }

  .date-picker-nav-select .react-select__clear-indicator {
      display: none !important;
  }
  .date-picker-nav-select .react-select__single-value,
  .date-picker-nav-select .react-select__option {
      font-size: 0.875rem !important;
      font-weight: 700 !important;
  }
  .date-picker-nav-select .react-select__menu {
      text-align: right !important;
  }
`;

interface MyDatePickerProps {
    value?: string; // Expecting YYYY-MM-DD
    onChange?: (date: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

type CalendarChangeMode = "set" | "monthOffset" | "setMonth" | "setYear";

type CalendarNavigatorProps = {
    minDate?: Date;
    maxDate?: Date;
};

// Helper to convert Arabic digits to Latin digits
const toLatinNumerals = (str: string) => {
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return str.replace(/[٠-٩]/g, (w) => String(arabicNumerals.indexOf(w)));
};

// Helper to safely parse YYYY-MM-DD, YYYY/MM/DD, or DD/MM/YYYY as local time without any timezone shifts
const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return undefined;

    let year: number | undefined;
    let month: number | undefined;
    let day: number | undefined;

    // If it's a full ISO string from Laravel (contains T)
    if (dateStr.includes('T')) {
        const d = new Date(dateStr);
        if (isValid(d)) {
            year = d.getFullYear();
            month = d.getMonth();
            day = d.getDate();
        }
    }

    if (!year) {
        let cleanDateStr = dateStr;
        if (dateStr.includes(' ')) {
            cleanDateStr = dateStr.split(' ')[0];
        }

        const matchYMD = cleanDateStr.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
        const matchDMY = cleanDateStr.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);

        if (matchYMD) {
            year = parseInt(matchYMD[1], 10);
            month = parseInt(matchYMD[2], 10) - 1;
            day = parseInt(matchYMD[3], 10);
        } else if (matchDMY) {
            day = parseInt(matchDMY[1], 10);
            month = parseInt(matchDMY[2], 10) - 1;
            year = parseInt(matchDMY[3], 10);
        } else {
            // Enforce full date presence. Avoid aggressive fallback parsing of partial dates like "2026".
            return undefined;
        }
    }

    if (year === undefined || month === undefined || day === undefined) {
        return undefined;
    }

    const date = new Date(year, month, day, 12, 0, 0);
    return isValid(date) ? date : undefined;
};

// Helper to format date to YYYY-MM-DD string without timezone conversion
const toLocalISOString = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export function MyDatePicker({
    value,
    onChange,
    placeholder = "YYYY/MM/DD",
    className,
    disabled,
}: MyDatePickerProps) {
    const [date, setDate] = React.useState<Date | undefined>(
        value ? parseLocalDate(value) : undefined
    );
    const [inputValue, setInputValue] = React.useState("");
    const [open, setOpen] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement>(null);

    const monthOptions = React.useMemo<SelectOption[]>(() => {
        const dummyDate = new Date();
        return Array.from({ length: 12 }, (_, monthIndex) => ({
            value: String(monthIndex),
            label: format(new Date(dummyDate.getFullYear(), monthIndex, 1), "LLLL", { locale: arSA }),
        }));
    }, []);

    const yearOptions = React.useMemo<SelectOption[]>(() => {
        const lowerYearLimit = 1900;
        const upperYearLimit = 2100;
        return Array.from({ length: upperYearLimit - lowerYearLimit + 1 }, (_, index) => {
            const year = upperYearLimit - index;
            return {
                value: String(year),
                label: toArabicNumerals(String(year)),
            };
        });
    }, []);

    const scrollCurrentNavOptionIntoView = React.useCallback(() => {
        if (typeof document === "undefined") {
            return;
        }

        // Small delay to ensure the menu is portalled and rendered
        setTimeout(() => {
            const menus = document.querySelectorAll(".react-select__menu");
            menus.forEach(menu => {
                const selectedOption = menu.querySelector(".react-select__option--is-selected") as HTMLElement;
                const menuList = menu.querySelector(".react-select__menu-list") as HTMLElement;
                if (selectedOption && menuList) {
                    const menuListHeight = menuList.clientHeight;
                    const optionHeight = selectedOption.clientHeight || 35;
                    const optionOffsetTop = selectedOption.offsetTop;
                    menuList.scrollTop = optionOffsetTop - (menuListHeight / 2) + (optionHeight / 2);
                }
            });
        }, 80);
    }, []);

    const renderCalendarNavigator = React.useCallback(
        (
            focusedDate: Date,
            changeShownDate: (value: number | Date, mode?: CalendarChangeMode) => void,
            props: CalendarNavigatorProps
        ) => {
            const isPrevDisabled =
                !!props.minDate &&
                focusedDate.getFullYear() === props.minDate.getFullYear() &&
                focusedDate.getMonth() === props.minDate.getMonth();

            const isNextDisabled =
                !!props.maxDate &&
                focusedDate.getFullYear() === props.maxDate.getFullYear() &&
                focusedDate.getMonth() === props.maxDate.getMonth();

            return (
                <div className="flex items-center justify-between gap-2 px-3 py-3" dir="rtl">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isPrevDisabled}
                        onClick={() => changeShownDate(-1, "monthOffset")}
                        className="h-8 w-8 rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>

                    <div className="flex flex-1 items-center justify-center gap-2">
                        <div className="w-[128px]">
                            <ReactSelect
                                value={String(focusedDate.getMonth())}
                                onChange={(value) => changeShownDate(Number(value), "setMonth")}
                                onMenuOpen={scrollCurrentNavOptionIntoView}
                                options={monthOptions}
                                placeholder="الشهر"
                                className="date-picker-nav-select"
                                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                            />
                        </div>

                        <div className="w-[116px]">
                            <ReactSelect
                                value={String(focusedDate.getFullYear())}
                                onChange={(value) => changeShownDate(Number(value), "setYear")}
                                onMenuOpen={scrollCurrentNavOptionIntoView}
                                options={yearOptions}
                                placeholder="السنة"
                                className="date-picker-nav-select"
                                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                            />
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isNextDisabled}
                        onClick={() => changeShownDate(1, "monthOffset")}
                        className="h-8 w-8 rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                </div>
            );
        },
        [scrollCurrentNavOptionIntoView]
    );

    // Update internal state when value prop changes
    React.useEffect(() => {
        if (value) {
            const parsedDate = parseLocalDate(value);
            if (parsedDate && isValid(parsedDate)) {
                setDate(parsedDate);
                const y = parsedDate.getFullYear();
                const m = String(parsedDate.getMonth() + 1).padStart(2, '0');
                const d = String(parsedDate.getDate()).padStart(2, '0');
                setInputValue(`${y}/${m}/${d}`);
            }
        } else {
            setDate(undefined);
            setInputValue("");
        }
    }, [value]);

    const handleSelect = (selectedDate: Date) => {
        // selectedDate from react-date-range is a Date object
        if (selectedDate) {
            const localDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 12, 0, 0);
            setDate(localDate);
            const formattedDisplay = `${localDate.getFullYear()}/${String(localDate.getMonth() + 1).padStart(2, '0')}/${String(localDate.getDate()).padStart(2, '0')}`;
            setInputValue(formattedDisplay);
            if (onChange) {
                onChange(toLocalISOString(localDate));
            }
            setOpen(false);
        }
    };

    const handleClear = () => {
        setDate(undefined);
        setInputValue("");
        if (onChange) onChange("");
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target;
        let selectionStart = input.selectionStart || 0;
        const rawVal = input.value;

        // Preserve numbers and slashes natively typed by user
        let latinRaw = toLatinNumerals(rawVal).replace(/[-.]/g, '/').replace(/[^\d/]/g, '').replace(/\/+/g, '/');
        if (latinRaw.startsWith('/')) latinRaw = latinRaw.substring(1);

        const parts = latinRaw.split('/');

        const firstPart = parts[0] || '';
        let isYearFirst = false;

        if (firstPart.length === 4) {
            isYearFirst = true;
        } else if (firstPart.length > 0 && (firstPart.startsWith('19') || firstPart.startsWith('20'))) {
            isYearFirst = true;
        } else if (firstPart.length === 2 && parseInt(firstPart, 10) > 31) {
            isYearFirst = true;
        }

        // Apply natural spill-over boundaries
        if (isYearFirst) {
            if (parts[0] && parts[0].length > 4) {
                const p0 = parts[0];
                parts[0] = p0.slice(0, 4);
                parts.splice(1, 0, p0.slice(4));
            }
            if (parts[1] && parts[1].length > 2) {
                const p1 = parts[1];
                parts[1] = p1.slice(0, 2);
                parts.splice(2, 0, p1.slice(2));
            }
            if (parts[2] && parts[2].length > 2) {
                parts[2] = parts[2].slice(0, 2);
            }
        } else {
            if (parts[0] && parts[0].length > 2) {
                const p0 = parts[0];
                parts[0] = p0.slice(0, 2);
                parts.splice(1, 0, p0.slice(2));
            }
            if (parts[1] && parts[1].length > 2) {
                const p1 = parts[1];
                parts[1] = p1.slice(0, 2);
                parts.splice(2, 0, p1.slice(2));
            }
            if (parts[2] && parts[2].length > 4) {
                parts[2] = parts[2].slice(0, 4);
            }
        }

        // Limit to maximum of 3 segments
        const masked = parts.slice(0, 3).join('/');

        setInputValue(masked);

        if (masked === "") {
            handleClear();
        } else {
            const parsedDate = parseLocalDate(masked);
            if (parsedDate && isValid(parsedDate)) {
                setDate(parsedDate);
                if (onChange) {
                    onChange(toLocalISOString(parsedDate));
                }
            }
        }

        // Cursor stabilization when we naturally push the slash over
        if (masked.length > rawVal.length && selectionStart === rawVal.length) {
            selectionStart = masked.length;
        }

        requestAnimationFrame(() => {
            if (inputRef.current) {
                inputRef.current.setSelectionRange(selectionStart, selectionStart);
            }
        });
    };

    const arabicPlaceholder = toArabicNumerals(placeholder);

    return (
        <div className={cn("relative w-full group", className)}>
            <style dangerouslySetInnerHTML={{ __html: calendarStyles }} />
            <Popover open={open} onOpenChange={setOpen}>
                <div className="relative flex items-center">
                    <Input
                        ref={inputRef}
                        type="text"
                        value={toArabicNumerals(inputValue)}
                        onChange={handleInputChange}
                        placeholder={arabicPlaceholder}
                        disabled={disabled}
                        className={cn(
                            "h-12 w-full pl-12 pr-4 text-right font-medium transition-all duration-300",
                            "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800",
                            "rounded-xl border-2 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500",
                            "hover:border-slate-300 dark:hover:border-slate-700",
                            "placeholder:text-slate-400 dark:placeholder:text-slate-600",
                            disabled && "opacity-50 cursor-not-allowed bg-slate-50 dark:bg-slate-900/50"
                        )}
                        dir="ltr"
                    />
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            disabled={disabled}
                            className={cn(
                                "absolute left-1.5 h-9 w-9 p-0 text-slate-400 transition-all duration-300",
                                "hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400",
                                "rounded-lg"
                            )}
                        >
                            <CalendarDays className="h-5 w-5" />
                        </Button>
                    </PopoverTrigger>
                    {inputValue && !disabled && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleClear();
                            }}
                            className="absolute left-10 h-8 w-8 p-0 text-slate-300 hover:text-red-500 hover:bg-transparent transition-colors duration-200"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </Button>
                    )}
                </div>
                <PopoverContent
                    className="w-auto p-0 border-none shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
                    align="start"
                >
                    <Calendar
                        date={date || new Date()}
                        onChange={handleSelect}
                        locale={arSA}
                        weekdayDisplayFormat="iiii" /* Force full day names */
                        showMonthAndYearPickers={true}
                        dayContentRenderer={(day) => <span>{toArabicNumerals(String(day.getDate()))}</span>}
                        navigatorRenderer={renderCalendarNavigator}
                        className="bg-white dark:bg-slate-900"
                    />
                </PopoverContent>
            </Popover>
        </div>
    );
}

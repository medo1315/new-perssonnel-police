import * as React from "react";
import { format, parse, isValid } from "date-fns";
import { arSA } from "date-fns/locale";
import { CalendarDays } from "lucide-react";
import { cn, toArabicNumerals } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

// react-date-range imports
import { Calendar } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

// Minimal CSS overrides strictly for RTL and dark mode wrapper support to use original package styling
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
  
  /* Force text colors in dark mode to not be overridden by inline styles */
  .dark .rdrDayNumber span {
      color: #f1f5f9 !important;
  }
  .dark .rdrDayPassive .rdrDayNumber span {
      color: #475569 !important;
  }
  .dark .rdrDayToday:not(.rdrDayPassive) .rdrDayNumber span {
      color: #60a5fa !important; /* Brighter blue for "Today" in dark mode */
  }
  .dark .rdrSelected ~ .rdrDayNumber span,
  .dark .rdrDayToday:not(.rdrDayPassive) .rdrSelected ~ .rdrDayNumber span {
      color: #ffffff !important;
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
`;

interface MyDatePickerProps {
    value?: string; // Expecting YYYY-MM-DD
    onChange?: (date: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

// Helper to convert Arabic digits to Latin digits
const toLatinNumerals = (str: string) => {
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return str.replace(/[٠-٩]/g, (w) => String(arabicNumerals.indexOf(w)));
};

// Helper to safely parse YYYY-MM-DD, YYYY/MM/DD, or DD/MM/YYYY as local time without any timezone shifts
const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return undefined;

    let year, month, day;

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
        let rawVal = input.value;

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
        let masked = parts.slice(0, 3).join('/');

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
                        className="bg-white dark:bg-slate-900"
                    />
                </PopoverContent>
            </Popover>
        </div>
    );
}


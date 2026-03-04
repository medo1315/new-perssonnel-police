import * as React from "react";
import { format, parse, isValid } from "date-fns";
import { arSA } from "date-fns/locale";
import { Calendar as CalendarIcon, CalendarDays } from "lucide-react";
import { cn, toArabicNumerals } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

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

// Helper to safely parse YYYY-MM-DD or YYYY/MM/DD as local time without any timezone shifts
const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return undefined;

    // 1. Force string to be just the date part if it contains 'T' or time
    // This handles cases where backend sends "2024-03-14T00:00:00.000000Z"
    let cleanDateStr = dateStr;
    if (dateStr.includes('T')) {
        cleanDateStr = dateStr.split('T')[0];
    } else if (dateStr.includes(' ')) {
        cleanDateStr = dateStr.split(' ')[0];
    }

    // 2. Extract YYYY, MM, DD using regex
    const match = cleanDateStr.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (!match) {
        // Fallback (risky but shouldn't happen with standard YYYY-MM-DD)
        const d = new Date(cleanDateStr);
        return isValid(d) ? d : undefined;
    }

    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1; // JS months are 0-indexed
    const day = parseInt(match[3], 10);

    // 3. Construct date at NOON local time to be safe from DST/Timezone shifts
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
                // Ensure manual format for input display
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

    const handleSelect = (selectedDate: Date | undefined) => {
        if (selectedDate) {
            // Force local date to noon before any processing
            const localDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 12, 0, 0);
            setDate(localDate);
            const formattedDisplay = `${localDate.getFullYear()}/${String(localDate.getMonth() + 1).padStart(2, '0')}/${String(localDate.getDate()).padStart(2, '0')}`;
            setInputValue(formattedDisplay);
            if (onChange) {
                onChange(toLocalISOString(localDate));
            }
            setOpen(false);
        } else {
            setDate(undefined);
            setInputValue("");
            if (onChange) onChange("");
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target;
        const selectionStart = input.selectionStart;
        const rawVal = input.value;

        let latinVal = toLatinNumerals(rawVal).replace(/[-.]/g, '/');
        setInputValue(latinVal);

        if (latinVal === "") {
            setDate(undefined);
            if (onChange) onChange("");
        } else if (latinVal.length === 10) {
            const parsedDate = parseLocalDate(latinVal);
            if (parsedDate && isValid(parsedDate)) {
                setDate(parsedDate);
                if (onChange) {
                    onChange(toLocalISOString(parsedDate));
                }
            }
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
                                handleSelect(undefined);
                            }}
                            className="absolute right-12 h-8 w-8 p-0 text-slate-300 hover:text-red-500 hover:bg-transparent transition-colors duration-200"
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
                        mode="single"
                        selected={date}
                        onSelect={handleSelect}
                        initialFocus
                        locale={arSA}
                        className="bg-white dark:bg-slate-900 p-4"
                    />
                </PopoverContent>
            </Popover>
        </div>
    );
}

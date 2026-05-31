import { InertiaLinkProps } from '@inertiajs/react';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function isSameUrl(
    url1: NonNullable<InertiaLinkProps['href']>,
    url2: NonNullable<InertiaLinkProps['href']>,
) {
    return resolveUrl(url1) === resolveUrl(url2);
}

export function resolveUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function normalizeArabic(text: string | undefined | null): string {
    if (!text) return '';
    return text
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/[ة]/g, 'ه')
        .replace(/ـ/g, '')
        .replace(/[\u064B-\u065F]/g, ''); // Remove Harakat/Diacritics
}

/**
 * Build a regex pattern that matches Arabic character variants.
 * Mirrors the backend ArabicHelper::getRegexPattern logic.
 * Searching "احمد" will match "أحمد", "إحمد", "أَحْمَد", etc.
 */
export function getArabicHighlightPattern(text: string | undefined | null): string {
    if (!text || !text.trim()) return '';

    // Remove diacritics (U+064B-U+065F) and kashida (U+0640) from the search term
    const cleaned = text.replace(/[ـً-ٟ]/g, '');

    const chars = Array.from(cleaned);
    let pattern = '';

    for (const char of chars) {
        let charChunk: string;

        if (/[اأإآٱ]/.test(char)) {
            // Alif variants
            charChunk = '[اأإآٱ]';
        } else if (/[ىي]/.test(char)) {
            // Alef Maksura / Yeh
            charChunk = '[ىي]';
        } else if (/[ةه]/.test(char)) {
            // Teh Marbuta / Heh
            charChunk = '[ةه]';
        } else {
            // Escape special regex characters
            charChunk = char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }

        // Append the char (or its variant group) + optional diacritics/kashida
        pattern += charChunk + '[ـً-ٟ]*';
    }

    return pattern;
}

export function toArabicNumerals(num: string | number | undefined | null): string {
    if (num === null || num === undefined) return '';
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(num)
        .replace(/[0-9]/g, (w) => arabicNumerals[+w])
        .replace(/AM/g, 'ص')
        .replace(/PM/g, 'م');
}

export function fromArabicNumerals(text: string | undefined | null): string {
    if (!text) return '';
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return text.replace(/[٠-٩]/g, (w) => arabicNumerals.indexOf(w).toString());
}

export function formatDateArabic(dateStr: string | Date | undefined | null): string {
    if (!dateStr || dateStr === '-') return '-';

    let year, month, day;

    if (dateStr instanceof Date) {
        year = dateStr.getFullYear();
        month = String(dateStr.getMonth() + 1).padStart(2, '0');
        day = String(dateStr.getDate()).padStart(2, '0');
    } else {
        const dateValue = String(dateStr).trim();
        
        // If it looks like an ISO string (contains T), parse it as a Date first
        // to get the correct local components.
        if (dateValue.includes('T')) {
            const date = new Date(dateValue);
            if (!isNaN(date.getTime())) {
                year = date.getFullYear();
                month = String(date.getMonth() + 1).padStart(2, '0');
                day = String(date.getDate()).padStart(2, '0');
            }
        }
        
        // If not already set by ISO parsing, try regex
        if (!year) {
            // Match YYYY-MM-DD or YYYY/MM/DD exactly (no trailing characters like T...)
            let match = dateValue.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
            if (match) {
                year = match[1];
                month = match[2].padStart(2, '0');
                day = match[3].padStart(2, '0');
            } else {
                // Match DD-MM-YYYY or DD/MM/YYYY exactly
                match = dateValue.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
                if (match) {
                    day = match[1].padStart(2, '0');
                    month = match[2].padStart(2, '0');
                    year = match[3];
                } else {
                    // Fallback to Date object for any other format
                    const date = new Date(dateValue);
                    if (isNaN(date.getTime())) return toArabicNumerals(dateValue);
                    year = date.getFullYear();
                    month = String(date.getMonth() + 1).padStart(2, '0');
                    day = String(date.getDate()).padStart(2, '0');
                }
            }
        }
    }

    // In RTL context, output year/month/day so it visually displays as day/month/year
    return toArabicNumerals(`${year}/${month}/${day}`);
}

export function formatDateTimeArabic(dateTimeStr: string | undefined | null): string {
    if (!dateTimeStr || dateTimeStr === '-') return '-';

    const str = String(dateTimeStr).trim();

    // Parse YYYY-MM-DD HH:MM or YYYY-MM-DDTHH:MM (with optional seconds) directly from string
    const match = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[T\s](\d{1,2}):(\d{1,2})/);
    if (match) {
        const year = match[1];
        const month = match[2].padStart(2, '0');
        const day = match[3].padStart(2, '0');
        const hour24 = parseInt(match[4], 10);
        const minute = match[5].padStart(2, '0');
        // Convert to 12-hour format
        const period = hour24 >= 12 ? 'م' : 'ص';
        const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
        const hourStr = String(hour12).padStart(2, '0');
        const datePart = toArabicNumerals(`${year}/${month}/${day}`);
        const timePart = toArabicNumerals(`${hourStr}:${minute}`) + ' ' + period;
        return `${datePart}<br><span class="text-xs text-slate-500">${timePart}</span>`;
    }

    // Fallback: if it's just a date without time, format as date only
    const dateMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (dateMatch) {
        return formatDateArabic(str);
    }

    // Last resort fallback
    return toArabicNumerals(str);
}

/**
 * Safely formats a date for HTML input fields (YYYY-MM-DD)
 * without performing UTC conversion to avoid timezone offsets.
 */
export function formatDateForInput(dateStr: string | Date | undefined | null): string {
    if (!dateStr) return '';

    const date = dateStr instanceof Date ? dateStr : new Date(dateStr);
    if (isNaN(date.getTime())) return '';

    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');

    return `${y}-${m}-${d}`;
}
export function calculateDetailedAgeArabic(birthDateStr: string | Date | undefined | null, targetDateStr: string | Date | undefined | null = new Date()): string {
    if (!birthDateStr || birthDateStr === '-') return '-';
    
    const birthDate = birthDateStr instanceof Date ? birthDateStr : new Date(birthDateStr as string);
    const target = targetDateStr || new Date();
    const targetDate = target instanceof Date ? target : new Date(target as string);
    
    if (isNaN(birthDate.getTime()) || isNaN(targetDate.getTime())) return '-';

    let years = targetDate.getFullYear() - birthDate.getFullYear();
    let months = targetDate.getMonth() - birthDate.getMonth();
    let days = targetDate.getDate() - birthDate.getDate();

    if (days < 0) {
        months -= 1;
        // Approximation: get days in previous month
        const prevMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 0);
        days += prevMonth.getDate();
    }

    if (months < 0) {
        years -= 1;
        months += 12;
    }

    const labels = [];
    if (years > 0) labels.push(`${toArabicNumerals(years)} ${years >= 3 && years <= 10 ? 'سنوات' : 'سنة'}`);
    if (months > 0) labels.push(`${toArabicNumerals(months)} ${months >= 3 && months <= 10 ? 'شهور' : 'شهر'}`);
    if (days > 0) labels.push(`${toArabicNumerals(days)} ${days >= 3 && days <= 10 ? 'أيام' : 'يوم'}`);

    return labels.length > 0 ? labels.join(' و ') : 'أقل من يوم';
}

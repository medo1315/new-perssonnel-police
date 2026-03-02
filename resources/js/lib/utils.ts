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

export function toArabicNumerals(num: string | number | undefined | null): string {
    if (num === null || num === undefined) return '';
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(num).replace(/[0-9]/g, (w) => arabicNumerals[+w]);
}

export function fromArabicNumerals(text: string | undefined | null): string {
    if (!text) return '';
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return text.replace(/[٠-٩]/g, (w) => arabicNumerals.indexOf(w).toString());
}

export function formatDateArabic(dateStr: string | undefined | null): string {
    if (!dateStr || dateStr === '-') return '-';
    // Match YYYY-MM-DD
    const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
        const [_, y, m, d] = match;
        return toArabicNumerals(`${d}-${m}-${y}`);
    }
    return toArabicNumerals(dateStr);
}

export function formatDateTimeArabic(dateTimeStr: string | undefined | null): string {
    if (!dateTimeStr || dateTimeStr === '-') return '-';
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) return toArabicNumerals(dateTimeStr);

    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');

    return toArabicNumerals(`${d}-${m}-${y} ${h}:${min}`);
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

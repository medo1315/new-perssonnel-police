import { toArabicNumerals } from '@/lib/utils';

/**
 * Calculate detailed service information from hire date
 */
export function calculateDetailedService(hireDate: string | Date) {
  const hire = new Date(hireDate);
  const today = new Date();

  let years = today.getFullYear() - hire.getFullYear();
  let months = today.getMonth() - hire.getMonth();
  let days = today.getDate() - hire.getDate();

  if (days < 0) {
    months--;
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += lastMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days };
}

/**
 * Format service duration as a readable string
 */
export function formatDetailedService(hireDate: string | Date): string {
  const { years, months, days } = calculateDetailedService(hireDate);

  const parts = [];
  if (years > 0) parts.push(`${toArabicNumerals(years)} سنة`);
  if (months > 0) parts.push(`${toArabicNumerals(months)} شهر`);
  if (days > 0) parts.push(`${toArabicNumerals(days)} يوم`);

  return parts.length > 0 ? parts.join(' و ') : '٠ يوم';
}

/**
 * Calculate age from birth date
 */
export function calculateDetailedAge(birthDate: string | Date) {
  const birth = new Date(birthDate);
  const today = new Date();

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += lastMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days };
}

/**
 * Format age as a readable string
 */
export function formatDetailedAge(birthDate: string | Date): string {
  const { years, months, days } = calculateDetailedAge(birthDate);

  const parts = [];
  if (years > 0) parts.push(`${toArabicNumerals(years)} سنة`);
  if (months > 0) parts.push(`${toArabicNumerals(months)} شهر`);
  if (days > 0) parts.push(`${toArabicNumerals(days)} يوم`);

  return parts.length > 0 ? parts.join(' و ') : '٠ يوم';
}

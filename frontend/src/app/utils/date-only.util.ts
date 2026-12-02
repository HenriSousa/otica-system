export interface DateOnly {
  year: number;
  month: number;
  day: number;
}

export function parseDateOnly(value?: string): DateOnly | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysPerMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  if (month < 1 || month > 12 || day < 1 || day > daysPerMonth[month - 1]) {
    return null;
  }

  return { year, month, day };
}

export function formatDateOnly(value?: string): string {
  const date = parseDateOnly(value);
  if (!date) {
    return '—';
  }

  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${day}/${month}/${date.year}`;
}
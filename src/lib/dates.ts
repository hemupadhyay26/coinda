export type TimeOfDay = 'dawn' | 'morning' | 'midday' | 'afternoon' | 'evening' | 'night';

const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(new Date());

const utc = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
/** Day 1 is the day the box was started. */
export const dayNo = (start: string, date: string) => Math.max(1, Math.round((utc(date) - utc(start)) / 864e5) + 1);

const format = (date: string, options: Intl.DateTimeFormatOptions) => new Date(date + 'T00:00').toLocaleDateString('en-IN', options);
export const nice = (date: string) => format(date, { weekday: 'short', day: 'numeric', month: 'short' });

export function timeName(hour: number): TimeOfDay {
  if (hour < 5 || hour >= 20) return 'night';
  if (hour < 7) return 'dawn';
  if (hour < 11) return 'morning';
  if (hour < 15) return 'midday';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

/** The date of a day: day 1 is the start itself. */
export const dateOfDay = (start: string, day: number) => new Date(utc(start) + (day - 1) * 864e5).toISOString().slice(0, 10);

/** A calendar month, and which days of the challenge fall in it. */
export interface Month { name: string; full: string; days: number[] }
export function monthsOf(start: string, count: number): Month[] {
  const months = new Map<string, Month>();
  for (let day = 1; day <= count; day++) {
    const date = dateOfDay(start, day);
    const key = date.slice(0, 7);
    if (!months.has(key)) months.set(key, { name: format(date, { month: 'short' }), full: format(date, { month: 'long', year: 'numeric' }), days: [] });
    months.get(key)!.days.push(day);
  }
  return [...months.values()];
}

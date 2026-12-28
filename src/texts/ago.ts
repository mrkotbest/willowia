import type { Language } from '../settings/language.ts';

const MINUTE: number = 60_000;
const HOUR: number = 60 * MINUTE;
const DAY: number = 24 * HOUR;

// After so many days the day itself says more than how long ago it was.
const COUNTED: number = 14;

// "3 days ago" by the calendar of whoever reads it, or the day and the month.
export function ago(time: Date, now: Date, language: Language): string {
  const words = new Intl.RelativeTimeFormat(language, { numeric: 'auto' });
  const passed: number = Math.max(0, now.getTime() - time.getTime());
  const days: number = Math.round((startOfDay(now) - startOfDay(time)) / DAY);

  if (passed < HOUR)
    return words.format(-Math.floor(passed / MINUTE), 'minute');

  if (days < 1)
    return words.format(-Math.floor(passed / HOUR), 'hour');

  if (days < COUNTED)
    return words.format(-days, 'day');

  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(time);
}

function startOfDay(time: Date): number {
  return new Date(time).setHours(0, 0, 0, 0);
}

import { DAYS_KEPT } from '../../books/trash.ts';

const DAY: number = 86_400_000;

// How many days a thing still stays in the trash. The clocks of the browser and the server may differ a little.
export function daysLeft(removed: Date, now: number): number {
  const days: number = Math.ceil((removed.getTime() - now) / DAY) + DAYS_KEPT;

  return Math.min(Math.max(days, 0), DAYS_KEPT);
}

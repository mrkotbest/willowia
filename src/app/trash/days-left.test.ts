import { expect, test } from 'vitest';
import { daysLeft } from './days-left.ts';

const REMOVED: Date = new Date('2026-03-01T12:00:00Z');

test.each([
  ['2026-03-01T12:00:00Z', 30],
  // The clock of the browser is a little behind.
  ['2026-03-01T11:59:50Z', 30],
  ['2026-03-01T12:00:01Z', 30],
  ['2026-03-02T12:00:00Z', 29],
  ['2026-03-28T13:00:00Z', 3],
  ['2026-03-30T12:00:00Z', 1],
  ['2026-03-31T11:00:00Z', 1],
  // Its time is over, and it goes with the next purge.
  ['2026-03-31T18:00:00Z', 0],
  ['2026-04-05T12:00:00Z', 0],
])('at %s a thing deleted at noon on the first of March has %i days left', function run(now: string, days: number): void {
  expect(daysLeft(REMOVED, Date.parse(now))).toBe(days);
});

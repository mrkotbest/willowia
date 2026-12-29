import { expect, test } from 'vitest';
import { isChoice } from './choices.ts';

test('the list beside a card is as wide as its edge can be moved, in whole pixels', function run(): void {
  for (const width of ['200', '288', '480']) {
    expect(isChoice('listWidth', width)).toBe(true);
  }

  for (const width of ['199', '481', '288.5', ' 288', '0x120', '', 288, undefined]) {
    expect(isChoice('listWidth', width)).toBe(false);
  }
});

import { warn } from '../../../parts/notify.ts';

// A key held down at the limit asks again and again, and one word is enough.
const SPACING: number = 1500;

let told: number = 0;

// Says why what was typed or pasted did not go in.
export function refuse(words: string): void {
  const now: number = Date.now();

  if (now - told < SPACING)
    return;

  told = now;
  warn(words);
}

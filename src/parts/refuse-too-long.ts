import { LONGEST_NAME } from '../books/names.ts';
import { fill } from '../texts/fill.ts';
import { warn } from './notify.ts';

// Says so when a name has too many letters. The fields take no more of them than a name can have,
// but a name from before that rule may still be longer.
export function refuseTooLong(name: string, words: string): boolean {
  if (name.length <= LONGEST_NAME)
    return false;

  warn(fill(words, { most: LONGEST_NAME }));

  return true;
}

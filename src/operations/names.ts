import { LONGEST_NAME } from '../books/names.ts';
import { UnusableName } from './unusable-name.ts';

const GAPS: RegExp = /[\s\p{Cc}]+/gu;

// A name is one line, though a pasted one may bring tabs and line breaks along, and what a browser sends is not always text.
export function requireName(name: unknown): string {
  const line: string = typeof name === 'string' ? name.replace(GAPS, ' ').trim() : '';

  if (line === '' || line.length > LONGEST_NAME)
    throw new UnusableName(LONGEST_NAME);

  return line;
}

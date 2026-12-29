import { LONGEST_NAME, toLine } from '../books/names.ts';
import { UnusableName } from './unusable-name.ts';

// What a browser sends is not always text.
export function requireName(name: unknown): string {
  const line: string = typeof name === 'string' ? toLine(name) : '';

  if (line === '' || line.length > LONGEST_NAME)
    throw new UnusableName(LONGEST_NAME);

  return line;
}

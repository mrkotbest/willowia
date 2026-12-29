import { isSameName, toLine } from '../books/names.ts';
import { MOST_HEADINGS } from '../books/section.ts';
import { LONGEST_HEADING } from '../books/text.ts';
import { UnusableValue } from './unusable-value.ts';

// What the texts of a new card are called: each one line, and none twice.
export function requireHeadings(headings: unknown): string[] | undefined {
  if (headings === undefined)
    return undefined;

  if (!Array.isArray(headings) || headings.length > MOST_HEADINGS)
    throw new UnusableValue(`The headings have to be a list of at most ${MOST_HEADINGS}`);

  const lines: string[] = headings.map(requireHeading);

  for (const [place, line] of lines.entries()) {
    const first: number = lines.findIndex(function same(other: string): boolean {
      return isSameName(other, line);
    });

    if (first !== place)
      throw new UnusableValue(`The heading "${line}" is there twice, and the texts of a card cannot share a heading`);
  }

  return lines;
}

function requireHeading(heading: unknown): string {
  const line: string = typeof heading === 'string' ? toLine(heading) : '';

  if (line === '' || line.length > LONGEST_HEADING)
    throw new UnusableValue(`A heading has to be one to ${LONGEST_HEADING} characters long, and not only spaces`);

  return line;
}

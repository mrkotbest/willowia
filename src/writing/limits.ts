import { withoutTabs } from './tabs.ts';

// How many lists and quotes can stand inside one another.
export const DEEPEST: number = 20;

const QUOTE: string = '>';

// What begins a quote or an item of a list, at the place where the search stands.
const MARKER: RegExp = />|(?:[-*+]|\d{1,9}[.)])(?=\s|$)/y;

// Judged without the parser, which a text that is nested too deeply would bring down.
export function nestsTooDeep(body: string): boolean {
  // Where the words of each list and quote that is still open begin.
  const open: number[] = [];

  for (const line of body.split('\n')) {
    const spread: string = withoutTabs(line);
    let place: number = findWords(spread, 0);

    for (let marker: string | undefined = findMarker(spread, place); marker !== undefined; marker = findMarker(spread, place)) {
      while ((open.at(-1) ?? 0) > place) {
        open.pop();
      }

      const end: number = place + marker.length;

      open.push(marker === QUOTE ? end : end + 1);
      place = findWords(spread, end);

      if (open.length > DEEPEST)
        return true;
    }
  }

  return false;
}

function findWords(line: string, from: number): number {
  let place: number = from;

  while (line[place] === ' ') {
    place += 1;
  }

  return place;
}

function findMarker(line: string, place: number): string | undefined {
  MARKER.lastIndex = place;

  return MARKER.exec(line)?.[0];
}

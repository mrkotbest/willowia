import { TooMuchWork } from './too-much-work.ts';

// How many signs of emphasis may be tried for the end of another one in one text, which takes about a second.
const LARGEST_WORK: number = 2_500_000;

// How many letters are looked through in the time of one such sign, and how many are put to the words before them.
const LOOKING: number = 20;
const ADDING: number = 600;

// How deep emphasis may stand inside emphasis.
const DEEPEST_EMPHASIS: number = 20;

const BLANK_LINES: RegExp = /\n(?:[^\S\n]*\n)+[^\S\n]*/g;

const ROW: RegExp = /^ {0,3}(~{3,})/;

// How long the parser is waited for. That is counted in what it does and not in time, so that a text is read, or is not,
// the same way on every machine.
export class Patience {
  private left: number = LARGEST_WORK;

  private depth: number = 0;

  begin(): void {
    this.left = LARGEST_WORK;
    this.depth = 0;
  }

  // The end of emphasis was looked for in these words.
  search(words: string, sign: string): void {
    this.spend(words.split(sign).length - 1);
    this.look(words.length);
  }

  look(letters: number): void {
    this.spend(letters / LOOKING);
  }

  add(letters: number): void {
    this.spend(letters / ADDING);
  }

  // Where the last line is a row of tildes, each of them is tried for the beginning of a passage of code.
  lookAtEnd(source: string): void {
    const last: string = source.slice(source.lastIndexOf('\n') + 1);

    this.look((ROW.exec(last)?.[1]?.length ?? 0) * last.length);
  }

  // The reader looks from each of them to the last one.
  lookAtBlankLines(source: string): void {
    for (const { 0: lines } of source.matchAll(BLANK_LINES)) {
      this.look(lines.length * (lines.split('\n').length - 1));
    }
  }

  enter(): void {
    this.depth += 1;

    if (this.depth > DEEPEST_EMPHASIS)
      throw new TooMuchWork();
  }

  leave(): void {
    this.depth -= 1;
  }

  private spend(work: number): void {
    this.left -= work;

    if (this.left < 0)
      throw new TooMuchWork();
  }
}

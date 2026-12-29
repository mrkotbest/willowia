const TAB: RegExp = /\t/g;

const WIDTH: string = '    ';

// Tabs as the spaces a reader of Markdown takes them for.
export function withoutTabs(words: string): string {
  return words.replace(TAB, WIDTH);
}

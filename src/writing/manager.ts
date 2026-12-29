import { MarkdownManager } from '@tiptap/markdown';
import { createExtensions } from './extensions.ts';
import { limitLexer } from './limit-lexer.ts';
import { Patience } from './patience.ts';
import { keepWordsAsTyped } from './words-as-typed.ts';

// What stands in the way of a text that is written out as words: the signs of markup, and the signs that begin a block.
const SIGNS: RegExp = /[\\*_`[\]~<>&|]/g;

// An address is kept as it was typed, so a backslash inside it would be seen; it has to stop being an address.
const ADDRESS: RegExp = /(?:https?|ftp):(?=\/\/)|www\./gi;

const BLOCK_SIGN: RegExp = /^( {0,3})([-+]|#{1,6})(?=\s|$)/;

const RULE_SIGN: RegExp = /^( {0,3})([-:])(?=[-:\s]*$)/;

const NUMBER_SIGN: RegExp = /^( {0,3}\d{1,9})([.)])(?=\s|$)/;

// The serialiser of the library is in the way of words kept as typed, as it turns an ampersand and the angle brackets
// into entities and puts a backslash before every sign. It is not offered to be replaced, so the method is.
interface Serialiser {
  encodeTextForMarkdown(text: string, node: unknown, parent: unknown): string;
}

interface Part {
  type?: string;
  text?: string;
  marks?: unknown[];
}

function asTyped(text: string): string {
  return text;
}

// Only a text that begins a line can begin a block, and the signs of emphasis that open before a text of emphasis are words.
function beginsLine(node: unknown, parent: unknown): boolean {
  if (((node as Part).marks?.length ?? 0) > 0)
    return false;

  const siblings: Part[] = (parent as { content?: Part[] } | undefined)?.content ?? [];
  let place: number = siblings.indexOf(node as Part) - 1;

  while (siblings[place]?.type === 'text' && siblings[place]?.text?.trim() === '') {
    place -= 1;
  }

  return place < 0 || siblings[place]?.type === 'hardBreak';
}

function withBackslashes(text: string, node: unknown, parent: unknown): string {
  const signed: string = text.replace(SIGNS, '\\$&').replace(ADDRESS, function part(address: string): string {
    return `${address.slice(0, -1)}\\${address.slice(-1)}`;
  });

  return beginsLine(node, parent) ? signed.replace(BLOCK_SIGN, '$1\\$2').replace(NUMBER_SIGN, '$1\\$2').replace(RULE_SIGN, '$1\\$2') : signed;
}

// Writing as typed gives back the words as they stand; writing with backslashes is for the words that would be read as something else.
export function createManager(backslashes: boolean): MarkdownManager {
  const manager = new MarkdownManager({ extensions: createExtensions(), markedOptions: { breaks: true } });
  const patience = new Patience();

  limitLexer(manager, patience);
  keepWordsAsTyped(manager, patience);
  (manager as unknown as Serialiser).encodeTextForMarkdown = backslashes ? withBackslashes : asTyped;

  return manager;
}

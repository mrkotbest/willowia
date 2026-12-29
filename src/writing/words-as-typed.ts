import type { MarkdownManager } from '@tiptap/markdown';
import { findAddress, findLink } from './addresses.ts';
import type { Patience } from './patience.ts';

type Tokenizer = InstanceType<MarkdownManager['instance']['Tokenizer']>;

type Found<Name extends 'html' | 'tag' | 'escape' | 'table' | 'url'> = NonNullable<ReturnType<Tokenizer[Name]>>;

const AMPERSAND: RegExp = /&/g;

const LINE_ENDS: RegExp = /\n+$/;

const BACKTICK: string = '`';

const BREAK: RegExp = /^ *\n/;
const WHITE_SPACE: RegExp = /^\s*/;

const QUOTE: RegExp = /^ {0,3}>/;

const UNDERLINE: RegExp = /^\n {0,3}-{3,} *(?=\n|$)/;

// A header and the line under it say whether a table begins.
const TWO_LINES: RegExp = /^[^\n]*\n[^\n]*/;

// Words up to the next sign that may be more than a word, or up to a break or an address.
const WORDS: RegExp = /^(?:[`~]+|[^`~])(?:(?= *\n)|[\s\S]*?(?:(?=[\\<![`*~_]|(?:https?|ftp):\/\/|www\.|$)|[^ ](?= *\n)))/i;

// What emphasis and a passage that is struck out begin with. An underscore inside a word is a part of it.
const SIGNS: RegExp = /^(?:\*+|_+)/;
const EMPHASIS: RegExp = /^(?:\*+[^\s*]|_+[^\s_])/;
const STRUCK_OUT: RegExp = /^~~?[^\s~]/;
const TILDE: string = '~';
const UNDERSCORE: string = '_';
const WORD_SIGN: RegExp = /^[\p{L}\p{N}]$/u;

// Such a tag may end anywhere.
const LONG_TAG: RegExp = /^<[!?]/;

// The reader decodes entities in words, so an ampersand is written as one to come out as it went in.
function keepAmpersands(raw: string): string {
  return raw.replace(AMPERSAND, '&amp;');
}

// What the parser would take for markup, or smooth over, is words like any others. The tokens are made over before the reader sees them:
// it would turn the tags it knows into formatting, drop the rest and look for each closer through the whole text.
export function keepWordsAsTyped(manager: MarkdownManager, patience: Patience): void {
  const Base = manager.instance.Tokenizer;

  manager.instance.use({
    tokenizer: {
      // A line that defines a link is a line of words, and so is the link that points to it.
      def(): undefined {
        return undefined;
      },
      reflink(): undefined {
        return undefined;
      },
      // The parser would look for the line under a heading from every line on. It ends the words above it, so it is looked for only there.
      lheading(source: string) {
        const words: string = (this.lexer.state.top ? this.rules.block.paragraph : this.rules.block.text).exec(source)?.[0] ?? '';
        const line: string | undefined = UNDERLINE.exec(source.slice(words.length))?.[0];

        return line === undefined ? undefined : { type: 'heading', raw: words + line, depth: 2, text: '', tokens: [] };
      },
      // What stands in a quote and in a table is not looked into, as all of it is kept as it was typed.
      blockquote(source: string) {
        if (!QUOTE.test(source))
          return undefined;

        patience.lookAtEnd(source);

        const raw: string = this.rules.block.blockquote.exec(source)?.[0] ?? '';

        return { type: 'blockquote', raw: raw.replace(LINE_ENDS, ''), text: '', tokens: [] };
      },
      table(source: string) {
        const { inlineQueue } = this.lexer;
        const { length } = inlineQueue;
        const begins: boolean = Base.prototype.table.call(this, TWO_LINES.exec(source)?.[0] ?? '') !== undefined;

        inlineQueue.length = length;

        if (!begins)
          return undefined;

        patience.lookAtEnd(source);

        return { type: 'table', raw: this.rules.block.table.exec(source)?.[0] } as Found<'table'>;
      },
      html(source: string) {
        const found = Base.prototype.html.call(this, source);

        return found ? ({ type: 'rawHtml', raw: found.raw } as unknown as Found<'html'>) : found;
      },
      // The lines of an item come one by one, and each is added to those before it.
      text(source: string) {
        const found = Base.prototype.text.call(this, source);

        patience.add(this.lexer.inlineQueue.at(-2)?.src.length ?? 0);

        return found;
      },
      tag(source: string) {
        if (LONG_TAG.test(source))
          patience.look(source.length);

        const found = Base.prototype.tag.call(this, source);

        return found ? ({ type: 'text', raw: found.raw, text: keepAmpersands(found.raw) } as unknown as Found<'tag'>) : found;
      },
      // In an address no sign means anything, whether it stands alone or behind the words of a link.
      link(source: string) {
        const raw: string | undefined = findLink(source);

        return raw === undefined ? undefined : ({ type: 'link', raw } as Found<'url'>);
      },
      url(source: string) {
        const raw: string | undefined = findAddress(source);

        return raw === undefined ? undefined : ({ type: 'link', raw } as Found<'url'>);
      },
      emStrong(source: string, masked: string, before: string = '') {
        // A row of signs is tried from each of them on.
        patience.look(SIGNS.exec(source)?.[0].length ?? 0);

        const sign: string = source.charAt(0);

        if (!EMPHASIS.test(source) || (sign === UNDERSCORE && WORD_SIGN.test(before)) || masked.charAt(masked.length - source.length) !== sign)
          return undefined;

        patience.enter();

        const found = Base.prototype.emStrong.call(this, source, masked, before);

        patience.leave();
        patience.search(found?.raw ?? source, sign);

        return found;
      },
      del(source: string, masked: string, before: string = '') {
        if (!STRUCK_OUT.test(source))
          return undefined;

        patience.enter();

        const found = Base.prototype.del.call(this, source, masked, before);

        patience.leave();
        patience.search(found?.raw ?? source, TILDE);

        return found;
      },
      // At every line end the parser looks whether anything but white space follows.
      br(source: string) {
        if (BREAK.test(source))
          patience.look(WHITE_SPACE.exec(source)?.[0].length ?? 0);

        return Base.prototype.br.call(this, source);
      },
      codespan(source: string) {
        const found = Base.prototype.codespan.call(this, source);

        if (!found && source.startsWith(BACKTICK))
          patience.look(source.length);

        return found;
      },
      // A backslash before a sign only says that the sign is a word, and is no word itself.
      escape(source: string) {
        const found = Base.prototype.escape.call(this, source);

        return found ? ({ type: 'text', raw: found.raw, text: keepAmpersands(found.text) } as unknown as Found<'escape'>) : found;
      },
      inlineText(source: string) {
        const raw: string | undefined = WORDS.exec(source)?.[0];

        return raw === undefined ? undefined : { type: 'text', raw, text: keepAmpersands(raw), escaped: false };
      },
    },
  });
}

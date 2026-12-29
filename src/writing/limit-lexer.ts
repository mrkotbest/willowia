import type { MarkdownManager } from '@tiptap/markdown';
import type { Patience } from './patience.ts';

type Lexer = MarkdownManager['instance']['Lexer'];

type Rules = InstanceType<MarkdownManager['instance']['Tokenizer']>['rules'];

const NEVER: RegExp = /(?!)/g;

// The name in an address of mail, whose underscores are no emphasis but for those before it.
const MAIL_NAME: RegExp = /(?<![\w.+-])(_*)([a-z\d.+-][\w.+-]*)(?=@[\w-]+\.)/gi;

// What the rule of a table says of the lines under its header.
const CELLS: string = '(?:\\n((?:(?! *\\n|';
const LINE_END: string = '(?:\\n|$)';

// The parser covers what emphasis does not reach into, such as an address, and writes the whole text anew for each such place.
// Here all of them are covered at once.
export function limitLexer(manager: MarkdownManager, patience: Patience): void {
  const Base: Lexer = manager.instance.Lexer;
  let covered: Rules['inline'] | undefined;

  manager.instance.Lexer = class LimitedLexer extends Base<string, string> {
    constructor(options?: ConstructorParameters<typeof Base<string, string>>[0]) {
      super(options);

      const { rules } = (this as unknown as { tokenizer: { rules: Rules } }).tokenizer;

      covered = rules.inline;
      rules.inline = { ...rules.inline, anyPunctuation: NEVER, blockSkip: NEVER };
      rules.block = { ...rules.block, paragraph: withoutCells(rules.block) };
      patience.begin();
    }

    override lex(source: string): ReturnType<InstanceType<Lexer>['lex']> {
      patience.lookAtEnd(source);
      patience.lookAtBlankLines(source);

      return super.lex(source);
    }
  } as Lexer;

  manager.instance.use({
    hooks: {
      emStrongMask(source: string): string {
        return covered === undefined ? source : source.replace(covered.anyPunctuation, hide).replace(covered.blockSkip, cover).replace(MAIL_NAME, joinName);
      },
    },
  });
}

// A paragraph ends where a table begins. The parser looks through all of the table for that, from every line above it,
// where its header and the line under it are enough.
function withoutCells({ paragraph, table }: Rules['block']): RegExp {
  const cells: string = table.source.slice(table.source.indexOf(CELLS));

  return new RegExp(paragraph.source.replace(cells, LINE_END), paragraph.flags);
}

// What is hidden stays as long as it was, or the emphasis before it would be found in a wrong place.
function hide(found: string): string {
  return '+'.repeat(found.length);
}

function joinName(_: string, before: string, name: string): string {
  return before + name.replaceAll('_', '+');
}

function cover(found: string): string {
  return `[${'a'.repeat(found.length - 2)}]`;
}

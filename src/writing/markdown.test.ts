import { MarkdownManager } from '@tiptap/markdown';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { checkFits, everyKind, levelsOf, mustRead, shownOf, writeBody } from '../../tools/documents.ts';
import { LONGEST_TEXT, toBody } from '../books/text.ts';
import { log } from '../log.ts';
import { withoutBlanks } from './blanks.ts';
import { DEEPEST } from './limits.ts';
import { readBody } from './markdown.ts';
import type { Written } from './written.ts';

const ALLOWED_NODES: string[] = ['doc', 'paragraph', 'text', 'hardBreak', 'bulletList', 'orderedList', 'listItem'];
const ALLOWED_MARKS: string[] = ['bold', 'italic'];

afterEach(function restore(): void {
  vi.restoreAllMocks();
});

// The words of a document without the spaces at the ends of its lines, which are not written.
function spaced(document: Written): string {
  return shownOf(document).replace(/[^\S\n]+(?=\n|$)/g, '');
}

// A list of the given depth, each level inside the item of the one above it.
function nested(kinds: ('-' | '1.')[]): string {
  let indent: string = '';
  const lines: string[] = [];

  for (const [level, kind] of kinds.entries()) {
    lines.push(`${indent}${kind} level ${level + 1}`);
    indent += ' '.repeat(kind.length + 1);
  }

  return lines.join('\n');
}

function repeated(kind: '-' | '1.', count: number): ('-' | '1.')[] {
  return Array.from({ length: count }, function same(): '-' | '1.' {
    return kind;
  });
}

function alternating(count: number): ('-' | '1.')[] {
  return Array.from({ length: count }, function pick(_: unknown, index: number): '-' | '1.' {
    return index % 2 === 0 ? '-' : '1.';
  });
}

// What the editor offers: reading and writing give back the very same text.
const HELD: [string, string][] = [
  ['one word', 'Anna'],
  ['a sentence', 'Anna walked to the lighthouse.'],
  ['two paragraphs', 'Anna walked.\n\nMark waited.'],
  ['three paragraphs', 'One.\n\nTwo.\n\nThree.'],
  ['bold', 'Anna is **tall** and quiet'],
  ['italic', 'Anna is *tall* and quiet'],
  ['bold and italic together', 'Anna is ***tall*** and quiet'],
  ['bold inside italic', 'Anna is *very **tall** indeed*'],
  ['italic inside bold', 'Anna is **very *tall* indeed**'],
  ['bold at the start', '**Anna** is tall'],
  ['italic at the end', 'Anna is *tall*'],
  ['both kinds of emphasis in a paragraph', 'a **b** c *d* e ***f*** g'],
  ['a bulleted list', '- Anna\n- Mark'],
  ['a numbered list', '1. Anna\n2. Mark'],
  ['a list that starts at another number', '5. Anna\n6. Mark'],
  ['a list that starts at zero', '0. Anna\n1. Mark'],
  ['a long numbered list', Array.from({ length: 12 }, function item(_: unknown, index: number): string {
    return `${index + 1}. item`;
  }).join('\n')],
  ['bold in an item', '- **Anna**\n- *Mark*'],
  ['a list after a paragraph', 'Who came:\n\n- Anna\n- Mark'],
  ['a paragraph after a list', '- Anna\n- Mark\n\nThey sat down.'],
  ['a bulleted list in a bulleted one', '- Anna\n  - Mark'],
  ['a numbered list in a numbered one', '1. Anna\n   1. Mark'],
  ['a numbered list in a bulleted one', '- Anna\n  1. Mark'],
  ['a bulleted list in a numbered one', '1. Anna\n   - Mark'],
  ['items on two levels', '- a\n  - b\n  - c\n- d'],
  ['three levels', nested(['-', '-', '-'])],
  ['three mixed levels', nested(['-', '1.', '-'])],
  ['a line break in a paragraph', 'Anna walked\nMark waited'],
  ['two line breaks in a paragraph', 'a\nb\nc'],
  ['a line break in an item', '- Anna\n  walked'],
  ['a line break in a numbered item', '1. Anna\n   walked'],
  ['two paragraphs in an item', '- Anna\n\n  walked\n- Mark'],
  ['two paragraphs in a numbered item', '1. Anna\n\n   walked\n2. Mark'],
  ['a list inside a list inside a paragraph run', 'a\n\n- b\n  - c\n\nd'],
  ['twenty levels of bullets', nested(repeated('-', DEEPEST))],
  ['twenty levels of numbers', nested(repeated('1.', DEEPEST))],
  ['twenty mixed levels', nested(alternating(DEEPEST))],
  ['a word with a sign inside it', 'snake_case_name and 2*3'],
  ['Russian words', 'Анна пришла к маяку'],
  ['an emoji', 'Anna 😀 came'],
];

interface Case {
  name: string;
  typed: string;
  // The words of the document that is read.
  shown: string;
  // What is written back.
  written: string;
}

// By default a document shows the words as typed, its paragraphs on lines of their own, and is written as typed.
function kept(name: string, typed: string, shown?: string, written?: string): Case {
  return { name, typed, shown: shown ?? typed.replace(/\n{2,}/g, '\n'), written: written ?? typed };
}

// What the editor cannot hold: the document has the words as they were typed, and so has what is written back.
// Only a backslash before a sign is no word: it says that the sign is one.
const KEPT: Case[] = [
  kept('a heading', '# The lighthouse'),
  kept('a small heading', '###### The lighthouse'),
  kept('a heading with closing signs', '## The lighthouse ##'),
  kept('a heading with bold in it', '# The **lighthouse**'),
  kept('a heading underlined by equals signs', 'The lighthouse\n========='),
  kept('a heading underlined by dashes', 'The lighthouse\n---'),
  kept('a quote', '> Anna said no.\n> Mark left.'),
  kept('a quote in a quote', '>> Anna said no.'),
  kept('a list in a quote', '> - Anna\n> - Mark'),
  kept('bold in a quote', '> Anna is **tall**'),
  kept('inline code', 'Press `Enter` to go on'),
  kept('inline code with a backtick', '``a ` b``'),
  kept('inline code with a sign of markup', 'Type `a < b` and `<b>`'),
  kept('a fenced block', '```js\nconst anna = 1;\n```'),
  kept('a block fenced with tildes', '~~~\nAnna\n~~~'),
  kept('a fenced block with an empty line in it', '```\nAnna\n\nMark\n```\n\nLena'),
  kept('an indented block', 'Example:\n\n    Anna walked'),
  kept('a table', '| name | place |\n|---|---|\n| Anna | lighthouse |'),
  kept('a table with an entity', '| a &lt; b | c |\n|---|---|'),
  kept('a rule of dashes', '---'),
  kept('a rule of stars', '***'),
  kept('a rule of underscores', '___'),
  kept('strikethrough', '~~Anna~~ left'),
  kept('task boxes', '- [x] light the lamp\n- [ ] call Mark', '• [x] light the lamp\n• [ ] call Mark'),
  kept('the box of a task over a table, in a list with empty lines', '- [x] Имя | Рост\n  ---|---\n  Анна | 5\n\n- [ ] Марк', '• [x] Имя | Рост\n---|---\nАнна | 5\n• [ ] Марк', '- [x] Имя | Рост\n  ---|---\n  Анна | 5\n- [ ] Марк'),
  kept('an address of mail with underscores after a dot', 'anna._berg_@example.com'),
  kept('an address of mail with two underscores at each side', 'anna.__berg__@example.com и слово_ в конце'),
  kept('an address of mail that goes on after its underscores', 'anna._berg_.x@example.com'),
  kept('an emoji behind a backslash, with bold before it', '**Анна** и \\😀 Марк', 'Анна и \\😀 Марк'),
  kept('a box in the middle of a list', '- [x] a\n- b', '• [x] a\n• b'),
  kept('spread boxes', '- [x] a\n\n- [ ] b', '• [x] a\n• [ ] b', '- [x] a\n- [ ] b'),
  kept('a box in a list in a list', '- [x] a\n  - [ ] b', '• [x] a\n• [ ] b'),
  kept('a box before a heading', '- [x] # The lighthouse', '• [x] # The lighthouse'),
  kept('a box in a numbered list', '1. [x] a', '• [x] a'),
  kept('a box before a table', '- [x] |\n  :-', '• [x] |\n:-'),
  kept('a heading in an item', '- # The lighthouse', '• # The lighthouse'),
  kept('a heading and words in an item', '- # The lighthouse\n  Anna', '• # The lighthouse\nAnna', '- # The lighthouse\n\n  Anna'),
  kept('a heading in a numbered item', '1. # The lighthouse', '• # The lighthouse'),
  kept('a quote in an item', '- > Anna said no.', '• > Anna said no.'),
  kept('a block in an item', '- ```\n  Anna\n  ```', '• ```\nAnna\n```'),
  kept('a link', 'See [the lighthouse](https://example.com).'),
  kept('a link with a title', '[a](http://x "title")'),
  kept('a link with a sign inside', '[a &lt; b](http://x)'),
  kept('a reference link', '[the lighthouse][1]\n\n[1]: https://example.com'),
  kept('a definition of a link', '[1]: https://example.com'),
  kept('a definition with a title', '[a]: http://x "Title"'),
  kept('a definition of a note', '[^1]: a note'),
  kept('a note', 'Anna[^1]\n\n[^1]: a note'),
  kept('two definitions of one link', '[1]: https://one.example\n\n[1]: https://two.example'),
  kept('an autolink', '<https://example.com>'),
  kept('an address', 'https://example.com'),
  kept('a picture', '![the lighthouse](https://example.com/a.png)'),
  kept('a picture in words', 'Look ![the lighthouse](https://example.com/a.png) here'),
  kept('a reference picture', '![the lighthouse][1]\n\n[1]: https://example.com/a.png'),
  kept('an HTML block', '<div>Anna</div>'),
  kept('an HTML block that does not end', '<p>Anna\nwalked'),
  kept('an HTML block in a quote', 'Anna said:\n> <p>no\nand left', 'Anna said:\n> <p>no\nand left', 'Anna said:\n\n> <p>no\nand left'),
  kept('a break tag', '<br>'),
  kept('inline HTML', 'Anna is <b>tall</b> and <i>quiet'),
  kept('a closing tag alone', 'a </b> b'),
  kept('a less-than sign', 'a < b'),
  kept('a greater-than sign', 'a > b'),
  kept('an HTML comment', '<!-- a note -->'),
  kept('an entity of an ampersand', 'Anna &amp; Mark'),
  kept('an entity of a less-than sign', 'a &lt; b'),
  kept('an entity of a greater-than sign', 'a &gt; b'),
  kept('an entity of a tag', '&lt;b&gt;'),
  kept('a named entity', 'Anna &copy; Mark'),
  kept('the name of a space alone', 'Anna\n\n&nbsp;\n\nMark', undefined, 'Anna\n\n\\&nbsp;\n\nMark'),
  kept('a numbered entity', 'Anna &#169; Mark'),
  kept('an ampersand', 'Anna & Mark'),
  kept('an ampersand before a word', 'Anna &mark'),
  kept('a backslash before a sign', '\\*Anna\\*', '*Anna*'),
  kept('an escaped underscore', 'a\\_b', 'a_b', 'a_b'),
  kept('two backslashes', '\\\\server and a\\_b', '\\server and a_b', '\\server and a_b'),
  kept('four backslashes', '\\\\\\\\server', '\\\\server'),
  kept('a backslash in a table', '| \\\\server | a\\_b |\n|---|---|'),
  kept('a backslash in an indented block', 'Path:\n\n    \\\\server\\_1'),
  kept('a backslash in a quote', '> \\\\server'),
  kept('a backslash that is only a backslash', 'C:\\Anna\\Mark'),
  kept('a star that stands alone', '2 * 2'),
  kept('stars that stand alone', 'a * b ** c'),
  kept('a star that opens nothing', '*a *a'),
  kept('an underscore that stands alone', 'a _ b'),
  kept('a tilde that stands alone', 'a ~ b'),
  kept('a bracket that is no link', '[not a link]'),
  kept('a dash and a space at the start of plain words', '\\- Anna', '- Anna'),
  kept('a number and a dot at the start of plain words', '2024\\. A year', '2024. A year'),
  kept('a hash at the start of plain words', '\\#Anna', '#Anna', '#Anna'),
  kept('a greater-than sign at the start of plain words', '\\> Anna', '> Anna', '> Anna'),
  kept('a dash that begins no item', '-Anna'),
  kept('a number that begins no item', '1.Anna'),
  kept('a hash that begins no heading', '#Anna'),
  kept('leading spaces', '  Anna'),
  kept('leading spaces on a line after a break', 'Anna\n  Mark'),
  kept('a tab at the start', '\tAnna'),
  kept('a tab at the start of every paragraph', '\tAnna came.\n\n\tMark waited.\n\n2 * 3'),
  kept('emphasis inside a Russian word', 'ма**ленький** дом и до*ро*га', 'маленький дом и дорога'),
  kept('underscores inside a Russian word', 'ма_ленький_ дом'),
  kept('an emphasis that does not close', 'Anna is **tall'),
];

// What is read once and must be written in a form that stays: nothing more is asked of these.
const SETTLED: string[] = [
  'Anna\n\n\n\nMark',
  'Anna   \nMark   ',
  'Anna  \nMark',
  '   \n\nAnna',
  'Anna\n\n\u00a0\n\nMark',
  '__Anna__ and _Mark_',
  '* a\n* b',
  '+ a\n+ b',
  '1) a\n2) b',
  '- a\n\n- b',
  '- a\n- b\n\n\n- c',
  '- a\n    - b',
  '- a\n\t- b',
  '1. a\n1. b\n1. c',
  '10. a\n11. b',
  '- a\n  - b\n\n    c',
  '-\n- b',
  '1.\n2. b',
  '- a\n  1. b\n  2. c\n- d',
  '1. a\n   - b\n   - c\n2. d',
  '- a\n  - b\n    - c\n      - d\n        - e',
  'a\n- b',
  'a\n1. b',
  'a\n\n---\n\nb',
  'a\n***\nb',
  'Anna\n# heading\nMark',
  'Anna\n> quote\nMark',
  'Anna\n```\ncode\n```\nMark',
  '- a\n- b\nplain',
  '- a\n\n```\ncode\n```\n\n- b',
  '- **a**\n  - *b*\n    - ***c***',
  '- a\n  b\n  c\n- d',
  '> - a\n> - b',
  '> 1. a\n> 2. b',
  '| a |\n|---|\n| b |\n\n- c',
  '- | a |\n  |---|\n  | b |',
  '***',
  '**',
  '*',
  '_',
  '__',
  '___',
  '*a*b*c*',
  '**a**b**c**',
  '***a** b*',
  '***a* b**',
  '*a **b***',
  'a*b*c',
  '*a\n\n*b',
  '**a\n\nb**',
  '<',
  '>',
  '&',
  '&;',
  '&&amp;',
  '&amp;amp;',
  '&amp;lt;',
  '&#38;',
  '&#x26;',
  '&nbsp;',
  '&unknown;',
  '<<>>',
  '<a href="x">y</a>',
  '<a href="javascript:alert(1)">y</a>',
  '[y](javascript:alert(1))',
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '<div onclick="alert(1)">a</div>',
  '<!--',
  '<![CDATA[x]]>',
  '<?php echo 1; ?>',
  '`',
  '``',
  '```',
  '````\nx\n```\ny\n````',
  '~~',
  '~~a',
  '[',
  ']',
  '[]',
  '[a]',
  '[a](',
  '[a]()',
  '![',
  '![]()',
  '[a]: <b>',
  '[a]:',
  '@[ada|Anna] came',
  '@[x|y]',
  '@[|]',
  '@',
  '@Anna',
  'mail anna@example.com',
  'a\\',
  '\\',
  '\\\\',
  '\\a',
  '\\\n',
  'a\\\nb',
  '\u00a0Anna',
  'Anna\u00a0\u00a0',
  '- Anna\u00a0',
  '- a\n  - b\u00a0\n3. c',
  '\u00a0Anna\u00a0',
  'one\u2028two',
  '\u200bAnna',
  'a\u0301',
  '😀',
  'Анна и Марк',
  '*Анна*и**Марк**',
  'ма*лень*кий',
  '    indented',
  '     five',
  '\n\n\nAnna',
  'Anna\n\n\n',
  '\n',
  ' ',
  '#',
  '# ',
  '>',
  '> ',
  '|',
  '| a |',
  '|a|b|\n|-|-|',
  '- - - -',
  '- - a',
  '1. 1. a',
  '- 1. a',
  '- > a',
  '> > a',
  '> - > a',
  '    - a',
  '-',
  '--',
  '- -',
  '==',
  'a\n==',
  'a\n--',
  'a\n- - -',
  '- a\n---\n- b',
  '1. a\n\n   ---\n2. b',
  '- a\n  ```\n  x\n  ```\n- b',
  '- a\n\n      code in item\n- b',
  '1. a\n\n   > quote\n2. b',
  Array.from({ length: 30 }, function line(_: unknown, index: number): string {
    return `${index % 3 === 0 ? '- ' : index % 3 === 1 ? '1. ' : ''}line ${index}`;
  }).join('\n'),
];

// What a person or an assistant may bring in, which must never become anything but words.
const HOSTILE_WORDS: string[] = [
  '<script>alert(1)</script>',
  '<script src=https://example.com/x.js></script>',
  '<img src=x onerror=alert(1)>',
  '<svg onload=alert(1)>',
  '<div onclick="alert(1)">Anna</div>',
  '<a href="javascript:alert(1)" onclick="alert(2)">Anna</a>',
  '[Anna](javascript:alert(1))',
  '[Anna](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)',
  '![Anna](x" onerror="alert(1))',
  '<iframe src="javascript:alert(1)"></iframe>',
  '<style>body { display: none }</style>',
  '<b onmouseover=alert(1)>Anna</b>',
  '- <script>alert(1)</script>',
  '> <script>alert(1)</script>',
  '**<script>alert(1)</script>**',
  '`<script>alert(1)</script>`',
  '&lt;script&gt;alert(1)&lt;/script&gt;',
  '<scr<script>ipt>alert(1)</scr</script>ipt>',
  '<<script>script>alert(1)<</script>/script>',
];

describe('what the editor offers', function offered(): void {
  test.each(HELD)('%s is written as it was read', function same(_: string, body: string): void {
    const document: Written = mustRead(body);

    checkFits(document);
    expect(writeBody(document)).toBe(body);
  });

  test('the document of a list holds a list, and one that starts at another number says where', function lists(): void {
    expect(mustRead('5. a\n6. b')).toEqual({
      type: 'doc',
      content: [
        {
          type: 'orderedList',
          attrs: { start: 5 },
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'b' }] }] },
          ],
        },
      ],
    });
  });

  test('bold and italic are marks, and nothing else is', function marks(): void {
    const document: Written = mustRead('a **b** *c* ***d***');
    const found: Set<string> = new Set();

    everyKind(document, new Set(), found);

    expect([...found].sort()).toEqual(['bold', 'italic']);
  });

  test('underscores are italic before an at sign too, where no address of mail follows', function at(): void {
    expect(writeBody(mustRead('_Анна_@Марк'))).toBe('*Анна*@Марк');
    expect(writeBody(mustRead('_Anna_@Mark'))).toBe('*Anna*@Mark');
  });

  test('twenty levels deep are twenty levels in the document', function deep(): void {
    expect(levelsOf(mustRead(nested(repeated('-', DEEPEST))))).toBe(DEEPEST);
  });

  test('an empty text is an empty document, not nothing', function empty(): void {
    const document: Written | null = readBody('');

    expect(document).not.toBeNull();
    expect(shownOf(document!)).toBe('');
    expect(writeBody(document!)).toBe('');
    checkFits(document!);
  });

  test('white space at the end of a line is not kept, and at the start of it is', function ends(): void {
    expect(writeBody(mustRead('Anna\u00a0\u00a0'))).toBe('Anna');
    expect(writeBody(mustRead('Anna\u00a0\u00a0\nMark'))).toBe('Anna\nMark');
    expect(writeBody(mustRead('\u00a0Anna'))).toBe('\u00a0Anna');
  });

  test('the white space that ends a list is no paragraph after it', function list(): void {
    expect(mustRead('- Anna\u00a0').content).toHaveLength(1);
    expect(mustRead('- a\n  - b\u00a0').content).toHaveLength(1);
    expect(mustRead('- Anna\n\n\u00a0\n\nMark').content).toHaveLength(2);
  });

  test('a text of spaces and lines only is empty as well', function blank(): void {
    expect(writeBody(mustRead('  \n\n   \n'))).toBe('');
  });
});

describe('what the editor cannot hold', function cannotHold(): void {
  test.each(KEPT)('$name stays as the words it was typed in', function words({ typed, shown }: Case): void {
    const document: Written = mustRead(typed);

    checkFits(document);
    expect(shownOf(document)).toBe(shown);
  });

  test.each(KEPT)('$name is written so that it is read as the same words', function again({ typed, shown, written }: Case): void {
    const first: string = writeBody(mustRead(typed));
    const second: string = writeBody(mustRead(first));

    expect(first).toBe(written);
    expect(second).toBe(first);
    expect(writeBody(mustRead(second))).toBe(first);
    expect(shownOf(mustRead(first))).toBe(shown);
  });
});

describe('any text', function any(): void {
  test.each(SETTLED.map(function bodyOf(body: string): [string] {
    return [body];
  }))('%j fits the editor and is the same after every pass', function fits(body: string): void {
    const document: Written = mustRead(body);

    checkFits(document);

    const first: string = writeBody(document);
    const second: string = writeBody(mustRead(first));

    expect(first).toBe(toBody(first));
    expect(first).not.toMatch(/^\n|\n$| \n| $/);
    expect(second).toBe(first);
    expect(writeBody(mustRead(second))).toBe(first);
    expect(spaced(withoutBlanks(mustRead(first)))).toBe(spaced(withoutBlanks(document)));
    expect(levelsOf(withoutBlanks(mustRead(first)))).toBe(levelsOf(withoutBlanks(document)));
  });

  test('no document holds a hidden blank paragraph in what is written', function blanks(): void {
    const document: Written = {
      type: 'doc',
      content: [
        { type: 'paragraph' },
        { type: 'paragraph', content: [{ type: 'text', text: 'Anna' }] },
        { type: 'paragraph' },
        { type: 'paragraph', content: [{ type: 'text', text: 'Mark   ' }] },
      ],
    };

    expect(writeBody(document)).toBe('Anna\n\nMark');
  });
});

describe('what would run', function hostile(): void {
  test.each(HOSTILE_WORDS)('%j becomes words and nothing else', function words(body: string): void {
    const document: Written = mustRead(body);
    const nodes: Set<string> = new Set();
    const marks: Set<string> = new Set();

    everyKind(document, nodes, marks);
    checkFits(document);

    expect([...nodes].filter(function unknown(type: string): boolean {
      return !ALLOWED_NODES.includes(type);
    })).toEqual([]);
    expect([...marks].filter(function unknown(type: string): boolean {
      return !ALLOWED_MARKS.includes(type);
    })).toEqual([]);
    expect(JSON.stringify(document)).not.toMatch(/"(href|src|onerror|onclick|onload)"/);
  });

  test.each(HOSTILE_WORDS)('%j is written back as it was typed', function same(body: string): void {
    expect(writeBody(mustRead(body))).toBe(body);
  });
});

// What would keep the parser busy for long, or bring it down.
const TOO_MUCH: [string, string][] = [
  ['3,000 quote signs', '>'.repeat(3000)],
  ['a list 160 levels deep', Array.from({ length: 160 }, function level(_: unknown, index: number): string {
    return `${'  '.repeat(index)}- item`;
  }).join('\n')],
  ['a list 21 levels deep', nested(repeated('-', DEEPEST + 1))],
  ['2,300 words that each open emphasis', '*a '.repeat(2300)],
  ['openers inside openers, closed at the very end', '*a '.repeat(1000) + 'a* '.repeat(1000)],
  ['openers of four signs, closed by two', '****a** '.repeat(4000)],
  ['signs between marks of punctuation', '~~ .*'.repeat(4000)],
  ['signs after a dot, that open and never close', 'a.***'.repeat(4000)],
  ['a row of a hundred thousand underscores after a word', `a ${'_'.repeat(LONGEST_TEXT - 2)}`],
  ['a row of backticks before each word, never closed', '\\``a'.repeat(20000)],
  ['a passage of code with 7,000 blank lines and a hundred thousand spaces', `\`\`\`\n${'\n'.repeat(7000)}${' '.repeat(92000)}a`],
  ['a passage of code with a hundred thousand blank lines', `\`\`\`${'\n'.repeat(LONGEST_TEXT - 4)}a`],
  ['a row of tildes at the end, with words after it', `a\n${'~'.repeat(30000)}${'# |'.repeat(20000)}`],
  ['a text past the limit', 'a'.repeat(LONGEST_TEXT + 1)],
];

// Mostly less than a second on a desk computer, and twenty and more where the parser is left to itself. In milliseconds.
const SOON: number = 8000;

// What the parser would be busy with for many seconds if it were left to it.
const HARD: [string, string][] = [
  ['a table of a thousand lines and as many cells in each', `${'|a'.repeat(2000)}\n${'|-'.repeat(2000)}\n${'|b\n'.repeat(5000)}`],
  ['a long address that ends in entities', `www.a${'&a;'.repeat(30000)}`],
  ['a long address that ends in dots', `http://a${'.'.repeat(99990)}`],
  ['a hundred thousand spaces in the middle of a line', `a${' '.repeat(99998)}b`],
  ['emphasis in emphasis, each before an at sign', '_a '.repeat(19) + 'b_@ '.repeat(19)],
  ['a long word before an at sign', `${'a'.repeat(99998)}@b`],
  ['25,000 links that are never closed', '[a]('.repeat(25000)],
  ['33,000 backticks that stand apart', '`a '.repeat(33000)],
  ['48,000 escaped signs in one paragraph', '\\*'.repeat(48000)],
  ['an item continued by 10,000 lines', `- a\n${'b, c, d\n'.repeat(10000)}`],
  ['16,000 rules between words', 'x\n***\n'.repeat(16000)],
  ['33,000 lines that could each be the header of a table', '--\n'.repeat(33000)],
  ['12,000 quotes that hold a list and go on below it', '> - a\nb\n'.repeat(12000)],
];

// Lines an author might write, each of them put together to a text of the longest length without an empty line.
const ORDINARY: string[] = [
  '«*Странно...*» — подумала Анна и ушла в дом.',
  '"**Stop!**" she said, and walked on to the lighthouse.',
  '— **Стой!**, — крикнула Анна и побежала вниз.',
  '*улыбается.* «Привет!»',
  '*(машет рукой)*. Как ты?',
  '**«Маяк»**, *«Берег»*, **«Порт»**',
  'Он сказал: «***!» и ушёл.',
  '**Анна:** Привет, сказала она и ушла.',
  '- **Анна** пришла *домой* поздно',
  '— Да, — сказала она.',
  '\\- Привет, - сказала Анна.',
  'C:\\books\\anna\\1.txt',
  'Анна ушла к морю и долго молчала там.\\',
  'Анна <3 Марк, и он это знает давно.',
  'Он набрал `help` и подождал ответа.',
  'Анна ушла.\n***',
  '| **Анна** | высокая |',
  '[Анна] вошла в дом [тихо] и села.',
  'Смотри [сайт](https://example.com/a_b) и https://example.org/x_y_z.',
  'Пиши на anna_berg@example.com, если что.',
  'Анна 😀 **сказала 😀** «*Привет* 😀»',
  '~~Анна~~ Марк пришёл **поздно**, ~~не~~ рано.',
  'снег_и_лёд, 2*3, ____________',
  'Глава 1 .......................... 5',
];

// Signs that begin emphasis which never ends, a few of them in a long text.
const PLAIN: string = 'Анна ушла к морю и долго молчала там, а потом вернулась.\n';
const SELDOM: string[] = ['слово*, ', '*Примечание ', '_vasya ', '~1200 г. ', '**Анна:**Привет '];

// An ordinary chapter on one line: quotes, brackets, dialogue and links.
const PROSE: string = '«Привет», — сказала Анна (тихо) и [ушла](https://example.com/a_b) к *маяку*, где ждал **Марк**. '.repeat(1000);

// What the parser is given, though it asks for some time: texts that are only long, or that have many signs which find their partners.
const NOT_TOO_MUCH: [string, string][] = [
  ['a chapter of Russian words on one line', PROSE],
  ['a chapter of a hundred thousand letters without a break', 'я'.repeat(LONGEST_TEXT)],
  ['an item continued by a long dialogue', `- Анна пришла\n${'— Да, — сказала она.\n'.repeat(4500)}`],
  ['a paragraph of 1,100 bold words', '**a** '.repeat(1100)],
  ['5,000 words of underscores inside them', 'снег_и_лёд '.repeat(5000)],
  ['5,000 stars between digits', '2*3 '.repeat(5000)],
  ['2,000 words that each open emphasis', '*a '.repeat(2000)],
  ['a hundred lines of spaces from a paste', `a\n${`${' '.repeat(80)}\n`.repeat(100)}b`],
];

describe('what would keep the parser busy', function patience(): void {
  test.each(TOO_MUCH)('%s is given up soon, and is no error', function nothing(_: string, body: string): void {
    const error = vi.spyOn(log, 'error').mockImplementation(function ignore(): void {});

    vi.spyOn(log, 'info').mockImplementation(function ignore(): void {});

    const start: number = performance.now();

    expect(readBody(body)).toBeNull();
    expect(performance.now() - start).toBeLessThan(SOON);
    expect(error).not.toHaveBeenCalled();
  });

  test.each(NOT_TOO_MUCH)('%s is read', function read(_: string, body: string): void {
    expect(readBody(body)).not.toBeNull();
  });

  test.each(HARD)('%s is read, and soon', function read(_: string, body: string): void {
    const start: number = performance.now();

    expect(readBody(body)).not.toBeNull();
    expect(performance.now() - start).toBeLessThan(SOON);
  });

  test.each(ORDINARY)('the longest text of lines like "%s" is read', function read(line: string): void {
    expect(readBody(`${line}\n`.repeat(Math.floor(LONGEST_TEXT / (line.length + 1))))).not.toBeNull();
  });

  test.each(SELDOM)('a hundred of "%s" in the longest text are read', function read(mark: string): void {
    const lines: string[] = Array.from({ length: Math.floor((LONGEST_TEXT - 100 * mark.length) / PLAIN.length) }, function put(_: unknown, index: number): string {
      return index % 17 === 0 && index < 1700 ? mark + PLAIN : PLAIN;
    });

    expect(readBody(lines.join(''))).not.toBeNull();
  });

  test('a text is read again after another one was given up', function again(): void {
    vi.spyOn(log, 'info').mockImplementation(function ignore(): void {});

    expect(readBody('*a '.repeat(5000))).toBeNull();
    expect(readBody('*a '.repeat(500))).not.toBeNull();
    expect(readBody('*a '.repeat(500))).not.toBeNull();
  });

  test('a text the parser throws on is nothing, and is logged', function throws(): void {
    const error = vi.spyOn(log, 'error').mockImplementation(function ignore(): void {});

    vi.spyOn(MarkdownManager.prototype, 'parse').mockImplementationOnce(function fail(): never {
      throw new Error('The parser gave up');
    });

    expect(readBody('Anna')).toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
    expect(readBody('Anna')).not.toBeNull();
  });

  test('a text of the longest length that is allowed is read', function longest(): void {
    expect(readBody('Anna walked to the lighthouse. '.repeat(Math.floor(LONGEST_TEXT / 31)))).not.toBeNull();
  });

  test('a long list is read, as the emphasis of each item is looked for in the item alone', function list(): void {
    expect(readBody('- **Anna** came\n'.repeat(1100).trimEnd())).not.toBeNull();
  });

  test('a list twenty levels deep is read, and one of twenty-one is not', function edge(): void {
    expect(readBody(nested(repeated('1.', DEEPEST)))).not.toBeNull();
    expect(readBody(nested(repeated('1.', DEEPEST + 1)))).toBeNull();
  });
});

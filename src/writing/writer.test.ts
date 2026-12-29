import { MarkdownManager } from '@tiptap/markdown';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { checkFits, everyKind, inParagraph, marked, mustRead, randomDocument, shownOf, typedIn, writeBody } from '../../tools/documents.ts';
import { withoutBlanks } from './blanks.ts';
import { nestsTooDeep } from './limits.ts';
import { readBody } from './markdown.ts';
import { shapeOf } from './shape.ts';
import { createWriter } from './writer.ts';
import type { Written } from './written.ts';

afterEach(function restore(): void {
  vi.restoreAllMocks();
});

// Words that a reader would take for the start of a block are written with a backslash, and stay words.
const BARE: [string, string][] = [
  ['- ', '\\-'],
  ['+ ', '\\+'],
  ['1. ', '1\\.'],
  ['1) ', '1\\)'],
  ['- \n- b', '\\-\n\n- b'],
];

describe('words that begin like a block', function bare(): void {
  test.each(BARE)('%j is written as %j', function written(typed: string, expected: string): void {
    expect(writeBody(mustRead(typed))).toBe(expected);
    expect(writeBody(mustRead(expected))).toBe(expected);
  });

  test('a paragraph that begins with the signs of a list is written so that it stays a paragraph', function typed(): void {
    for (const words of ['- Anna', '1. Anna', '# Anna', '> Anna', '+ Anna', '2024. A year']) {
      const document: Written = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: words }] }] };
      const first: string = writeBody(document);
      const again: Written = mustRead(first);

      expect(again.content).toHaveLength(1);
      expect(again.content?.[0]?.type).toBe('paragraph');
      expect(writeBody(again)).toBe(first);
    }
  });

  test('the attributes the editor spells out do not make words be written with backslashes', function attributes(): void {
    const document: Written = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: '# kept as words' }] },
        { type: 'orderedList', attrs: { start: 1, type: null }, content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a' }] }] }] },
      ],
    };

    expect(writeBody(document)).toBe('# kept as words\n\n1. a');
  });

  test('words with signs of emphasis that were typed in the editor are not turned into emphasis', function emphasis(): void {
    for (const words of ['2*3*4', 'a_b_c', 'a *b* c', '[a](b)', '`a`', '<b>a</b>', 'a & b', '&amp;', '~~a~~']) {
      const document: Written = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: words }] }] };
      const first: string = writeBody(document);
      const again: Written = mustRead(first);
      const nodes: Set<string> = new Set();
      const marks: Set<string> = new Set();

      everyKind(again, nodes, marks);

      expect(marks.size).toBe(0);
      expect(nodes.has('bulletList')).toBe(false);
      expect(writeBody(again)).toBe(first);
    }
  });
});

const SPACES: RegExp = /[^\S\n]+/g;

// The words of each paragraph that has any. How many spaces stand between them is not counted.
function spoken(lines: string[]): string[] {
  return lines.map(function tidy(line: string): string {
    return line.replace(/\s+/g, ' ').trim();
  }).filter(Boolean);
}

// What a reader would see of a document without its spaces, which a block may lose at its start, and without its emphasis.
function skeleton(document: Written): string {
  return shapeOf(unmarked(withoutBlanks(document))).replace(SPACES, '');
}

function unmarked(node: Written): Written {
  return { ...node, marks: [], content: node.content?.map(unmarked) };
}

// What lines typed in the editor come to when they are written and read again: the words of each, and the shape of the blocks.
function readAgain(lines: string[]): { words: string[]; shape: string } {
  const document: Written = mustRead(writeBody(typedIn(lines)));

  return { words: spoken(shownOf(document).split('\n')), shape: skeleton(document) };
}

function expectKept(lines: string[]): void {
  expect(readAgain(lines)).toEqual({ words: spoken(lines), shape: skeleton(typedIn(lines)) });
}

// Lines that were typed or pasted in the editor and look like something else.
const LINES: string[] = [
  '- Привет, - сказала Анна.',
  '— Привет, — сказала Анна.',
  '1984. Год, когда всё началось.',
  '1) первое',
  '+ плюс',
  '# решётка',
  '## Маяк > берег',
  '### глава *один* и _два_',
  '> знак',
  '2*3*4',
  '*шёпот* и _тень_',
  '**Анна** пришла',
  'снег_и_лёд',
  'C:\\books\\*anna*',
  '\\*x\\*',
  '\\\\server',
  'конец\\',
  '[a](b) и *c*',
  '`код` и *c*',
  '<b>x</b> и *c*',
  '~~x~~ и *c*',
  '&amp; и *c*',
  'https://example.com/a_b_c?d=*e* и *c*',
  'www.example.com/a_b и *c*',
  'HTTP://a/_b_ и *c*',
  'смотриhttps://example.com/a_b и *c*',
  'anna_b@example.com и *c*',
  '| a | *b* |',
  '|---|---|',
  '---',
  '```',
  '<!--',
  '    отступ и *c*',
  '\tАнна пришла.',
  '&nbsp;',
  '~~~',
  '<!s',
  ' \t*c* и отступ',
];

describe('words typed in the editor', function typed(): void {
  test.each(LINES)('%j are the same words when the text is read again', function same(line: string): void {
    expectKept([line]);
  });

  test.each(LINES)('%j are the same words among the others', function among(line: string): void {
    for (const other of LINES) {
      expectKept([line, other, 'Анна']);
    }
  });

  test('a line that needs no backslash gets none because of another one', function apart(): void {
    expect(writeBody(typedIn(['- Привет', 'a < b', '<b>x</b>']))).toBe('\\- Привет\n\na < b\n\n<b>x</b>');
  });
});

// Emphasis that Markdown cannot say where it stands, and what is written instead: a sign at its edge is left out of it.
const TIGHT: [string, Written, string][] = [
  ['bold that ends with a sign before a letter', inParagraph(marked('Стой!', 'bold'), marked('сказала')), '**Стой**!сказала'],
  ['italic that begins with a sign after a letter', inParagraph(marked('не'), marked('(так)', 'italic')), 'не(*так)*'],
  ['a sign alone', inParagraph(marked('а'), marked('!', 'bold'), marked('б')), 'а!б'],
  ['bold and italic together', inParagraph(marked('Стой!', 'bold', 'italic'), marked('сказала')), '***Стой***!сказала'],
  ['bold with a space at its end', inParagraph(marked('Анна ', 'bold'), marked('пришла')), '**Анна** пришла'],
  ['bold beside italic', inParagraph(marked('Анна', 'bold'), marked('пришла', 'italic')), '**Анна***пришла*'],
  ['bold that begins with a sign after an emoji', inParagraph(marked('Лена', 'bold'), marked(' сказала 😀'), marked('«Привет»', 'bold')), '**Лена** сказала 😀«**Привет»**'],
  ['italic that begins with a sign after an emoji joined from several', inParagraph(marked('а'), marked(' 👩\u200d👩\u200d👧'), marked('(так)', 'italic')), 'а 👩\u200d👩\u200d👧(*так)*'],
  ['bold that ends with a sign before an emoji', inParagraph(marked('«Привет»', 'bold'), marked('😀 сказала')), '**«Привет»**😀 сказала'],
  ['bold with no sign at its edge before an emoji', inParagraph(marked('Привет', 'bold'), marked('😀 сказала')), '**Привет**😀 сказала'],
  ['bold that crosses italic, bold first', inParagraph(marked('Лена ', 'bold'), marked('Анна', 'bold', 'italic'), marked(' Марк', 'italic')), '**Лена *Анна*** *Марк*'],
  ['italic that crosses bold, italic first', inParagraph(marked('Лена ', 'italic'), marked('Анна', 'bold', 'italic'), marked(' Марк', 'bold')), '*Лена **Анна*** **Марк**'],
  ['bold that crosses italic at the start', inParagraph(marked('Лена', 'bold'), marked(' Анна', 'bold', 'italic'), marked(' Марк', 'italic'), marked(' ждал')), '**Лена *Анна*** *Марк* ждал'],
  ['italic that crosses bold at the start', inParagraph(marked('Лена', 'italic'), marked(' Анна', 'bold', 'italic'), marked(' Марк', 'bold'), marked(' ждал')), '*Лена **Анна*** **Марк** ждал'],
  ['bold that crosses italic at the end', inParagraph(marked('ждал '), marked('Лена', 'bold'), marked(' Анна', 'bold', 'italic'), marked(' Марк', 'italic')), 'ждал **Лена *Анна*** *Марк*'],
  ['italic that crosses bold at the end', inParagraph(marked('ждал '), marked('Лена', 'italic'), marked(' Анна', 'bold', 'italic'), marked(' Марк', 'bold')), 'ждал *Лена **Анна*** **Марк**'],
  ['a number sign in italic at the start of a line, with a star that needs a backslash', inParagraph(marked('# *x', 'italic')), '*# \\*x*'],
  ['a bold underscore after a letter, which can be no emphasis', inParagraph(marked('а'), marked('_', 'bold')), 'а_'],
  ['a bold emoji before italic words', inParagraph(marked('😀', 'bold'), marked('Анна', 'italic')), '😀*Анна*'],
  ['bold on both sides of an emoji, before a word', inParagraph(marked('«Привет»', 'bold'), marked('😀 '), marked('Стой!', 'bold'), marked('сказала')), '**«Привет»**😀 **Стой**!сказала'],
  ['bold quotes at the start of a line, before bold that is drawn in', inParagraph(marked('«Привет»', 'bold'), marked(' '), marked('Стой!', 'bold'), marked('сказала')), '**«Привет»** **Стой**!сказала'],
  ['bold quotes in brackets, before bold that is drawn in', inParagraph(marked('('), marked('«Привет»', 'bold'), marked(') '), marked('Стой!', 'bold'), marked('сказала')), '(**«Привет»**) **Стой**!сказала'],
  ['marks that cross', inParagraph(marked('Лена', 'bold'), marked(' и '), marked('Анна ', 'italic'), marked('Марк', 'bold', 'italic'), marked(' пришла', 'bold')), '**Лена** и *Анна **Марк*** **пришла**'],
];

describe('emphasis that stands close to other signs', function tight(): void {
  test.each(TIGHT)('%s changes no word', function same(_: string, document: Written, written: string): void {
    const body: string = writeBody(document);

    expect(body).toBe(written);
    expect(shownOf(mustRead(body))).toBe(shownOf(document));
    expect(writeBody(mustRead(body))).toBe(body);
  });

  test('a long dialogue in one paragraph keeps all of its bold words', function dialogue(): void {
    const lines: Written[] = Array.from({ length: 400 }, function put(): Written[] {
      return [marked('— '), marked('Стой!', 'bold'), marked(', — крикнула Анна.'), { type: 'hardBreak' }];
    }).flat().slice(0, -1);
    const body: string = writeBody(inParagraph(...lines));

    expect(body.split('**Стой!**')).toHaveLength(401);
    expect(writeBody(mustRead(body))).toBe(body);
  });

  test('a settled bold needs no backslash, and is the same after it is read', function settled(): void {
    const body: string = writeBody(inParagraph(marked('     2) ', 'bold')));

    expect(body).toBe('**2)**');
    expect(writeBody(mustRead(body))).toBe(body);
  });

  test('white space at the end of a line is not written, and the item after it stays an item', function end(): void {
    const item: Written = { type: 'listItem', content: [{ type: 'paragraph', content: [marked('b\u00a0')] }] };
    const document: Written = {
      type: 'doc',
      content: [
        { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [marked('a')] }, { type: 'bulletList', content: [item] }] }] },
        { type: 'orderedList', attrs: { start: 3 }, content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [marked('c')] }] }] },
      ],
    };
    const body: string = writeBody(document);

    expect(body).toBe('- a\n  - b\n\n3. c');
    expect(shapeOf(mustRead(body))).toBe(shapeOf(withoutBlanks(document)));
    expect(writeBody({ type: 'doc', content: [inList([paragraph(marked('снег_и_лёд'))], [paragraph(marked('Анна\u00a0'))])] })).toBe('- снег_и_лёд\n- Анна');
  });

  test('emphasis in one paragraph is not touched because of another one', function apart(): void {
    const first: Written = { type: 'paragraph', content: [marked('Стой!', 'bold'), marked('сказала')] };
    const second: Written = { type: 'paragraph', content: [marked('Анна,', 'bold'), marked(' пришла')] };

    expect(writeBody({ type: 'doc', content: [first, second] })).toBe('**Стой**!сказала\n\n**Анна,** пришла');
  });
});

describe('breaks in a paragraph', function breaks(): void {
  test('two in a row part it, and its emphasis stays', function part(): void {
    const document: Written = inParagraph(marked('Анна', 'bold'), marked(' пришла'), { type: 'hardBreak' }, { type: 'hardBreak' }, marked('Марк', 'italic'), marked(' ждал'));

    expect(writeBody(document)).toBe('**Анна** пришла\n\n*Марк* ждал');
  });

  test('two in a row in an item keep its second part in the item', function item(): void {
    const paragraph: Written = { type: 'paragraph', content: [marked('Анна', 'bold'), { type: 'hardBreak' }, { type: 'hardBreak' }, marked('Марк')] };

    expect(writeBody({ type: 'doc', content: [{ type: 'bulletList', content: [{ type: 'listItem', content: [paragraph] }] }] })).toBe('- **Анна**\n\n  Марк');
  });

  test('a line that looks like the edge of a table is a line of words', function table(): void {
    expect(readAgain(['1. !', ':-']).words).toEqual(['1. !', ':-']);
    expect(shownOf(mustRead(writeBody(inParagraph(marked('имя *'), { type: 'hardBreak' }, marked(':-'), { type: 'hardBreak' }, marked('|a|')))))).toBe('имя *\n:-\n|a|');
  });
});

// What can be seen of a text, mark by mark. A block may come to stand against another, so that is not counted.
function seen(document: Written): string {
  return [...shapeOf(withoutBlanks(document)).matchAll(/(.)\|([a-z+]*)\|/gu)].map(function pair([, sign, marks]: RegExpMatchArray): string {
    return `${sign}${marks}`;
  }).join(' ');
}

function inList(...items: Written[][]): Written {
  return {
    type: 'bulletList',
    content: items.map(function put(content: Written[]): Written {
      return { type: 'listItem', content };
    }),
  };
}

function paragraph(...content: Written[]): Written {
  return { type: 'paragraph', content };
}

// What was read as something else once, or lost its emphasis: alone, or for what stands beside it.
const MISREAD: [string, Written[]][] = [
  ['signs of a small heading in an item', [inList([paragraph(marked('## Маяк > берег'))], [paragraph(marked('- x'))])]],
  ['signs of a small heading before bold', [paragraph(marked('## '), marked('Маяк', 'bold'))]],
  ['signs of a small heading after a break', [paragraph(marked('Анна '), marked('x', 'bold'), { type: 'hardBreak' }, marked('### глава *один*'))]],
  ['bold beside the signs of a fence', [paragraph(marked('~', 'bold'), marked('0')), paragraph(marked('~~~')), paragraph(marked('>'))]],
  ['an address beside the opening of a tag', [paragraph(marked('http://d'), marked('.', 'italic')), paragraph(marked('<!s')), paragraph(marked('.'))]],
  ['a tab in the second paragraph of an item', [inList([paragraph(marked('Анна')), paragraph(marked('\t['))]), paragraph(marked('```'))]],
  ['the name of a space alone', [paragraph(marked('Анна')), paragraph(marked('&nbsp;')), paragraph(marked('Марк'))]],
  ['the name of a space on two lines', [paragraph(marked('&nbsp;'), { type: 'hardBreak' }, marked('&nbsp;'))]],
  ['the name of a space in an item', [inList([paragraph(marked('&nbsp;'))], [paragraph(marked('Марк'))])]],
  ['paragraphs that begin with a tab', [paragraph(marked('\tАнна пришла.')), paragraph(marked('\tМарк ждал.')), paragraph(marked('Анна', 'bold'), marked(' и 2*3'))]],
  ['a line of hyphens under words with stars', [paragraph(marked('a*b*c'), { type: 'hardBreak' }, marked('---'), { type: 'hardBreak' }, marked('d'))]],
  ['a colon and a hyphen under two names', [paragraph(marked('Анна'), { type: 'hardBreak' }, marked('Марк'), { type: 'hardBreak' }, marked(':-'))]],
  ['a colon and a hyphen under the opening of a tag', [paragraph(marked('* ~~(<pre>'), { type: 'hardBreak' }, marked(':-'))]],
  ['signs like those under the header of a table', [paragraph(marked(':'), { type: 'hardBreak' }, marked('_'), { type: 'hardBreak' }, marked('-|-'))]],
  ['many hyphens behind spaces', [paragraph(marked(`    ${'- '.repeat(30)}x`))]],
];

describe('what was misread once', function misread(): void {
  test.each(MISREAD)('%s is read as it was written, and stays', function same(_: string, content: Written[]): void {
    const document: Written = { type: 'doc', content };
    const body: string = writeBody(document);
    const again: Written = mustRead(body);

    expect(seen(again)).toBe(seen(document));
    expect(skeleton(again)).toBe(skeleton(document));
    expect(writeBody(again)).toBe(body);
    expect(nestsTooDeep(body)).toBe(false);
  });

  test('a text that begins its paragraphs with a tab is read once for as long as it stays the same', function once(): void {
    const lines: string[] = Array.from({ length: 50 }, function line(_: unknown, index: number): string {
      return `\tАнна пришла в ${index} раз.`;
    });
    const write = createWriter();
    const document: Written = typedIn(lines);
    const first: string = write(document);
    const parse = vi.spyOn(MarkdownManager.prototype, 'parse');

    expect(write(document)).toBe(first);
    expect(write(typedIn([...lines]))).toBe(first);
    expect(parse).not.toHaveBeenCalled();
  });

  test('a paragraph keeps its tab and gets no backslash because of the one beside it', function tab(): void {
    expect(writeBody(typedIn(['\tАнна пришла.', '\tМарк ждал.', '2*3']))).toBe('\tАнна пришла.\n\n\tМарк ждал.\n\n2*3');
  });

  test('signs of a heading behind spaces of their own are words, where the emphasis around them is let go', function spaces(): void {
    const document: Written = inParagraph(marked('_', 'bold'), marked('# 😀', 'bold', 'italic'), marked('&', 'italic'), { type: 'hardBreak' }, marked('  ', 'italic'), marked('## [', 'italic'));

    expect(shownOf(mustRead(writeBody(document)))).toBe('_# 😀&\n  ## [');
  });

  test('an emoji joined from several is not parted by the emphasis that cannot stand there', function emoji(): void {
    expect(writeBody(inParagraph(marked('а'), marked('👩\u200d👩\u200d👧', 'bold'), marked('б')))).toBe('а👩\u200d👩\u200d👧б');
  });
});

describe('a long text while it is typed', function long(): void {
  test('is not worked out again but for the paragraph that was changed', function once(): void {
    const lines: string[] = Array.from({ length: 500 }, function line(_: unknown, index: number): string {
      return `- Привет, - сказала Анна *тихо* в ${index} раз. `;
    });
    const write = createWriter();
    const before: string = write(typedIn(lines));
    const serialize = vi.spyOn(MarkdownManager.prototype, 'serialize');
    const after: string = write(typedIn([...lines.slice(0, -1), `${lines.at(-1)}ещё`]));

    // Once as it was typed, and once with its backslashes.
    expect(serialize).toHaveBeenCalledTimes(2);
    expect(after).toBe(`${before} ещё`);
  });
});

// Pieces of text that a person or an assistant might put together, and the signs that make them misread.
const PIECES: string[] = [
  'a',
  'Anna',
  'b c',
  ' ',
  '  ',
  '    ',
  '\t',
  '\n',
  '\n',
  '\n\n',
  '\n  ',
  '*',
  '**',
  '***',
  '_',
  '__',
  '~~',
  '`',
  '```',
  '~~~',
  '- ',
  '+ ',
  '* ',
  '1. ',
  '2) ',
  '10. ',
  '> ',
  '# ',
  '## ',
  '=',
  '---',
  '|',
  '[',
  ']',
  '(',
  ')',
  '[x] ',
  '[ ] ',
  '<',
  '>',
  '<b>',
  '</b>',
  '<!--',
  '&',
  '&amp;',
  '&nbsp;',
  '&copy;',
  '\\',
  '\\*',
  '!',
  '@[',
  ':',
  'Анна',
  '😀',
];

// A small generator whose numbers are the same on every run.
function generator(seed: number): () => number {
  let state: number = seed;

  return function next(): number {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;

    return state / 4_294_967_296;
  };
}

describe('texts put together from pieces', function pieces(): void {
  const next = generator(20_261_229);
  const texts: [string][] = Array.from({ length: 600 }, function make(): [string] {
    const count: number = 1 + Math.floor(next() * 14);
    let text: string = '';

    for (let index: number = 0; index < count; index += 1) {
      text += PIECES[Math.floor(next() * PIECES.length)] ?? '';
    }

    return [text];
  });

  test.each(texts)('%j is read, fits the editor and is written to stay', function stays(body: string): void {
    const document: Written | null = readBody(body);

    expect(document).not.toBeNull();
    checkFits(document!);

    const first: string = writeBody(document!);
    const again: Written | null = readBody(first);

    expect(again).not.toBeNull();
    checkFits(again!);
    expect(writeBody(again!)).toBe(first);
    expect(seen(again!)).toBe(seen(document!));
    expect(skeleton(again!)).toBe(skeleton(document!));
  });

  test.each(texts)('%j typed in the editor is the same words when it is read again', function same(text: string): void {
    const lines: string[] = text.split('\n');

    expectKept(lines);
  });
});

describe('documents put together from pieces', function documents(): void {
  const next = generator(20_261_230);
  const made: [Written][] = Array.from({ length: 300 }, function make(): [Written] {
    return [randomDocument(next, PIECES)];
  });

  test.each(made)('%j is written to stay, with its words and its blocks', function stays(document: Written): void {
    const body: string = writeBody(document);
    const again: Written | null = readBody(body);

    expect(again).not.toBeNull();
    checkFits(again!);
    expect(skeleton(again!)).toBe(skeleton(document));
    expect(spoken(shownOf(again!).split('\n'))).toEqual(spoken(shownOf(withoutBlanks(document)).split('\n')));

    // The first time a sign may be given a backslash it does not need; after that nothing changes any more.
    const second: string = writeBody(again!);

    expect(skeleton(mustRead(second))).toBe(skeleton(again!));
    expect(writeBody(mustRead(second))).toBe(second);
  });

  // Emphasis that begins or ends where no reader would see it is drawn in or let go, which is seldom.
  test('nearly all of the emphasis is kept', function emphasis(): void {
    const before: number = made.reduce(function add(sum: number, [document]: [Written]): number {
      return sum + countMarked(document);
    }, 0);
    const after: number = made.reduce(function add(sum: number, [document]: [Written]): number {
      return sum + countMarked(mustRead(writeBody(document)));
    }, 0);

    expect(after / before).toBeGreaterThan(0.9);
    expect(after).toBeLessThanOrEqual(before);
  });
});

// How many letters stand in bold and in italic.
function countMarked(node: Written): number {
  const own: number = (node.marks?.length ?? 0) * (node.text ?? '').replace(SPACES, '').length;

  return (node.content ?? []).map(countMarked).reduce(function add(sum: number, count: number): number {
    return sum + count;
  }, own);
}

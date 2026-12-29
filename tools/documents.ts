import { getSchema } from '@tiptap/core';
import { Node } from '@tiptap/pm/model';
import { createExtensions } from '../src/writing/extensions.ts';
import { readBody } from '../src/writing/markdown.ts';
import { createWriter } from '../src/writing/writer.ts';
import type { Written } from '../src/writing/written.ts';

type Mark = 'bold' | 'italic';

const SCHEMA = getSchema(createExtensions());

export function mustRead(body: string): Written {
  const document: Written | null = readBody(body);

  if (document === null)
    throw new Error(`The text was not read: ${JSON.stringify(body.slice(0, 80))}`);

  return document;
}

// The words of a document, block by block: a break is a line end, an item of a list begins with a bullet.
export function shownOf(node: Written): string {
  if (node.type === 'text')
    return node.text ?? '';

  if (node.type === 'hardBreak')
    return '\n';

  const blocks: string[] = (node.content ?? []).map(shownOf);

  if (node.type === 'doc' || node.type === 'bulletList' || node.type === 'orderedList')
    return blocks.join('\n');

  return node.type === 'listItem' ? `• ${blocks.join('\n')}` : blocks.join('');
}

// The depth of the lists of a document.
export function levelsOf(node: Written): number {
  const deepest: number = Math.max(0, ...(node.content ?? []).map(levelsOf));

  return node.type === 'bulletList' || node.type === 'orderedList' ? deepest + 1 : deepest;
}

export function checkFits(document: Written): void {
  Node.fromJSON(SCHEMA, document).check();
}

export function everyKind(node: Written, nodes: Set<string>, marks: Set<string>): void {
  nodes.add(node.type ?? '');

  for (const mark of node.marks ?? []) {
    marks.add(mark.type);
  }

  for (const child of node.content ?? []) {
    everyKind(child, nodes, marks);
  }
}

export function writeBody(document: Written): string {
  return createWriter()(document);
}

// A document as the editor gives it, with each line of words in a paragraph of its own.
export function typedIn(lines: string[]): Written {
  return {
    type: 'doc',
    content: lines.map(function put(text: string): Written {
      return text === '' ? { type: 'paragraph' } : { type: 'paragraph', content: [{ type: 'text', text }] };
    }),
  };
}

export function marked(text: string, ...marks: Mark[]): Written {
  return {
    type: 'text',
    text,
    marks: marks.map(function name(type: Mark): { type: Mark } {
      return { type };
    }),
  };
}

export function inParagraph(...content: Written[]): Written {
  return { type: 'doc', content: [{ type: 'paragraph', content }] };
}

// A document put together from pieces of text with bold and italic that begin and end anywhere, so that they cross.
export function randomDocument(next: () => number, pieces: string[]): Written {
  return { type: 'doc', content: Array.from({ length: 1 + Math.floor(next() * 4) }, function put(): Written {
    return randomBlock(next, pieces, 0);
  }) };
}

function randomBlock(next: () => number, pieces: string[], depth: number): Written {
  if (next() >= 0.3 || depth > 1)
    return randomParagraph(next, pieces);

  return {
    type: next() < 0.5 ? 'bulletList' : 'orderedList',
    content: Array.from({ length: 1 + Math.floor(next() * 3) }, function put(): Written {
      return {
        type: 'listItem',
        content: [randomParagraph(next, pieces), ...next() < 0.3 ? [randomBlock(next, pieces, depth + 1)] : []],
      };
    }),
  };
}

function randomParagraph(next: () => number, pieces: string[]): Written {
  const content: Written[] = [];

  for (let count: number = 1 + Math.floor(next() * 5); count > 0; count -= 1) {
    const marks: Mark[] = [];

    if (next() < 0.4)
      marks.push('bold');

    if (next() < 0.4)
      marks.push('italic');

    let words: string = '';

    for (let part: number = 1 + Math.floor(next() * 3); part > 0; part -= 1) {
      words += pieces[Math.floor(next() * pieces.length)] ?? '';
    }

    for (const [index, line] of words.split('\n').entries()) {
      if (index > 0)
        content.push({ type: 'hardBreak' });

      if (line !== '')
        content.push(marked(line, ...marks));
    }
  }

  return content.length === 0 ? { type: 'paragraph' } : { type: 'paragraph', content };
}

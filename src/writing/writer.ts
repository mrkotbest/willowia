import { toBody } from '../books/text.ts';
import { withoutBlanks, withoutLeadingSpaces } from './blanks.ts';
import { createManager } from './manager.ts';
import { readBody } from './markdown.ts';
import { LINE_END_SPACES, shapeOf } from './shape.ts';
import { withoutMarks, withWritableMarks } from './writable-marks.ts';
import type { Written } from './written.ts';

// A paragraph or a list of the text, and the Markdown it is read from again.
interface Block {
  node: Written;
  words: string;
  // The same with a backslash before each sign, once that was needed.
  guarded?: Block;
}

const typed = createManager(false);
const guarded = createManager(true);

// A sign that a reader could take for markup, wherever it stands, or what could begin a block at the start of a line.
const RISKY: RegExp = /[\\*_`[\]~<>&|]|(?:^|\n)(?: {0,3}(?:[-+>#:\t]|\d{1,9}[.)])| {4})/;

// What goes on past an empty line, and so could take in the paragraphs after it.
const LASTING: RegExp = /(?:^|\n) {0,3}(?:`{3}|~{3}|<(?:[!?]|pre|script|style|textarea))|(?:^|\n\n)(?: {0,3}\t| {4})/i;

const OUTER_LINES: RegExp = /^\n+|\n+$/g;

// Writes a document out so that it is read again as the same words. What has not changed since the last time is not worked out again,
// as a long text is written at every letter, and more than once.
export function createWriter(): (document: Written) => string {
  let known = new Map<string, Block>();
  let lastBlocks: Block[] = [];
  let lastWords: string | undefined;

  return function write(document: Written): string {
    const written = new Map<string, Block>();
    const blocks = (withoutBlanks(document).content ?? []).map(function put(node: Written): Block {
      const key: string = JSON.stringify(node);
      const block = known.get(key) ?? writeBlock(node);

      written.set(key, block);

      return block;
    });

    known = written;

    if (lastWords === undefined || !isSame(lastBlocks, blocks))
      lastWords = toBody(join(blocks));

    lastBlocks = blocks;

    return lastWords;
  };
}

function isSame(some: Block[], others: Block[]): boolean {
  return some.length === others.length && some.every(function isEqual(block: Block, place: number): boolean {
    return block === others[place];
  });
}

// Each block is right where it stands alone, but some would take in the blocks after them. Those are written with backslashes,
// and all of them only where that is not enough.
function join(blocks: Block[]): string {
  const words: string = glue(blocks);

  if (!LASTING.test(words) || isReadTogether(blocks))
    return words;

  const held = blocks.map(function hold(block): Block {
    return LASTING.test(block.words) ? guard(block) : block;
  });

  return glue(isReadTogether(held) ? held : blocks.map(guard));
}

function glue(blocks: Block[]): string {
  return blocks.map(function pick({ words }): string {
    return words;
  }).join('\n\n');
}

function isReadTogether(blocks: Block[]): boolean {
  const content: Written[] = blocks.map(function pick({ node }): Written {
    return node;
  });

  return isReadAs(glue(blocks), { type: 'doc', content });
}

// The words stand as they are where they can, or get a backslash before each sign. Emphasis that cannot be said even so is drawn in.
function writeBlock(node: Written): Block {
  return say(typed, node) ?? say(guarded, node) ?? settle(node);
}

// Words that begin with enough spaces are code, where a backslash would be seen, so those spaces go.
function guard(block: Block): Block {
  block.guarded ??= say(guarded, withoutIndents(block.node)) ?? settle(block.node);

  return block.guarded;
}

// The block as it is written in this way, if it can be read from that again. A block has words, so it never comes out as nothing.
function say(manager: typeof typed, node: Written): Block | undefined {
  const words: string = serialize(manager, node);

  return words !== '' && isReadAs(words, wrap(node)) ? { node, words } : undefined;
}

// Emphasis that was drawn in may leave words that need no backslash, so the plain way of writing comes first.
function settle(node: Written): Block {
  const settled: Written = settleMarks(node);

  return say(typed, settled) ?? { node: settled, words: serialize(guarded, settled) };
}

// All paragraphs of a list are written in one way, so each is judged as it is written with backslashes.
function settleMarks(node: Written): Written {
  if (node.type !== 'paragraph')
    return node.content === undefined ? node : { ...node, content: node.content.map(settleMarks) };

  const words: Written = withoutLeadingSpaces(node);

  return [words, withWritableMarks(words)].find(function isSaid(paragraph): boolean {
    return say(guarded, paragraph) !== undefined;
  }) ?? withoutMarks(words);
}

function withoutIndents(node: Written): Written {
  if (node.type === 'paragraph')
    return withoutLeadingSpaces(node);

  return node.content === undefined ? node : { ...node, content: node.content.map(withoutIndents) };
}

function wrap(node: Written): Written {
  return { type: 'doc', content: [node] };
}

function serialize(manager: typeof typed, node: Written): string {
  return manager.serialize(wrap(node)).replace(LINE_END_SPACES, '').replace(OUTER_LINES, '');
}

function isReadAs(words: string, document: Written): boolean {
  if (!RISKY.test(words))
    return true;

  const again: Written | null = readBody(words);

  return again !== null && shapeOf(again) === shapeOf(document);
}

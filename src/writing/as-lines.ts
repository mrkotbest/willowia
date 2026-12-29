import type { JSONContent, MarkdownParseHelpers } from '@tiptap/core';

const EMPTY_LINES: RegExp = /\n(?:[^\S\n]*\n)+/;

// The words of a raw piece of a text as they were typed, a break standing where a line ends.
export function asLines(raw: string, helpers: MarkdownParseHelpers): JSONContent[] {
  return raw.split('\n').flatMap(function line(words: string, index: number): JSONContent[] {
    const text: JSONContent[] = words === '' ? [] : [helpers.createTextNode(words)];

    return index === 0 ? text : [helpers.createNode('hardBreak'), ...text];
  });
}

// The paragraphs that hold a raw block of a text, which may go on past an empty line.
export function asParagraphs(raw: string, helpers: MarkdownParseHelpers): JSONContent[] {
  return raw.trimEnd().split(EMPTY_LINES).map(function put(part: string): JSONContent {
    return helpers.createNode('paragraph', undefined, asLines(part, helpers));
  });
}

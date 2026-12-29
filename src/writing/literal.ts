import { Extension } from '@tiptap/core';
import type { JSONContent } from '@tiptap/core';
import { asLines, asParagraphs } from './as-lines.ts';

// What a text cannot hold stays in the words it was written in, so that nothing is lost on the way.
export function literal(token: string, block: boolean) {
  return Extension.create({
    name: `literal-${token}`,
    markdownTokenName: token,
    parseMarkdown(found, helpers): JSONContent | JSONContent[] {
      const raw: string = found.raw ?? '';

      return block ? asParagraphs(raw, helpers) : asLines(raw.trimEnd(), helpers);
    },
  });
}

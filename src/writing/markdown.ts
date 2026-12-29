import { getSchema } from '@tiptap/core';
import { Node } from '@tiptap/pm/model';
import { LONGEST_TEXT } from '../books/text.ts';
import { log } from '../log.ts';
import { createExtensions } from './extensions.ts';
import { nestsTooDeep } from './limits.ts';
import { isList } from './lists.ts';
import { createManager } from './manager.ts';
import { withoutRepeatedMarks } from './marks.ts';
import { TooMuchWork } from './too-much-work.ts';
import type { Written } from './written.ts';

const WHITE_SPACE: RegExp = /^[^\S\n]+$/;

const schema = getSchema(createExtensions());
const reader = createManager(false);

// Nothing comes back for a text that is too much for the parser, that it cannot take, or that makes a document the editor cannot hold;
// such a text is shown and written as plain words.
export function readBody(body: string): Written | null {
  if (body.length > LONGEST_TEXT || nestsTooDeep(body))
    return null;

  try {
    const document: Written = withBlock(withoutSpaceAfterLists(withoutRepeatedMarks(reader.parse(body))));

    Node.fromJSON(schema, document).check();

    return document;
  } catch (error) {
    if (error instanceof TooMuchWork)
      log.info(error.message);
    else
      log.error('A text was not read', error);

    return null;
  }
}

// White space that ends the last line of a list is read as a paragraph of its own after it, which says nothing.
function withoutSpaceAfterLists(node: Written): Written {
  if (node.content === undefined)
    return node;

  const content: Written[] = [];

  for (const block of node.content) {
    if (!isSpace(block) || !isList(content.at(-1)?.type))
      content.push(withoutSpaceAfterLists(block));
  }

  return { ...node, content };
}

function isSpace({ type, content }: Written): boolean {
  return type === 'paragraph' && content?.length === 1 && content[0]?.type === 'text' && WHITE_SPACE.test(content[0].text ?? '');
}

// A document holds a block at least, as the editor does.
function withBlock(document: Written): Written {
  return document.content?.length ? document : { type: 'doc', content: [{ type: 'paragraph' }] };
}

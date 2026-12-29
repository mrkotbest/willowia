import { Mark, Node } from '@tiptap/core';
import type { AnyExtension, Editor, MarkdownToken } from '@tiptap/core';
import { StarterKit } from '@tiptap/starter-kit';
import { DEEPEST } from './limits.ts';
import { withLeadingParagraph } from './lists.ts';
import { renderItem } from './render-item.ts';

// A block of words in a list item is a paragraph there.
function asBlock(token: MarkdownToken): MarkdownToken {
  return token.type === 'text' ? { ...token, type: 'paragraph' } : token;
}

// The box of a task is words like any others: it goes in front of the words that follow it, unless they are a block that has kept it.
function boxedItem(token: MarkdownToken): MarkdownToken {
  const [first, next, ...rest] = token.tokens ?? [];

  // In a list with empty lines the box alone is a paragraph.
  const box = first?.type === 'paragraph' && first.tokens?.length === 1 ? first.tokens[0] : first;

  if (box?.type !== 'checkbox')
    return token;

  if (next?.type !== 'text' && next?.type !== 'paragraph' && next?.raw?.startsWith(box.raw ?? ''))
    return { ...token, tokens: [next, ...rest] };

  if (next?.tokens)
    return { ...token, tokens: [{ ...next, tokens: [box, ...next.tokens] }, ...rest] };

  return { ...token, tokens: [{ type: 'text', raw: box.raw, text: box.raw, tokens: [box] }, ...(next ? [next, ...rest] : [])] };
}

function never(): number {
  return -1;
}

function nothing(): undefined {
  return undefined;
}

// The kit finds lists with a reader of its own, which misreads the lines that continue an item and takes "a." for the mark of a list.
// Lists are left to the parser, which follows the rules of Markdown.
function withMarkedLists(extension: Node): Node {
  return extension.extend({ markdownTokenizer: { name: extension.name, level: 'block', start: never, tokenize: nothing } });
}

// How many items of lists the caret lies in.
function listDepth(editor: Editor): number {
  const { $from } = editor.state.selection;
  let depth: number = 0;

  for (let level: number = $from.depth; level > 0; level -= 1) {
    if ($from.node(level).type.name === 'listItem')
      depth += 1;
  }

  return depth;
}

// Where marks cross, the library would reopen one of them with an HTML tag, which is read back as words; Markdown can say it with signs.
function withoutHtmlReopen(extension: Mark): Mark {
  return extension.name === 'bold' || extension.name === 'italic' ? extension.extend({ markdownOptions: {} }) : extension;
}

function adjust(extension: AnyExtension): AnyExtension {
  if (extension instanceof Mark)
    return withoutHtmlReopen(extension);

  if (!(extension instanceof Node))
    return extension;

  switch (extension.name) {
    case 'hardBreak':
      // A break is stored as a bare newline.
      return extension.extend({
        renderMarkdown() {
          return '\n';
        },
      });
    case 'bulletList':
      return withMarkedLists(extension);
    case 'orderedList':
      // The kit reads the items of a numbered list in a way of its own, which leaves out what an item needs and takes a list that starts at 0 for one that starts at 1.
      return withMarkedLists(extension).extend({
        parseMarkdown(token, helpers) {
          if (token.type !== 'list' || !token.ordered)
            return [];

          const content = token.items ? helpers.parseChildren(token.items) : [];

          return token.start === 1 ? helpers.createNode('orderedList', undefined, content) : helpers.createNode('orderedList', { start: Number(token.start) }, content);
        },
      });
    case 'paragraph':
      // The reader of the kit has a node for a picture that stands alone, and takes the name of a space for a mark of its own.
      return extension.extend({
        parseMarkdown(token, helpers) {
          return helpers.createNode('paragraph', undefined, helpers.parseInline(token.tokens ?? []));
        },
      });
    case 'listItem':
      // A block of words in a loose item is a paragraph, and an item that begins with a box or a heading would lose its words in the reader of the kit.
      return extension.extend({
        renderMarkdown: renderItem,
        // Tab nests an item and Shift-Tab brings it out only where that can be done; anywhere else the key goes on to the page, so that no one is held in the field.
        addKeyboardShortcuts() {
          return {
            'Enter': () => this.editor.commands.splitListItem(this.name),
            'Tab': () => listDepth(this.editor) < DEEPEST && this.editor.can().sinkListItem(this.name) && this.editor.commands.sinkListItem(this.name),
            'Shift-Tab': () => listDepth(this.editor) > 1 && this.editor.commands.liftListItem(this.name),
          };
        },
        parseMarkdown(token, helpers) {
          const boxed = boxedItem(token);
          const blocks = (boxed.tokens ?? []).map(asBlock);
          const item = blocks[0]?.type === 'heading'
            ? helpers.createNode('listItem', undefined, (helpers.parseBlockChildren ?? helpers.parseChildren)(blocks))
            : this.parent?.({ ...boxed, tokens: blocks }, helpers);

          return item === undefined || Array.isArray(item) || !('type' in item) ? [] : withLeadingParagraph(item);
        },
      });
    default:
      return extension;
  }
}

// Paragraphs, bold, italic, lists and breaks; the rest of the kit is switched off in the list of extensions.
export const Starter = StarterKit.extend({
  addExtensions() {
    return (this.parent?.() ?? []).map(adjust);
  },
});

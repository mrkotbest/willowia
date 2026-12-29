import { isList, withLeadingParagraph } from './lists.ts';
import { withoutTabs } from './tabs.ts';
import type { Written } from './written.ts';

// The document without what says nothing: blank lines and paragraphs, and the items and lists that are left with nothing in them.
// Lists that come to stand side by side are one, as the next reading will take them.
export function withoutBlanks(document: Written): Written {
  return { ...document, content: tidyBlocks(document.content ?? [], false) };
}

// Spaces between the marker of an item and its words are not part of the words, and enough of them begin a block of code.
export function withoutLeadingSpaces(paragraph: Written): Written {
  return { ...paragraph, content: trimStart(paragraph.content ?? []) };
}

function tidyBlocks(blocks: Written[], inItem: boolean): Written[] {
  const tidied: Written[] = [];

  for (const block of blocks.flatMap(tidy)) {
    const last: Written | undefined = tidied.at(-1);

    if (last !== undefined && last.type === block.type && isList(block.type))
      tidied[tidied.length - 1] = { ...last, content: [...(last.content ?? []), ...(block.content ?? [])] };
    else
      // A paragraph that follows a list and begins with spaces would be read as a part of its last item.
      tidied.push(block.type === 'paragraph' && last !== undefined && isList(last.type) ? withoutLeadingSpaces(block) : block);
  }

  return tidied;

  function tidy(block: Written): Written[] {
    if (block.type === 'paragraph')
      return tidyParagraph(block, inItem);

    if (!isList(block.type))
      return [block];

    const items: Written[] = (block.content ?? []).flatMap(tidyItem);

    return items.length === 0 ? [] : [{ ...block, content: items }];
  }
}

function tidyItem(item: Written): Written[] {
  const [first, ...rest] = tidyBlocks(item.content ?? [], true);

  if (first === undefined)
    return [];

  return [withLeadingParagraph({ ...item, content: [first.type === 'paragraph' ? withoutLeadingSpaces(first) : first, ...rest] })];
}

// A blank line inside a paragraph parts it in two, as it does when the text is read.
function tidyParagraph(paragraph: Written, inItem: boolean): Written[] {
  const parts: Written[][] = [[]];

  for (const line of linesOf(paragraph.content ?? [])) {
    const part: Written[] = parts.at(-1)!;

    if (line.every(isBlank)) {
      if (part.length > 0)
        parts.push([]);
    } else if (part.length === 0) {
      part.push(...inItem ? line.map(spread) : line);
    } else {
      // A reader of an item gives back neither a tab nor the spaces that begin a line which continues the words above.
      part.push({ type: 'hardBreak' }, ...inItem ? trimStart(line.map(spread)) : line);
    }
  }

  return parts.filter(function said(part: Written[]): boolean {
    return part.length > 0;
  }).map(function put(content: Written[]): Written {
    return { ...paragraph, content };
  });
}

function linesOf(nodes: Written[]): Written[][] {
  const lines: Written[][] = [[]];

  for (const node of nodes) {
    if (node.type === 'hardBreak')
      lines.push([]);
    else
      lines.at(-1)!.push(node);
  }

  return lines;
}

function isBlank({ type, text }: Written): boolean {
  return type === 'text' && (text ?? '').trim() === '';
}

function spread(node: Written): Written {
  return { ...node, text: withoutTabs(node.text ?? '') };
}

function trimStart(nodes: Written[]): Written[] {
  const [first, ...rest] = nodes;

  if (first?.type !== 'text')
    return nodes;

  const text: string = (first.text ?? '').trimStart();

  return text === '' ? trimStart(rest) : [{ ...first, text }, ...rest];
}

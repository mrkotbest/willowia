import type { JSONContent, MarkdownRendererHelpers, RenderContext } from '@tiptap/core';

// An item of a list with its marker. What follows the first line of its words, and every block after them,
// stands under the words and not under the marker; otherwise a line that looks like a block would end the list.
export function renderItem(node: JSONContent, helpers: MarkdownRendererHelpers, context: RenderContext): string {
  const [first, ...blocks] = node.content ?? [];

  if (first === undefined)
    return '';

  const words: boolean = Boolean(first.content?.length);
  const marker: string = markerOf(context);
  const margin: string = ' '.repeat(marker.length);
  let output: string = marker + helpers.renderChildren([first]).split('\n').join(`\n${margin}`);

  for (const [index, block] of blocks.entries()) {
    const lines: string[] = (helpers.renderChild?.(block, index + 1) ?? '').split('\n');

    output += `${(opensWithEmptyItem(block) && words) || block.type === 'paragraph' ? '\n\n' : '\n'}${margin}${lines.join(`\n${margin}`)}`;
  }

  return output;
}

// A marker with nothing after it cannot interrupt the words above it, which would take it for a part of them.
function opensWithEmptyItem(block: JSONContent): boolean {
  const first: JSONContent | undefined = block.content?.[0]?.content?.[0];

  return first?.type === 'paragraph' && !first.content?.length;
}

function markerOf(context: RenderContext): string {
  if (context.parentType !== 'orderedList')
    return '- ';

  const attributes = context.meta?.parentAttrs as { start?: number } | undefined;
  const start: number = attributes?.start ?? 1;

  return `${start + context.index}. `;
}

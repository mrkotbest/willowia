import type { Written } from './written.ts';

// The words of a text without the signs of bold and italic, laid out for a clipboard:
// paragraphs apart by an empty line, the items of a list on lines of their own and indented where they are nested.
export function wordsOf(document: Written): string {
  return blocksOf(document.content ?? [], '\n\n');
}

function blocksOf(blocks: Written[], gap: string): string {
  return blocks.map(blockOf).filter(function said(words: string): boolean {
    return words !== '';
  }).join(gap);
}

function blockOf(block: Written): string {
  switch (block.type) {
    case 'bulletList':
      return (block.content ?? []).map(function item(entry: Written): string {
        return itemOf(entry, '- ');
      }).join('\n');

    case 'orderedList': {
      const start: number = Number(block.attrs?.start ?? 1);

      return (block.content ?? []).map(function item(entry: Written, index: number): string {
        return itemOf(entry, `${start + index}. `);
      }).join('\n');
    }

    default:
      return inlineOf(block.content ?? []);
  }
}

// The first block stands by the marker; the others stand under its words.
function itemOf(item: Written, marker: string): string {
  const [first, ...rest] = item.content ?? [];
  const margin: string = ' '.repeat(marker.length);
  let words: string = first === undefined ? '' : blockOf(first);

  for (const block of rest) {
    words += `${block.type === 'paragraph' ? '\n\n' : '\n'}${blockOf(block)}`;
  }

  return marker + words.split('\n').map(function indent(line: string, index: number): string {
    return index === 0 || line === '' ? line : margin + line;
  }).join('\n').trimEnd();
}

function inlineOf(nodes: Written[]): string {
  return nodes.map(function wordsOfNode(node: Written): string {
    return node.type === 'hardBreak' ? '\n' : (node.text ?? '');
  }).join('');
}

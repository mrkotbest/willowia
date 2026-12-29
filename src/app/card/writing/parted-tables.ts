const TABLE: RegExp = /<table/i;

const BLOCKS: string = 'address, blockquote, dd, div, dl, dt, h1, h2, h3, h4, h5, h6, li, ol, p, pre, ul';

// The editor knows no tables, and the words of their cells would run together. The caption of a pasted one becomes a line,
// and so does each row, with a space between its cells and between the paragraphs of a cell.
export function partTables(html: string): string {
  if (!TABLE.test(html))
    return html;

  const { body } = new DOMParser().parseFromString(html, 'text/html');

  for (const table of body.querySelectorAll('table')) {
    const caption: HTMLTableCaptionElement | null = table.caption;
    const lines: HTMLElement[] = [...table.rows].map(joinRow);

    table.replaceWith(...caption === null ? lines : [joinCaption(caption), ...lines]);
  }

  return body.innerHTML;
}

function joinCaption(caption: HTMLTableCaptionElement): HTMLElement {
  const line = caption.ownerDocument.createElement('div');

  unwrapBlocks(caption);
  line.append(...caption.childNodes);

  return line;
}

function joinRow(row: HTMLTableRowElement): HTMLElement {
  const line = row.ownerDocument.createElement('div');

  for (const cell of row.cells) {
    unwrapBlocks(cell);
    line.append(...cell.childNodes, ' ');
  }

  return line;
}

// The words of a block stay where they are and the block goes, with a space left in its place.
function unwrapBlocks(parent: Element): void {
  for (const block of parent.querySelectorAll(BLOCKS)) {
    block.replaceWith(...block.childNodes, ' ');
  }
}

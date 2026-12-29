import type { Written } from './written.ts';

// White space at the end of a line is not written, of whatever kind. A run is taken from its start only, or each of its places would be tried.
export const LINE_END_SPACES: RegExp = /(?<![^\S\n])[^\S\n]+(?=\n|$)/g;

const OUTER_BREAKS: RegExp = /\n+$/;

const SPACE: RegExp = /\s/u;

// What a reader would see of a node, to tell whether two documents say the same.
// Spaces carry no mark, since a mark never begins or ends on one when it is written.
export function shapeOf(node: Written): string {
  const children: Written[] = node.content ?? [];

  if (children.some(isInline))
    return `${node.type}:${inlineShape(children)}`;

  return `${node.type}${startOf(node)}(${children.map(shapeOf).join(',')})`;
}

// The editor spells out what the reader leaves out, so only the number a list starts at, where it is not 1, is counted.
function startOf(node: Written): string {
  const start: number = Number(node.attrs?.start ?? 1);

  return start === 1 ? '' : `@${start}`;
}

function isInline(node: Written): boolean {
  return node.type === 'text' || node.type === 'hardBreak';
}

function inlineShape(children: Written[]): string {
  const signs: string[] = [];

  for (const child of children) {
    if (child.type === 'hardBreak') {
      signs.push('\n');

      continue;
    }

    const marks: string = (child.marks ?? []).map(function nameOf(mark: { type: string }): string {
      return mark.type;
    }).sort().join('+');

    for (const sign of child.text ?? '') {
      signs.push(SPACE.test(sign) ? sign : `${sign}|${marks}|`);
    }
  }

  return signs.join('').replace(LINE_END_SPACES, '').replace(OUTER_BREAKS, '');
}

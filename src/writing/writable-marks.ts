import type { Written } from './written.ts';

type Mark = NonNullable<Written['marks']>[number];

// What is seen as one sign, such as a letter with its accent or an emoji joined from several.
interface Sign {
  text: string;
  marks: Mark[];
}

const SIGNS = new Intl.Segmenter();

const SPACE: RegExp = /^\s$/u;

// What Markdown takes for punctuation, emoji among it.
const PUNCTUATION: RegExp = /^[\p{P}\p{S}]$/u;

// What stands before the first sign of a line and after its last one.
const EDGE: string = '\n';

// The paragraph with its words untouched and its emphasis drawn in where Markdown could not say it: emphasis neither begins
// nor ends on a space, and one that has a letter outside its edge has to have a letter inside it as well.
export function withWritableMarks(paragraph: Written): Written {
  const content: Written[] = [];
  let line: Sign[] = [];

  for (const node of paragraph.content ?? []) {
    if (node.type === 'text') {
      for (const { segment } of SIGNS.segment(node.text ?? '')) {
        line.push({ text: segment, marks: node.marks ?? [] });
      }
    } else {
      content.push(...joinSigns(drawIn(line)), node);
      line = [];
    }
  }

  return { ...paragraph, content: [...content, ...joinSigns(drawIn(line))] };
}

export function withoutMarks(paragraph: Written): Written {
  return {
    ...paragraph,
    content: paragraph.content?.map(function bare(node: Written): Written {
      return { ...node, marks: [] };
    }),
  };
}

// Leaving one sign out moves the edge, which is then looked at again.
function drawIn(line: Sign[]): Sign[] {
  let moved: boolean = true;

  while (moved) {
    moved = false;

    for (let place: number = 0; place <= line.length; place += 1) {
      const before: Sign = line[place - 1] ?? { text: EDGE, marks: [] };
      const after: Sign = line[place] ?? { text: EDGE, marks: [] };
      const both: Mark[] = sharedMarks(before.marks, after.marks);

      // A reader looks at the last code of the sign before the edge, and at the first of the one after it;
      // only where emphasis begins, it takes the last half of an emoji for the sign before.
      const last: string = [...before.text].at(-1) ?? EDGE;
      const lastHalf: string = before.text.at(-1) ?? EDGE;
      const first: string = [...after.text][0] ?? EDGE;

      if (before.marks.length > both.length && !canStandInside(last, first)) {
        before.marks = both;
        moved = true;
      } else if (after.marks.length > both.length && !canStandInside(first, lastHalf)) {
        after.marks = both;
        moved = true;
      }
    }
  }

  return line;
}

function canStandInside(inner: string, outer: string): boolean {
  return !SPACE.test(inner) && (!PUNCTUATION.test(inner) || SPACE.test(outer) || PUNCTUATION.test(outer));
}

function sharedMarks(some: Mark[], others: Mark[]): Mark[] {
  return some.filter(function isShared({ type }): boolean {
    return others.some(function isSame(other): boolean {
      return other.type === type;
    });
  });
}

function joinSigns(line: Sign[]): Written[] {
  const nodes: (Written & Sign)[] = [];

  for (const { text, marks } of line) {
    const last = nodes.at(-1);

    if (last !== undefined && last.marks.length === marks.length && sharedMarks(last.marks, marks).length === marks.length)
      last.text += text;
    else
      nodes.push({ type: 'text', text, marks });
  }

  return nodes;
}

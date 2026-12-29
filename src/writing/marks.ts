import type { Written } from './written.ts';

// Emphasis inside emphasis of the same kind is one mark and not two, which the editor would not hold.
export function withoutRepeatedMarks(node: Written): Written {
  const kinds: Set<string> = new Set();
  const marks: Written['marks'] = node.marks?.filter(function first(mark: { type: string }): boolean {
    if (kinds.has(mark.type))
      return false;

    kinds.add(mark.type);

    return true;
  });
  const content: Written[] | undefined = node.content?.map(withoutRepeatedMarks);

  return { ...node, ...(marks === undefined ? {} : { marks }), ...(content === undefined ? {} : { content }) };
}

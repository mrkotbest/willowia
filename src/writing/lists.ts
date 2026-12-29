import type { Written } from './written.ts';

const LISTS: string[] = ['bulletList', 'orderedList'];

export function isList(type: string | undefined): boolean {
  return LISTS.includes(type ?? '');
}

// An item holds a paragraph before anything else.
export function withLeadingParagraph(item: Written): Written {
  const content: Written[] = item.content ?? [];

  return content[0]?.type === 'paragraph' ? item : { ...item, content: [{ type: 'paragraph' }, ...content] };
}

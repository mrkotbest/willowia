// By the author's own hand, by name, or by name backwards.
export const ORDERS = ['hand', 'name', 'backwards'] as const;

export type Order = (typeof ORDERS)[number];

// Sections can also stand by how many cards they hold, the fullest first.
export const SECTION_ORDERS = [...ORDERS, 'count'] as const;

export type SectionOrder = (typeof SECTION_ORDERS)[number];

export const SIDES = ['before', 'after'] as const;

export type Side = (typeof SIDES)[number];

// One for both languages of the interface, or a list would change its order together with the language.
const NAMES = new Intl.Collator('ru', { numeric: true });

export function inOrder<Item extends { name: string }>(items: Item[], order: Order): Item[] {
  if (order === 'hand')
    return items;

  return items.toSorted(function compare(one: Item, other: Item): number {
    return order === 'name' ? NAMES.compare(one.name, other.name) : NAMES.compare(other.name, one.name);
  });
}

export function sectionsInOrder<Item extends { name: string; cards: number }>(sections: Item[], order: SectionOrder): Item[] {
  if (order !== 'count')
    return inOrder(sections, order);

  return sections.toSorted(function compare(one: Item, other: Item): number {
    return other.cards - one.cards;
  });
}

// Puts one thing right before or after another. The same list comes back when one of them is not in it.
export function moveBeside<Item extends { id: string }>(items: Item[], id: string, neighbour: string, side: Side): Item[] {
  const moved = items.find(function isMoved(item: Item): boolean {
    return item.id === id;
  });
  const others = items.filter(function stays(item: Item): boolean {
    return item.id !== id;
  });
  const place: number = others.findIndex(function isNeighbour(item: Item): boolean {
    return item.id === neighbour;
  });

  if (moved === undefined || place === -1)
    return items;

  return others.toSpliced(side === 'before' ? place : place + 1, 0, moved);
}

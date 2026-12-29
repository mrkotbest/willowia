interface Identified {
  id: string;
}

export function without<Item extends Identified>(items: Item[], id: string): Item[] {
  return items.filter(function stays(item: Item): boolean {
    return item.id !== id;
  });
}

// What stands after a thing in a list, or before it when it is the last one.
export function findBeside<Item extends Identified>(items: Item[], id: string): Item | undefined {
  const place: number = items.findIndex(function isAsked(item: Item): boolean {
    return item.id === id;
  });

  return items[place + 1] ?? items[place - 1];
}

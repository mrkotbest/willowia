// What a cover without a picture shows, in the turn in which new books get them.
export const DRAWINGS = ['willow', 'river', 'berry', 'amber', 'slate', 'salt', 'tram', 'garden'] as const;

export type Drawing = (typeof DRAWINGS)[number];

export function drawingInTurn(books: number): Drawing {
  return DRAWINGS[books % DRAWINGS.length] ?? DRAWINGS[0];
}

// The address of the book itself shows its first section.
export function addressOfSection(book: string, section?: string): string {
  return section === undefined ? `/books/${book}` : `/books/${book}/sections/${section}`;
}

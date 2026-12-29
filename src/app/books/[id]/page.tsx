import { notFound } from 'next/navigation';
import { openBook } from '../../book/open-book.ts';
import { SectionPage } from '../../book/section-page.tsx';
import { openExcerptedCards } from '../../cards/open-cards.ts';

// A book opens at its first section.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sections: [first] } = await openBook(id);

  return first === undefined ? notFound() : <SectionPage key={first.id} saved={first} cards={await openExcerptedCards(id, first.id)} />;
}

import { openSection } from '../../../../book/open-book.ts';
import { SectionPage } from '../../../../book/section-page.tsx';
import { openExcerptedCards } from '../../../../cards/open-cards.ts';

export default async function Page({ params }: { params: Promise<{ id: string; section: string }> }) {
  const { id, section } = await params;
  const [saved, cards] = await Promise.all([openSection(id, section), openExcerptedCards(id, section)]);

  return <SectionPage key={saved.id} saved={saved} cards={cards} />;
}

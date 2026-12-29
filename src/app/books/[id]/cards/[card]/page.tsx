import { CardPage } from '../../../../card/card-page.tsx';
import { openCard, openListedCards } from '../../../../card/open-card.ts';

export default async function Page({ params }: { params: Promise<{ id: string; card: string }> }) {
  const { id, card } = await params;
  const opened = await openCard(id, card);

  // Each card has a page of its own, so that what is written on one never lands on another.
  return <CardPage key={opened.id} saved={opened} listed={await openListedCards(id, opened.section)} />;
}

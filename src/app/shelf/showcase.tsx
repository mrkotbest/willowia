'use client';

import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';
import type { Ref } from 'react';
import type { ShelvedBook } from '../../books/book.ts';
import { Ago } from '../../parts/ago.tsx';
import { buttonLook } from '../../parts/button-look.ts';
import { countOf } from '../../texts/count.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { AwaitedBook } from '../book/awaited-book.tsx';
import { Cover } from '../covers/cover.tsx';
import { BookMenu } from './book-menu.tsx';
import { CHOSEN_MENU } from './find-chosen.ts';
import { ShowcaseCards } from './showcase-cards.tsx';
import { showcaseLook } from './showcase-look.ts';
import { travelName } from './travel-name.ts';

interface Properties {
  book: ShelvedBook;
  cover: Ref<HTMLAnchorElement>;
  menu: Ref<HTMLButtonElement>;
  onSetUp: () => void;
  onDelete: () => void;
}

// The one book that can be entered from the shelf.
export function Showcase({ book: { id, name, drawing, changed, cards, first }, cover, menu, onSetUp, onDelete }: Properties) {
  const { card, language, shelf } = useTexts();
  const address: string = `/books/${id}`;

  return (
    <section aria-label={shelf.showcase} className={showcaseLook}>
      <Link ref={cover} href={address} aria-label={fill(shelf.openThis, { name })} className="group/cover block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:mx-auto" style={{ viewTransitionName: travelName(id) }}>
        <Cover name={name} drawing={drawing} className="w-36 shadow-[0_18px_40px_-18px_rgb(0_0_0/.55)] transition-transform duration-300 group-hover/cover:-translate-y-1 sm:w-52 lg:w-60" />
        <AwaitedBook />
      </Link>
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl leading-tight wrap-anywhere">{name}</h1>
            <p className="mt-1 text-sm text-muted-foreground"><Ago wrap time={changed} words={cards === 0 ? shelf.changed : fill(shelf.holds, { cards: countOf(cards, card.count, language) })} /></p>
          </div>
          <BookMenu ref={menu} id={CHOSEN_MENU} name={name} kind="outline" onSetUp={onSetUp} onDelete={onDelete} />
        </div>
        {first.length > 0 && <ShowcaseCards name={name} book={id} cards={first} className="grid gap-x-4 gap-y-1 max-sm:hidden lg:grid-cols-2" />}
        <Link href={address} className={buttonLook({ size: 'large', className: 'self-start' })}>
          {shelf.open}
          <ArrowRightIcon />
          <AwaitedBook />
        </Link>
        {first.length > 0 && <ShowcaseCards name={name} book={id} cards={first} className="grid gap-1 sm:hidden" />}
      </div>
    </section>
  );
}

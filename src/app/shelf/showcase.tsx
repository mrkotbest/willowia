'use client';

import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';
import type { Ref } from 'react';
import type { Book } from '../../books/book.ts';
import { Ago } from '../../parts/ago.tsx';
import { buttonLook } from '../../parts/button-look.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { AwaitedBook } from '../book/awaited-book.tsx';
import { Cover } from '../covers/cover.tsx';
import { BookMenu } from './book-menu.tsx';
import { showcaseLook } from './showcase-look.ts';
import { travelName } from './travel-name.ts';

interface Properties {
  book: Book;
  cover: Ref<HTMLAnchorElement>;
  menu: Ref<HTMLButtonElement>;
  onSetUp: () => void;
}

// The one book that can be entered from the shelf.
export function Showcase({ book: { id, name, drawing, changed }, cover, menu, onSetUp }: Properties) {
  const { shelf } = useTexts();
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
            <p className="mt-1 text-sm text-muted-foreground"><Ago time={changed} words={shelf.changed} /></p>
          </div>
          <BookMenu ref={menu} name={name} kind="outline" onSetUp={onSetUp} />
        </div>
        <Link href={address} className={buttonLook({ size: 'large', className: 'self-start' })}>
          {shelf.open}
          <ArrowRightIcon />
          <AwaitedBook />
        </Link>
      </div>
    </section>
  );
}

'use client';

import { BookOpenIcon } from 'lucide-react';
import { useRef } from 'react';
import { flushSync } from 'react-dom';
import type { ShelvedBook } from '../../books/book.ts';
import { without } from '../../books/by-id.ts';
import type { Drawing } from '../../books/drawings.ts';
import { EmptyNote } from '../../parts/empty-note.tsx';
import { refocus, refocusBeside } from '../../parts/refocus.ts';
import { travel } from '../../parts/travel.ts';
import { useKept } from '../../parts/use-kept.ts';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { chooseDrawing, renameBook } from '../books/actions.ts';
import { closePane, openPane } from '../settings/pane-address.ts';
import { useTrash } from '../trash/use-trash.ts';
import { BookTile } from './book-tile.tsx';
import { CoverSettings } from './cover-settings.tsx';
import { coversLook } from './covers-look.ts';
import { findChosen } from './find-chosen.ts';
import { NewBook } from './new-book.tsx';
import { Showcase } from './showcase.tsx';

interface Properties {
  saved: ShelvedBook[];
  // How many books lie in the trash. The covers of new ones go on in their turn after these too.
  deleted: number;
}

// All books of the author: the one she was in last, or took last, lies in the showcase, and the others stand below.
export function Shelf({ saved, deleted }: Properties) {
  const { shelf, site } = useTexts();
  const [books, change] = useKept(saved, site.notSaved);
  const [taken, take] = useSetting('book');
  const { remove: putInTrash } = useTrash();
  const cover = useRef<HTMLAnchorElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const shown = books.find(function isTaken({ id }): boolean {
    return id === taken;
  }) ?? books[0];

  if (shown === undefined)
    return <EmptyNote icon={BookOpenIcon} title={shelf.none} lead={shelf.noneLead} heading><NewBook books={deleted} /></EmptyNote>;

  const { id: chosen } = shown;
  const others = without(books, chosen);

  // The cover that was pressed is gone afterwards, so the focus and the eye go where its book is now.
  function bringForward(id: string): void {
    travel(function move(): void {
      flushSync(function show(): void {
        take(id);
      });
      cover.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }

  function setUp(id: string): void {
    if (id !== chosen)
      take(id);

    openPane('book');
  }

  function setUpChosen(): void {
    setUp(chosen);
  }

  function patch(part: Partial<ShelvedBook>, keep: () => Promise<void>): void {
    change(function predict(current) {
      return current.map(function put(book: ShelvedBook): ShelvedBook {
        return book.id === chosen ? { ...book, ...part } : book;
      });
    }, keep);
  }

  function rename(name: string): void {
    patch({ name }, function keep() {
      return renameBook(chosen, name);
    });
  }

  function chooseCover(drawing: Drawing): void {
    patch({ drawing }, function keep() {
      return chooseDrawing(chosen, drawing);
    });
  }

  function remove(id: string): void {
    const name: string = books.find(function isRemoved(book): boolean {
      return book.id === id;
    })?.name ?? '';

    change(function predict(current) {
      return without(current, id);
    }, function keep() {
      return putInTrash({ kind: 'book', book: id, id, name });
    });
  }

  function removeBelow(id: string, place: Element | null | undefined): void {
    refocusBeside(place, 'button', findChosen);
    remove(id);
  }

  function removeChosen(): void {
    refocus(findChosen);
    remove(chosen);
  }

  // The settings are those of the book, and close with it.
  function removeFromSettings(): void {
    closePane();
    removeChosen();
  }

  function findMenu(): HTMLElement | null {
    return menu.current;
  }

  return (
    <>
      <Showcase book={shown} cover={cover} menu={menu} onSetUp={setUpChosen} onDelete={removeChosen} />
      <section aria-label={others.length === 0 ? undefined : shelf.others} className="flex flex-col gap-4">
        <div className="flex min-h-8 items-center justify-end">
          {others.length > 0 && <h2 className="mr-auto text-lg">{shelf.others}</h2>}
          <NewBook books={books.length + deleted} />
        </div>
        <ul className={coversLook}>
          {others.map(function draw(book) {
            return <li key={book.id} className="min-w-0"><BookTile book={book} onTake={bringForward} onSetUp={setUp} onDelete={removeBelow} /></li>;
          })}
        </ul>
      </section>
      <CoverSettings book={shown} onRename={rename} onDraw={chooseCover} onDelete={removeFromSettings} home={findMenu} />
    </>
  );
}

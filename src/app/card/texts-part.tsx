'use client';

import { PlusIcon } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MOST_TEXTS } from '../../books/card.ts';
import { log } from '../../log.ts';
import { Hint } from '../../parts/hint.tsx';
import { offer, warn } from '../../parts/notify.ts';
import { announce } from '../../parts/other-windows.ts';
import { ReadyButton } from '../../parts/ready-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { useBook } from '../book/use-book.ts';
import { addText } from '../books/actions.ts';
import type { Draft, DraftText, TextEdit } from './saving/draft.ts';
import { TextRow } from './text-row.tsx';

interface Properties {
  draft: Draft;
  changeText: (id: string, part: TextEdit) => void;
}

// The texts of a card as they are written: each can be removed, and one can be added.
export function TextsPart({ draft: { id: card, texts }, changeText }: Properties) {
  const { card: words, site } = useTexts();
  const { book } = useBook();
  // The text that was added and has not arrived yet, or one that has come back, whose heading takes the focus when it is there.
  const [fresh, setFresh] = useState<string>();
  const places = useRef(new Map<string, HTMLElement>());
  const adding = useRef<boolean>(false);
  const add = useRef<HTMLButtonElement>(null);
  const shown = texts.filter(isShown);
  // The texts as they were drawn last, for the handler that must not change with them.
  const drawn = useRef<DraftText[]>(shown);

  useEffect(function reach(): void {
    const heading = fresh === undefined ? undefined : places.current.get(`${fresh}:heading`);

    if (heading === undefined)
      return;

    heading.focus();
    setFresh(undefined);
  }, [fresh, texts]);

  useLayoutEffect(function keep(): void {
    drawn.current = shown;
  });

  const place = useCallback(function place(key: string, element: HTMLElement | null): void {
    if (element === null)
      places.current.delete(key);
    else
      places.current.set(key, element);
  }, []);

  function addNew(): void {
    if (adding.current)
      return;

    adding.current = true;
    addText(book.id, card).then(function arrived(id: string): void {
      setFresh(id);
      announce();
    }, function failed(error: unknown): void {
      log.error('A text was not added', error);
      warn(site.notSaved);
    }).finally(function done(): void {
      adding.current = false;
    });
  }

  // The focus goes to the next text, or the one before it, or the button that adds, before the removed one is gone.
  const remove = useCallback(function remove(id: string): void {
    const at: number = drawn.current.findIndex(function isRemoved(text): boolean {
      return text.id === id;
    });
    const neighbour = drawn.current[at + 1] ?? drawn.current[at - 1];
    const next: HTMLElement | null | undefined = neighbour === undefined ? add.current : places.current.get(`${neighbour.id}:remove`);

    changeText(id, { removed: true });
    next?.focus();
    offer(words.textRemoved, {
      name: site.undo,
      run: function undo(): void {
        changeText(id, { removed: false });
        setFresh(id);
      },
    });
  }, [changeText, words.textRemoved, site.undo]);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-1">
        <h2 className="text-base">{words.texts}</h2>
        <Hint words={words.textsHint} />
      </div>
      {shown.length > 0 && (
        <ul className="flex flex-col gap-6">
          {shown.map(function draw(text) {
            return <TextRow key={text.id} text={text} onPlace={place} onChange={changeText} onRemove={remove} />;
          })}
        </ul>
      )}
      {shown.length < MOST_TEXTS && (
        <ReadyButton ref={add} kind="outline" onClick={addNew} className="self-start">
          <PlusIcon aria-hidden="true" />
          {words.text}
        </ReadyButton>
      )}
    </section>
  );
}

function isShown({ removed }: DraftText): boolean {
  return !removed;
}

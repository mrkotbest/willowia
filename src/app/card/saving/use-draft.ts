'use client';

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import type { CardKeeper, Shown } from './card-keeper.ts';
import type { CardEdit, Draft, DraftText, OpenCard, TextEdit } from './draft.ts';
import { openKeeper } from './keepers.ts';

interface Hold {
  keeper: CardKeeper;
  subscribe(this: void, listener: () => void): () => void;
  read(this: void): Shown;
  change(this: void, part: CardEdit): void;
  changeText(this: void, id: string, part: TextEdit): void;
}

type Drafted = Shown & Pick<Hold, 'change' | 'changeText'>;

// The card as it stands on the page. Whatever is changed here shows at once and saves itself.
// A page has to be made anew for each card, by its key.
export function useDraft(book: string, card: OpenCard): Drafted {
  const [{ keeper, subscribe, read, change, changeText }] = useState(function open(): Hold {
    return hold(openKeeper(book, card));
  });
  const shown = useSyncExternalStore(subscribe, read, read);

  useLayoutEffect(function follow(): void {
    keeper.accept(card);
  }, [keeper, card]);

  useEffect(function stay() {
    keeper.enter();

    return function leave(): void {
      keeper.leave();
    };
  }, [keeper]);

  return { ...shown, change, changeText };
}

// The functions stay the same while the card is open, so that a text is not drawn again whenever another one is written.
function hold(keeper: CardKeeper): Hold {
  return {
    keeper,
    subscribe: function subscribe(listener: () => void): () => void {
      return keeper.subscribe(listener);
    },
    read: function read(): Shown {
      return keeper.read();
    },
    change: function change(part: CardEdit): void {
      keeper.change(function put(draft: Draft): Draft {
        return { ...draft, ...part };
      });
    },
    changeText: function changeText(id: string, part: TextEdit): void {
      keeper.change(function put(draft: Draft): Draft {
        const texts = draft.texts.map(function patch(text): DraftText {
          return text.id === id ? { ...text, ...part } : text;
        });

        return { ...draft, texts };
      });
    },
  };
}

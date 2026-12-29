'use client';

import { log } from '../../log.ts';
import { offer, say, warn } from '../../parts/notify.ts';
import { announce } from '../../parts/other-windows.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { useTitle } from '../cards/use-title.ts';
import { noteBehind } from '../outdated.ts';
import { WAYS } from './removable.ts';
import type { Removable } from './removable.ts';

interface Trash {
  // Puts a thing into the trash and offers to undo that. A page that shows the thing is left before anything is read again.
  remove(this: void, thing: Removable, leave?: () => Promise<void>): Promise<void>;
  // Takes a thing back out of it and says so.
  restore(this: void, thing: Removable): Promise<void>;
}

export function useTrash(): Trash {
  const { site, trash } = useTexts();
  const titleOf = useTitle();

  async function remove(thing: Removable, leave?: () => Promise<void>): Promise<void> {
    await WAYS[thing.kind].remove(thing.book, thing.id);
    await leave?.();
    noteBehind();
    offer(fill(trash.deleted, { name: titleOf(thing.name) }), {
      name: site.undo,
      run: function undo(): void {
        restore(thing).then(announce, function fail(error: unknown): void {
          log.error('A deletion was not undone', error);
          warn(site.notSaved);
        });
      },
    });
  }

  async function restore({ kind, book, id, name }: Removable): Promise<void> {
    const section: string | undefined = await WAYS[kind].restore(book, id);

    say(fill(section === undefined ? trash.isBack : trash.isBackWith, { name: titleOf(name), section: section ?? '' }));
  }

  return { remove, restore };
}

import { Extension } from '@tiptap/core';
import type { Editor } from '@tiptap/core';
import type { Node } from '@tiptap/pm/model';
import { Plugin } from '@tiptap/pm/state';
import { LONGEST_TEXT } from '../../../books/text.ts';
import { DEEPEST } from '../../../writing/limits.ts';
import { isList } from '../../../writing/lists.ts';
import type { Written } from '../../../writing/written.ts';
import { refuse } from './refuse.ts';

export interface LimitWords {
  // What is said when a text would be too long, and when its lists would nest too deep.
  tooLong: string;
  tooDeep: string;
}

// The words are the editor's to give, as they follow the language of the page.
export function sayLimits(editor: Editor, words: LimitWords): void {
  const storage: LimitWords | undefined = (editor.storage as unknown as Record<string, LimitWords | undefined>).limits;

  if (storage !== undefined)
    Object.assign(storage, words);
}

// How many lists lie inside one another, at the deepest place of a node.
function levelsOf(node: Node): number {
  let deepest: number = 0;

  node.forEach(function look(child: Node): void {
    deepest = Math.max(deepest, levelsOf(child));
  });

  return isList(node.type.name) ? deepest + 1 : deepest;
}

// A change that makes a text longer or deeper than it may be is not made, whether typed, pasted or dropped.
// One that only shortens it passes, and so does a text set from outside, as such a text may be past the limits already.
export function createLimits(write: (document: Written) => string) {
  function lengthOf(node: Node): number {
    return write(node.toJSON() as Written).length;
  }

  return Extension.create<unknown, LimitWords>({
    name: 'limits',
    addStorage() {
      return { tooLong: '', tooDeep: '' };
    },
    addProseMirrorPlugins() {
      const words: LimitWords = this.storage;

      return [
        new Plugin({
          filterTransaction(transaction, state): boolean {
            if (!transaction.docChanged || transaction.getMeta('outside'))
              return true;

            const { doc } = transaction;
            const length: number = lengthOf(doc);

            if (length > LONGEST_TEXT && length > lengthOf(state.doc)) {
              refuse(words.tooLong);

              return false;
            }

            const levels: number = levelsOf(doc);

            if (levels > DEEPEST && levels > levelsOf(state.doc)) {
              refuse(words.tooDeep);

              return false;
            }

            return true;
          },
        }),
      ];
    },
  });
}

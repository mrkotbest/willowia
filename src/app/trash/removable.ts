import type { Trashed } from '../../books/trash.ts';
import * as actions from '../books/actions.ts';

// A thing that can be deleted.
export interface Removable {
  kind: Trashed['kind'];
  // The book it stands in; a book stands in itself.
  book: string;
  id: string;
  name: string;
}

interface Ways {
  remove: (book: string, id: string) => Promise<void>;
  // Gives the name of the section that came back with it, if one did.
  restore: (book: string, id: string) => Promise<string | undefined>;
}

// How each kind of thing goes into the trash and comes back from it.
export const WAYS: Record<Removable['kind'], Ways> = {
  book: { remove: actions.removeBook, restore: actions.restoreBook },
  section: { remove: actions.removeSection, restore: actions.restoreSection },
  card: { remove: actions.removeCard, restore: actions.restoreCard },
};

import { getDatabase } from '../../../database/database.ts';
import { listShelf } from '../../../operations/shelf.ts';
import { requireAuthor } from '../../../sign-in/author.ts';
import { Shelf } from '../../shelf/shelf.tsx';

export default async function Page() {
  return <Shelf saved={await listShelf(getDatabase(), await requireAuthor())} />;
}

import { getDatabase } from '../../../database/database.ts';
import { listShelf } from '../../../operations/shelf.ts';
import { requireAuthor } from '../../../sign-in/author.ts';
import { readDeleted } from '../../shelf/read-deleted.ts';
import { Shelf } from '../../shelf/shelf.tsx';

export default async function Page() {
  const [saved, deleted] = await Promise.all([listShelf(getDatabase(), await requireAuthor()), readDeleted()]);

  return <Shelf saved={saved} deleted={deleted.length} />;
}

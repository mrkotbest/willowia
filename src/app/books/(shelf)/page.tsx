import { getDatabase } from '../../../database/database.ts';
import { listBooks } from '../../../operations/books.ts';
import { requireAuthor } from '../../../sign-in/author.ts';
import { Shelf } from '../../shelf/shelf.tsx';

export default async function Page() {
  return <Shelf saved={await listBooks(getDatabase(), await requireAuthor())} />;
}

import { readDeleted } from './read-deleted.ts';
import { ShelfTrash } from './shelf-trash.tsx';

export async function DeletedBooks() {
  return <ShelfTrash saved={await readDeleted()} />;
}

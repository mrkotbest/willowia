import { redirect } from 'next/navigation';
import { readAuthor } from '../sign-in/author.ts';
import { Start } from './start.tsx';

// The first page of a visitor; an author's is the shelf.
export default async function Page() {
  return await readAuthor() === undefined ? <Start /> : redirect('/books');
}

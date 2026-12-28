import { readAuthor } from '../sign-in/author.ts';
import { Books } from './books.tsx';
import { Start } from './start.tsx';

export default async function Page() {
  const author: string | undefined = await readAuthor();

  return author === undefined ? <Start /> : <Books author={author} />;
}

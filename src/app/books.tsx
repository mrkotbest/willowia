import Link from 'next/link';
import { getDatabase } from '../database/database.ts';
import { LONGEST_NAME, listBooks } from '../operations/books.ts';
import { readTexts } from '../settings/settings.ts';
import { books as english } from '../texts/en/books.ts';
import { books as russian } from '../texts/ru/books.ts';
import { add, leave } from './actions.ts';
import { Submit } from './submit.tsx';

export async function Books({ author }: { author: string }) {
  const texts = await readTexts({ en: english, ru: russian });
  const books = await listBooks(getDatabase(), author);

  return (
    <main>
      <h1>{texts.heading}</h1>
      {books.length === 0 && <p>{texts.none}</p>}
      <ul>
        {books.map(function draw({ id, name }) {
          return <li key={id}><Link href={`/books/${id}`}>{name}</Link></li>;
        })}
      </ul>
      <form action={add}>
        <label htmlFor="name">{texts.name}</label>
        <input id="name" name="name" required maxLength={LONGEST_NAME} autoComplete="off" />
        <Submit>{texts.add}</Submit>
      </form>
      <form action={leave}>
        <Submit>{texts.signOut}</Submit>
      </form>
    </main>
  );
}

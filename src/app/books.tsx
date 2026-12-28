import Link from 'next/link';
import { getDatabase } from '../database/database.ts';
import { LONGEST_NAME, listBooks } from '../operations/books.ts';
import { Field } from '../parts/field.tsx';
import { Submit } from '../parts/submit.tsx';
import { readTexts } from '../settings/settings.ts';
import { books as english } from '../texts/en/books.ts';
import { books as russian } from '../texts/ru/books.ts';
import { add } from './actions.ts';
import { AuthorPage } from './author-page.tsx';

const LINK: string = '-mx-2 flex min-h-8 items-center rounded-md px-2 py-1 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-10';

export async function Books({ author }: { author: string }) {
  const texts = await readTexts({ en: english, ru: russian });
  const books = await listBooks(getDatabase(), author);

  return (
    <AuthorPage>
      <h1 className="text-3xl">{texts.heading}</h1>
      {books.length === 0 && <p className="text-muted-foreground">{texts.none}</p>}
      <ul>
        {books.map(function draw({ id, name }) {
          return <li key={id}><Link href={`/books/${id}`} className={LINK}>{name}</Link></li>;
        })}
      </ul>
      <form action={add} className="flex max-w-sm flex-col items-start gap-2">
        <label htmlFor="name" className="text-sm font-medium">{texts.name}</label>
        <Field id="name" name="name" required maxLength={LONGEST_NAME} autoComplete="off" />
        <Submit>{texts.add}</Submit>
      </form>
    </AuthorPage>
  );
}

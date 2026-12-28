import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getDatabase } from '../../../database/database.ts';
import { log } from '../../../log.ts';
import { readBook } from '../../../operations/books.ts';
import { MissingBook } from '../../../operations/missing-book.ts';
import { buttonLook } from '../../../parts/button-look.ts';
import { readTexts } from '../../../settings/settings.ts';
import { readAuthor } from '../../../sign-in/author.ts';
import { books as english } from '../../../texts/en/books.ts';
import { books as russian } from '../../../texts/ru/books.ts';
import { AuthorPage } from '../../author-page.tsx';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const texts = await readTexts({ en: english, ru: russian });
  const author: string | undefined = await readAuthor();

  if (author === undefined)
    redirect('/');

  const book = await open(author, (await params).id);

  return (
    <AuthorPage>
      <h1 className="text-3xl">{book.name}</h1>
      <ul className="flex flex-col gap-1">
        {book.sections.map(function draw({ id, name }) {
          return <li key={id}>{name}</li>;
        })}
      </ul>
      <Link href="/" className={buttonLook({ kind: 'outline', className: 'self-start' })}>{texts.heading}</Link>
    </AuthorPage>
  );
}

async function open(author: string, id: string): ReturnType<typeof readBook> {
  try {
    return await readBook(getDatabase(), author, id);
  } catch (error) {
    if (!(error instanceof MissingBook))
      throw error;

    log.info(error.message);
    notFound();
  }
}

'use server';

import { signOut } from '@workos-inc/authkit-nextjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDatabase } from '../database/database.ts';
import { log } from '../log.ts';
import { addBook } from '../operations/books.ts';
import { UnusableName } from '../operations/unusable-name.ts';
import { AUTOMATIC } from '../settings/choices.ts';
import { readLanguage, remember } from '../settings/settings.ts';
import { readAuthor } from '../sign-in/author.ts';

export async function add(form: FormData): Promise<void> {
  const author: string | undefined = await readAuthor();
  const name = form.get('name');

  if (author === undefined)
    redirect('/');

  try {
    await addBook(getDatabase(), author, typeof name === 'string' ? name : '', await readLanguage());
  } catch (error) {
    if (!(error instanceof UnusableName))
      throw error;

    // The field itself holds back a name that is too long, and an empty one is let go without a warning.
    log.info(error.message);

    return;
  }

  revalidatePath('/');
}

export async function leave(): Promise<void> {
  // The next person to sign in here has a language of their own.
  await remember('language', AUTOMATIC);
  await signOut();
}

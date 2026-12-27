'use server';

import { signOut } from '@workos-inc/authkit-nextjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDatabase } from '../database/database.ts';
import { addBook } from '../operations/books.ts';
import { readLanguage } from '../settings/settings.ts';
import { readAuthor } from '../sign-in/author.ts';

export async function add(form: FormData): Promise<void> {
  const author: string | undefined = await readAuthor();
  const name = form.get('name');

  if (author === undefined)
    redirect('/');

  if (typeof name !== 'string' || name.trim() === '')
    return;

  await addBook(getDatabase(), author, name, await readLanguage());
  revalidatePath('/');
}

export async function leave(): Promise<void> {
  await signOut();
}

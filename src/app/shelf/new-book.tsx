'use client';

import { PlusIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import type { ChangeEvent } from 'react';
import { drawingInTurn } from '../../books/drawings.ts';
import type { Drawing } from '../../books/drawings.ts';
import { LONGEST_NAME } from '../../books/names.ts';
import { log } from '../../log.ts';
import { Button } from '../../parts/button.tsx';
import { Field } from '../../parts/field.tsx';
import { FormDialog } from '../../parts/form-dialog.tsx';
import { warn } from '../../parts/notify.ts';
import { useReady } from '../../parts/use-ready.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { addBook } from '../books/actions.ts';
import { CoverChoice } from '../covers/cover-choice.tsx';

// Adds a book to those there are, and enters it.
export function NewBook({ books }: { books: number }) {
  const { shelf, site } = useTexts();
  const router = useRouter();
  const ready: boolean = useReady();
  const field: string = useId();
  const next: Drawing = drawingInTurn(books);
  const [open, setOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [chosen, choose] = useState<Drawing>();
  const drawing: Drawing = chosen ?? next;

  function begin(): void {
    setName('');
    choose(undefined);
    setOpen(true);
  }

  function close(): void {
    setOpen(false);
  }

  function type({ target }: ChangeEvent<HTMLInputElement>): void {
    setName(target.value);
  }

  async function create(): Promise<void> {
    try {
      router.push(`/books/${await addBook(name, drawing)}`);
    } catch (error) {
      log.error('A book was not added', error);
      warn(site.notSaved);
    }
  }

  return (
    <>
      <Button kind="outline" disabled={!ready} onClick={begin} className="disabled:opacity-100">
        <PlusIcon />
        {shelf.add}
      </Button>
      <FormDialog open={open} title={shelf.newBook} done={shelf.create} complete={name.trim() !== ''} dismissible={name === '' && chosen === undefined} onClose={close} onDone={create} className="sm:max-w-lg">
        <div className="flex flex-col gap-2">
          <label htmlFor={field} className="font-medium">{site.name}</label>
          <Field id={field} value={name} maxLength={LONGEST_NAME} autoFocus autoComplete="off" onChange={type} />
        </div>
        <CoverChoice name={name} drawing={drawing} onChoose={choose} />
      </FormDialog>
    </>
  );
}

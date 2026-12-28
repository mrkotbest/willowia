import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { Book } from '../books/book.ts';
import { LONGEST_NAME } from '../books/names.ts';
import type { Section } from '../books/section.ts';
import { addBook, listBooks, readBook } from '../operations/books.ts';
import { serveAuthor } from './serve-author.ts';

const BOOK = z.object({ id: z.string(), name: z.string() });

const SECTION = BOOK.extend({
  mark: z.enum(['characters', 'plot']).nullable().describe('Tells the section of characters and that of the plot from the others, whatever the author has called them'),
});

// Willowia is a closed world: nothing an assistant does here reaches anybody but the author.
const READING = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const ADDING = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false };

export function offerBooks(server: McpServer, account: string): void {
  server.registerTool('list_books', {
    title: 'List books',
    description: 'Lists the books the author keeps in Willowia, a workspace for everything around a novel except the text of its chapters. Gives the id and the name of each, the one changed last first. Use it when the author asks which books there are, or to find the id of one.',
    outputSchema: z.object({ books: z.array(BOOK) }),
    annotations: READING,
  }, async function list() {
    return serveAuthor(account, async function (database, author: string) {
      return { books: (await listBooks(database, author)).map(describeBook) };
    });
  });

  server.registerTool('read_book', {
    title: 'Read a book',
    description: 'Shows how one book in Willowia is built. Willowia is a workspace where an author keeps everything around a novel except the text of its chapters. Gives the name of the book and its sections in the order the author sees them. A new book has sections for characters, plot, terms and notes.',
    inputSchema: z.object({ id: z.string().describe('The id Willowia gave the book when it was added or listed. Its name does not work here') }),
    outputSchema: BOOK.extend({ sections: z.array(SECTION) }),
    annotations: READING,
  }, async function read({ id }) {
    return serveAuthor(account, async function (database, author: string) {
      const { sections, ...book } = await readBook(database, author, id);

      return { ...describeBook(book), sections: sections.map(describeSection) };
    });
  });

  server.registerTool('add_book', {
    title: 'Add a book',
    description: 'Adds a new book to Willowia, where the author keeps everything around a novel. The book gets sections for characters, plot, terms and notes, named in the author\'s language, and shows on the site at once. Every call adds one more book, also under a name that is already there.',
    inputSchema: z.object({ name: z.string().describe(`The name exactly as the author gave it, never translated: one line of up to ${LONGEST_NAME} characters`) }),
    outputSchema: BOOK,
    annotations: ADDING,
  }, async function add({ name }) {
    return serveAuthor(account, async function (database, author: string) {
      return describeBook(await addBook(database, author, name));
    });
  });
}

// The operations know more of a book than an assistant is told, and the client rejects an answer with more than it declared.
function describeBook({ id, name }: Book): { id: string; name: string } {
  return { id, name };
}

function describeSection({ id, name, mark }: Section): { id: string; name: string; mark: Section['mark'] } {
  return { id, name, mark };
}

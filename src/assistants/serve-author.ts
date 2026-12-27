import { getDatabase } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { log } from '../log.ts';
import { findAuthor } from '../operations/authors.ts';
import { Refusal } from '../operations/refusal.ts';

const STRANGER: string = 'This person has not opened Willowia yet. Ask them to sign in on the site once, and then try again.';
const FAULT: string = 'Willowia failed on its own side, and something may have been changed all the same. Look at what is there before you repeat this.';

// Does something with the books of the author who let the assistant in.
// An assistant is told what it can put right; of any other failure it learns only that there was one.
export async function serveAuthor<Result extends object>(account: string, work: (database: Database, author: string) => Promise<Result>): Promise<{ structuredContent: Result }> {
  try {
    const database = getDatabase();
    const author: string | undefined = await findAuthor(database, account);

    if (author === undefined)
      throw new Refusal(STRANGER);

    return { structuredContent: await work(database, author) };
  } catch (error) {
    if (error instanceof Refusal) {
      log.info(`An assistant was refused: ${error.message}`);
      throw error;
    }

    log.error('An assistant could not be served', error);
    throw new Error(FAULT, { cause: error });
  }
}

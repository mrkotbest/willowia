import { notFound } from 'next/navigation';
import { log } from '../../log.ts';
import { Refusal } from '../../operations/refusal.ts';

// Reading is refused only where there is nothing to read.
export async function orNotFound<Result>(reading: Promise<Result>): Promise<Result> {
  try {
    return await reading;
  } catch (error) {
    if (!(error instanceof Refusal))
      throw error;

    log.info(error.message);
    notFound();
  }
}

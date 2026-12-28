import Link from 'next/link';
import { buttonLook } from '../parts/button-look.ts';
import { Night } from './night.tsx';

interface Properties {
  heading: string;
  lead: string;
  // The words of the button that leads to the first page.
  next: string;
}

// A sign-in that was refused, and an address where nothing is.
export function DeadEnd({ heading, lead, next }: Properties) {
  return (
    <Night>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span className="moon mb-4 size-40 rounded-full" />
        <h1 className="text-3xl sm:text-4xl">{heading}</h1>
        <p className="mb-2 max-w-md text-lg text-pretty text-foreground/80">{lead}</p>
        <Link href="/" className={buttonLook({ size: 'entry' })}>{next}</Link>
      </main>
    </Night>
  );
}

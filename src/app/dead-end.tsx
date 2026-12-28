import Link from 'next/link';
import { buttonLook } from '../parts/button-look.ts';
import { Night } from './night.tsx';

interface Properties {
  heading: string;
  lead: string;
  // The words of the button, and where it leads.
  next: string;
  to: string;
}

// A sign-in that was refused, and an address where nothing is.
export function DeadEnd({ heading, lead, next, to }: Properties) {
  return (
    <Night>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span className="moon mb-4 size-40 rounded-full" />
        <h1 className="text-3xl sm:text-4xl">{heading}</h1>
        <p className="mb-2 max-w-md text-lg text-pretty text-foreground/80">{lead}</p>
        <Link href={to} className={buttonLook({ size: 'entry' })}>{next}</Link>
      </main>
    </Night>
  );
}

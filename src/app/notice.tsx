import type { ReactNode } from 'react';
import { Settings } from './settings.tsx';

// A page that says one thing and shows the way on.
export function Notice({ heading, text, children }: { heading: string; text: string; children: ReactNode }) {
  return (
    <>
      <main>
        <h1>{heading}</h1>
        <p>{text}</p>
        <p>{children}</p>
      </main>
      <Settings />
    </>
  );
}

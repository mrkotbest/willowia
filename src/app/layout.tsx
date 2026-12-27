import type { Metadata } from 'next';
import { Literata } from 'next/font/google';
import type { ReactNode } from 'react';
import { readChosenTheme, readLanguage } from '../settings/settings.ts';
import './globals.css';

// Downloaded while the site is built and served from its own address.
const literata = Literata({ subsets: ['latin', 'cyrillic'], axes: ['opsz'], variable: '--literata' });

export const metadata: Metadata = { title: 'Willowia' };

export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang={await readLanguage()} data-theme={await readChosenTheme()} className={literata.variable}>
      <body>{children}</body>
    </html>
  );
}

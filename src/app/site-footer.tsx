import Link from 'next/link';
import { readTexts } from '../settings/settings.ts';
import { site as english } from '../texts/en/site.ts';
import { site as russian } from '../texts/ru/site.ts';

const SOURCE: string = 'https://github.com/mrkotbest/willowia';

const LINK: string = 'inline-flex h-6 items-center rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-10';

export async function SiteFooter() {
  const texts = await readTexts({ en: english, ru: russian });

  return (
    <footer className="flex flex-wrap items-center gap-x-5 gap-y-1 py-4 text-xs text-foreground/75">
      <span>{`© ${new Date().getFullYear()} Willowia`}</span>
      <Link href="/privacy" className={LINK}>{texts.privacy}</Link>
      <a href={SOURCE} target="_blank" rel="noreferrer" className={LINK}>{texts.source}</a>
    </footer>
  );
}

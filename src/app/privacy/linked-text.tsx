import type { ReactNode } from 'react';

const LINK: RegExp = /\[([^\]]+)\]\((\w+)\)/;

const ADDRESSES: Record<string, string> = {
  contact: 'mailto:mrkotbest@gmail.com',
  google: 'https://developers.google.com/terms/api-services-user-data-policy',
  clauses: 'https://workos.com/legal/data-processing-addendum',
  vercel: 'https://vercel.com/legal/privacy-notice',
};

// A finger gets more room than a line of text has, and that room lies over the lines around.
const LOOK: string = 'relative inline-block rounded-sm text-primary underline underline-offset-3 outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:-my-2.5 pointer-coarse:py-2.5';

export function LinkedText({ text }: { text: string }) {
  // Cut this way, every plain piece is followed by the words of a link and the name of its address.
  const pieces: string[] = text.split(LINK);
  const drawn: ReactNode[] = [];

  for (let index: number = 0; index < pieces.length; index += 3) {
    const [plain, words, name] = pieces.slice(index, index + 3);

    drawn.push(plain);

    if (name !== undefined)
      drawn.push(<a key={index} href={ADDRESSES[name]} className={LOOK}>{words}</a>);
  }

  return drawn;
}

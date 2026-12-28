import { MailIcon } from 'lucide-react';
import type { Card } from './story.ts';

interface Drawing {
  ground: string;
  hair: string;
  skin: string;
  coat: string;
  back?: string;
  front: string;
}

const COAT: string = 'M12 84Q14 58 34 57V48H46V57Q66 58 68 84Z';
const NECK: string = 'M34 47H46V58Q40 64 34 58Z';

const DRAWINGS: Record<Exclude<Card, 'letter'>, Drawing> = {
  anna: {
    ground: '#cfe3d8',
    hair: '#5a2f22',
    skin: '#f0cdb2',
    coat: '#1f5e48',
    back: 'M25 37C24 22 30 15 40 15S56 22 55 37C55 48 58 57 61 68H19C22 57 25 48 25 37Z',
    front: 'M26 42C23 24 30 16 40 16S57 24 54 42C53 33 48 27 41 24C34 27 28 33 26 42Z',
  },
  mark: {
    ground: '#cdd8ec',
    hair: '#24304a',
    skin: '#e3b590',
    coat: '#33477c',
    front: 'M28 38C24 24 30 16 41 16S56 24 52 38C52 33 50 30 48 28C43 30 36 30 32 28C30 30 28 33 28 38Z',
  },
  olga: {
    ground: '#f0dcc0',
    hair: '#c98a2e',
    skin: '#f3d3bb',
    coat: '#8a3a5c',
    back: 'M25 37C24 22 30 16 40 16S56 22 55 37C56 45 57 52 50 53H30C23 52 24 45 25 37ZM40 5A7 7 0 1 1 40 19A7 7 0 1 1 40 5Z',
    front: 'M27 40C24 24 30 17 40 17S56 24 53 40C53 36 52 33 50 31C44 28 36 28 30 31C28 33 27 36 27 40Z',
  },
};

export function Face({ of }: { of: Card }) {
  if (of === 'letter')
    return <span className="grid size-14 place-items-center rounded-full bg-muted text-primary"><MailIcon className="size-5" /></span>;

  const { ground, hair, skin, coat, back, front } = DRAWINGS[of];

  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" className="size-14 rounded-full">
      <rect width="80" height="80" fill={ground} />
      {back && <path d={back} fill={hair} />}
      <path d={COAT} fill={coat} />
      <path d={NECK} style={{ fill: `color-mix(in srgb, ${skin} 92%, black)` }} />
      <ellipse cx="40" cy="37" rx="12" ry="15" fill={skin} />
      <path d={front} fill={hair} />
    </svg>
  );
}

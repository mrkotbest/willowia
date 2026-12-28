import Link from 'next/link';
import { Mark } from './mark.tsx';

export function Logo({ to }: { to: string }) {
  return (
    <Link href={to} className="-ml-1.5 flex h-9 items-center gap-2 rounded-lg pr-2 pl-1.5 text-lg font-semibold tracking-[-0.015em] outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-10">
      <Mark />
      Willowia
    </Link>
  );
}

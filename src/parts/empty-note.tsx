import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface Properties {
  icon: LucideIcon;
  title: string;
  lead?: string;
  // Whether the title is the heading of the page, where nothing else could be.
  heading?: boolean;
  // The next step, if there is one.
  children?: ReactNode;
}

// Stands in the middle of a place that has nothing to show.
export function EmptyNote({ icon: Icon, title, lead, heading = false, children }: Properties) {
  const Title: 'h1' | 'p' = heading ? 'h1' : 'p';

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-4 p-6 text-center text-sm">
      <span className="grid size-8 place-items-center rounded-lg bg-muted">
        <Icon className="size-4" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <Title className="font-medium tracking-normal text-balance">{title}</Title>
        {lead !== undefined && <p className="text-pretty text-muted-foreground">{lead}</p>}
      </div>
      {children}
    </div>
  );
}

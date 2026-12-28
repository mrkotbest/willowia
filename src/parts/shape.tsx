import { cn } from 'cn';

// Stands where something will be, until it has arrived.
export function Shape({ className }: { className?: string }) {
  return <span className={cn('block animate-pulse rounded-md bg-muted', className)} />;
}

import { cn } from '@/utils/cn';

/** Decorative 16px spinner (aria-hidden). Pair with visible or sr-only text. */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent',
        className,
      )}
    />
  );
}

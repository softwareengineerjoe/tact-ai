import { cn } from '@/utils/cn';

import { getInitials } from './getInitials';

const SIZE = {
  sm: 'h-6 w-6 text-overline tracking-normal',
  md: 'h-8 w-8 text-caption',
  lg: 'h-10 w-10 text-label',
} as const;

/** Decorative initials avatar (aria-hidden); the name must appear in text nearby. */
export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary-active',
        SIZE[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}

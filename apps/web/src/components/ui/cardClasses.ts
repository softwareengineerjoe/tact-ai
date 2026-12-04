import { cn } from '@/utils/cn';

export type CardPadding = 'none' | 'md' | 'lg';

const PADDING: Record<CardPadding, string> = {
  none: '',
  md: 'p-5',
  lg: 'p-6',
};

interface CardClassOptions {
  padding?: CardPadding;
  interactive?: boolean;
  selected?: boolean;
  className?: string;
}

/** Class string for card surfaces; use on a `<Link>` for whole-card links. */
export function cardClasses({
  padding = 'md',
  interactive = false,
  selected = false,
  className,
}: CardClassOptions = {}): string {
  return cn(
    'rounded-lg border bg-surface',
    selected ? 'border-primary bg-primary-subtle ring-1 ring-primary' : 'border-border',
    interactive &&
      'block cursor-pointer transition-[border-color,box-shadow] duration-150 hover:border-border-strong hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    PADDING[padding],
    className,
  );
}

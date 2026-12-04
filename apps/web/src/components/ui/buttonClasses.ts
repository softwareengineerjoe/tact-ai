import { cn } from '@/utils/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'danger-ghost'
  | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const VARIANT: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-primary-fg hover:bg-primary-hover active:bg-primary-active',
  secondary:
    'border border-border-strong bg-surface text-fg shadow-xs hover:bg-surface-muted',
  ghost: 'text-fg-body hover:bg-surface-muted',
  danger: 'bg-danger text-primary-fg hover:bg-danger/90',
  'danger-ghost': 'text-danger hover:bg-danger-subtle',
  link: 'text-primary underline-offset-4 hover:underline',
};

const DISABLED =
  'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-surface-muted disabled:text-fg-subtle disabled:shadow-none disabled:hover:bg-surface-muted aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-surface-muted aria-disabled:text-fg-subtle aria-disabled:shadow-none';

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-label max-md:h-9',
  md: 'h-10 px-4 text-body font-medium max-md:h-11',
  lg: 'h-11 px-5 text-body font-medium',
};

const ICON_ONLY: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 max-md:h-9 max-md:w-9',
  md: 'h-10 w-10 max-md:h-11 max-md:w-11',
  lg: 'h-11 w-11',
};

interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  className?: string;
}

/**
 * Class string for Button styling. Use it to style a router `<Link>` as a
 * button: `<Link to='/x' className={buttonClasses({ variant: 'secondary' })}>`.
 */
export function buttonClasses({
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
  className,
}: ButtonClassOptions = {}): string {
  const isLink = variant === 'link';
  return cn(
    BASE,
    VARIANT[variant],
    variant !== 'link' && DISABLED,
    !isLink && (iconOnly ? ICON_ONLY[size] : SIZE[size]),
    isLink && 'text-body',
    className,
  );
}

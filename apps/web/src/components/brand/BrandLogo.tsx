import { cn } from '@/utils/cn';

interface BrandLogoProps {
  /** Render only the mark (no wordmark). */
  markOnly?: boolean;
  /** Tailwind size class for the mark, e.g. 'h-8 w-8'. */
  className?: string;
  /** Wordmark colour: 'dark' (ink, on light surfaces) or 'light' (on dark green). */
  variant?: 'dark' | 'light';
}

/**
 * TACT AI mark: a letter T built as a team graph. Two people-nodes joined across
 * the top, a stem down to an open ring (the seat being filled).
 * `solid` = green tile with white glyph (light backgrounds). `inverse` = white
 * tile with green glyph (dark green surfaces such as the sidebar).
 * Original artwork; no third-party or trademarked assets.
 */
export function BrandMark({
  className,
  variant = 'solid',
}: {
  className?: string;
  variant?: 'solid' | 'inverse';
}) {
  const inverse = variant === 'inverse';
  const glyphStroke = inverse ? 'stroke-primary' : 'stroke-primary-fg';
  const glyphFill = inverse ? 'fill-primary' : 'fill-primary-fg';
  return (
    <svg
      viewBox='0 0 32 32'
      className={cn('h-8 w-8 shrink-0', className)}
      role='img'
      aria-label='TACT AI'
    >
      <rect
        width='32'
        height='32'
        rx='8'
        className={inverse ? 'fill-primary-fg' : 'fill-primary'}
      />
      <path
        d='M9.5 11h13M16 11v7.6'
        fill='none'
        strokeWidth='2.4'
        strokeLinecap='round'
        className={glyphStroke}
      />
      <circle cx='9.5' cy='11' r='3' className={glyphFill} />
      <circle cx='22.5' cy='11' r='3' className={glyphFill} />
      <circle
        cx='16'
        cy='22'
        r='2.6'
        fill='none'
        strokeWidth='2.2'
        className={glyphStroke}
      />
    </svg>
  );
}

/** Mark plus live-text wordmark (inherits the app font). */
export function BrandLogo({
  markOnly = false,
  className,
  variant = 'dark',
}: BrandLogoProps) {
  const onDark = variant === 'light';
  return (
    <span className='inline-flex items-center gap-2.5'>
      <BrandMark className={className} variant={onDark ? 'inverse' : 'solid'} />
      {markOnly ? null : (
        <span
          className={cn(
            'text-lg font-semibold tracking-tight',
            onDark ? 'text-primary-fg' : 'text-fg',
          )}
        >
          TACT<span className='font-medium opacity-65'> AI</span>
        </span>
      )}
    </span>
  );
}

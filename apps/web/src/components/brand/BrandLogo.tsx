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
 * The "Spark-T" (32-unit grid): a four-point AI spark whose side points form
 * the crossbar and whose long lower point forms the stem of a T. Team and AI in
 * one shape. Tia's avatar is built from the same spark, so the two read as one
 * family.
 */
export const SPARK_T_PATH =
  'M16 5Q18.5 8.5 27.4 11Q18.5 13.5 16 27.4Q13.5 13.5 4.6 11Q13.5 8.5 16 5Z';

/**
 * TACT AI mark. `solid` = green tile, white Spark-T, mint core (light
 * backgrounds). `inverse` = white tile, green Spark-T, mint core (dark green
 * surfaces such as the sidebar).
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
  return (
    <svg
      viewBox='0 0 32 32'
      className={cn('h-8 w-8 shrink-0', className)}
      role='img'
      aria-label='TACT AI'
    >
      <rect width='32' height='32' rx='8' className={inverse ? 'fill-primary-fg' : 'fill-primary'} />
      <path d={SPARK_T_PATH} className={inverse ? 'fill-primary' : 'fill-primary-fg'} />
      <circle cx='16' cy='11' r='2' className='fill-accent-mint' />
    </svg>
  );
}

/** Mark plus live-text wordmark (inherits the app font). */
export function BrandLogo({ markOnly = false, className, variant = 'dark' }: BrandLogoProps) {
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
          TACT
          <span className={onDark ? 'text-accent-mint' : 'text-primary'}> AI</span>
        </span>
      )}
    </span>
  );
}

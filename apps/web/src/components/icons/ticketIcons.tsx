import type { SVGProps } from 'react';

import { cn } from '@/utils/cn';

/**
 * Ticket-specific glyphs (type + priority) for the board. Same 24px grid and
 * stroke as the main icon set; decorative (aria-hidden), the meaning is always
 * carried by nearby text.
 */
type IconProps = SVGProps<SVGSVGElement>;

function Glyph({ children, className, ...props }: IconProps) {
  return (
    <svg
      viewBox='0 0 24 24'
      width='16'
      height='16'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.75'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={cn('shrink-0', className)}
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export function BugIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d='M9 8a3 3 0 0 1 6 0v1H9V8ZM7 11h10v3a5 5 0 0 1-10 0v-3ZM12 9v10M4 12l3 1M20 12l-3 1M4 18l3-1.5M20 18l-3-1.5' />
    </Glyph>
  );
}

export function StoryIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d='M7 4h10a1 1 0 0 1 1 1v15l-6-3.5L6 20V5a1 1 0 0 1 1-1Z' />
    </Glyph>
  );
}

export function TaskIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <rect x='4' y='4' width='16' height='16' rx='3' />
      <path d='m8.5 12.2 2.4 2.4 4.6-5' />
    </Glyph>
  );
}

export function EpicIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d='M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z' />
    </Glyph>
  );
}

export function ImprovementIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d='M12 19V6M6.5 11.5 12 6l5.5 5.5' />
    </Glyph>
  );
}

export function SupportIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <circle cx='12' cy='12' r='8' />
      <circle cx='12' cy='12' r='3' />
      <path d='m6.3 6.3 3.6 3.6M14.1 14.1l3.6 3.6M17.7 6.3l-3.6 3.6M9.9 14.1l-3.6 3.6' />
    </Glyph>
  );
}

/** Four-step signal bars; `level` 1 (low) to 4 (critical) fills that many. */
export function PrioritySignalIcon({
  level,
  className,
  ...props
}: IconProps & { level: 1 | 2 | 3 | 4 }) {
  const bars = [
    { x: 4, y: 15, h: 5 },
    { x: 9, y: 11, h: 9 },
    { x: 14, y: 7, h: 13 },
    { x: 19, y: 3, h: 17 },
  ];
  return (
    <svg
      viewBox='0 0 24 24'
      width='16'
      height='16'
      aria-hidden
      className={cn('shrink-0', className)}
      {...props}
    >
      {bars.map((bar, index) => (
        <rect
          key={bar.x}
          x={bar.x - 1.5}
          y={bar.y}
          width='3'
          height={bar.h}
          rx='1'
          fill='currentColor'
          opacity={index < level ? 1 : 0.22}
        />
      ))}
    </svg>
  );
}

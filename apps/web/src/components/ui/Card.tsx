import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/utils/cn';

import { cardClasses, type CardPadding } from './cardClasses';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'li' | 'aside';
  padding?: CardPadding;
  /** Hover treatment for clickable cards (the card itself must be a link/button). */
  interactive?: boolean;
  selected?: boolean;
}

/** White surface with a border and no resting shadow. */
export function Card({
  as: Tag = 'div',
  padding = 'md',
  interactive = false,
  selected = false,
  className,
  ...rest
}: CardProps) {
  return (
    <Tag
      {...rest}
      className={cardClasses({ padding, interactive, selected, className })}
    />
  );
}

interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned slot (button, link, badge). */
  action?: ReactNode;
  /** Heading level for the title. Default 2. */
  level?: 2 | 3 | 4;
  id?: string;
  className?: string;
}

/** Title (+ optional description and action) with a 16px gap below. */
export function CardHeader({
  title,
  description,
  action,
  level = 2,
  id,
  className,
}: CardHeaderProps) {
  const Heading = `h${level}` as 'h2' | 'h3' | 'h4';
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-4', className)}>
      <div className='min-w-0'>
        <Heading id={id} className='text-h3 text-fg'>
          {title}
        </Heading>
        {description ? (
          <p className='mt-0.5 text-body text-fg-muted'>{description}</p>
        ) : null}
      </div>
      {action ? <div className='shrink-0'>{action}</div> : null}
    </div>
  );
}

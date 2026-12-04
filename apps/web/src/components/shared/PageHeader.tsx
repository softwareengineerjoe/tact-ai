import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { ArrowLeftIcon } from '@/components/icons';
import { cn } from '@/utils/cn';

interface PageHeaderProps {
  id?: string;
  /** Page title (the one `h1`). Also sets `document.title` to "{title} · TACT AI". */
  title: string;
  description?: string;
  /** Small uppercase label above the title (muted). */
  eyebrow?: string;
  /** Back link above the title, e.g. `{ to: '/projects', label: 'Back to Projects' }`. */
  backTo?: { to: string; label: string };
  /** Inline status badge beside the title. */
  badge?: ReactNode;
  /** Row of small muted facts under the description. */
  meta?: ReactNode;
  /** Right-aligned actions; at most one primary Button. */
  actions?: ReactNode;
  /** @deprecated Ignored. Page headers no longer show an icon tile. */
  icon?: ReactNode;
  className?: string;
}

/** Page header v2: back link, eyebrow, H1 + badge, description, meta, actions. */
export function PageHeader({
  id,
  title,
  description,
  eyebrow,
  backTo,
  badge,
  meta,
  actions,
  className,
}: PageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · TACT AI`;
  }, [title]);

  return (
    <header className={cn('mb-6', className)}>
      {backTo ? (
        <Link
          to={backTo.to}
          className='mb-2 inline-flex min-h-6 items-center gap-1.5 rounded-md text-label text-fg-muted transition-colors hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        >
          <ArrowLeftIcon className='h-4 w-4' aria-hidden />
          {backTo.label}
        </Link>
      ) : null}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div className='min-w-0'>
          {eyebrow ? (
            <p className='text-overline uppercase text-fg-muted'>{eyebrow}</p>
          ) : null}
          <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
            <h1 id={id} className='text-h1 text-fg'>
              {title}
            </h1>
            {badge}
          </div>
          {description ? (
            <p className='mt-1 max-w-[65ch] text-body text-fg-muted'>
              {description}
            </p>
          ) : null}
          {meta ? (
            <div className='mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption font-normal text-fg-muted'>
              {meta}
            </div>
          ) : null}
        </div>
        {actions ? (
          <div className='flex shrink-0 flex-wrap items-center gap-2'>
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}

import { NavLink } from 'react-router-dom';

import { cn } from '@/utils/cn';

export interface TabItem {
  to: string;
  label: string;
  /** Match the path exactly (use for the first/overview tab). */
  end?: boolean;
  /** Skip this tab (e.g. the role lacks the permission). */
  hidden?: boolean;
}

interface TabsProps {
  items: readonly TabItem[];
  /** Accessible name for the navigation landmark, e.g. "Project sections". */
  'aria-label': string;
  className?: string;
}

/**
 * Link-based tab navigation. Each tab is a real route (`NavLink`), so the
 * active one gets `aria-current='page'`. Scrolls horizontally on small screens.
 */
export function Tabs({ items, 'aria-label': ariaLabel, className }: TabsProps) {
  return (
    <nav aria-label={ariaLabel} className={cn('border-b border-border', className)}>
      <ul className='no-scrollbar -mb-px flex gap-1 overflow-x-auto'>
        {items
          .filter((item) => !item.hidden)
          .map((item) => (
            <li key={item.to} className='shrink-0'>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex h-11 items-center border-b-2 px-3 text-body transition-colors focus-visible:-outline-offset-2',
                    isActive
                      ? 'border-primary font-semibold text-primary'
                      : 'border-transparent font-medium text-fg-muted hover:border-border-strong hover:text-fg',
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
      </ul>
    </nav>
  );
}

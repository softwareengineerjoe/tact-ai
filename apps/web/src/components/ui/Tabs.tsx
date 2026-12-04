import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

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
 * active one gets `aria-current='page'`. Tabs are tighter on phones so a typical
 * set fits; if they still overflow, the row scrolls and keeps the active tab in
 * view.
 */
export function Tabs({ items, 'aria-label': ariaLabel, className }: TabsProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !active) return;
    const left = active.offsetLeft - list.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < list.scrollLeft) list.scrollLeft = left;
    else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth;
  }, [pathname]);

  return (
    <nav aria-label={ariaLabel} className={cn('border-b border-border', className)}>
      <ul ref={listRef} className='no-scrollbar -mb-px flex overflow-x-auto sm:gap-1'>
        {items
          .filter((item) => !item.hidden)
          .map((item) => (
            <li key={item.to} className='shrink-0'>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex h-11 items-center border-b-2 px-2 text-body sm:px-3 transition-colors focus-visible:-outline-offset-2',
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

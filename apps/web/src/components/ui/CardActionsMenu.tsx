import type { ReactNode } from 'react';

import { MoreHorizontalIcon } from '@/components/icons';
import { cn } from '@/utils/cn';

import { Menu } from './Menu';

/**
 * The "..." actions menu for a card. Render it as a SIBLING of the card's main
 * button (never inside it), inside a wrapper with the `group relative` classes:
 *
 *   <div className='group relative'>
 *     <button className={cardClasses({ interactive: true })}>...</button>
 *     <CardActionsMenu title={item.title}>
 *       <MenuItem onSelect={open}>Open</MenuItem>
 *     </CardActionsMenu>
 *   </div>
 *
 * The trigger is named "More actions for {title}", sits top-right, shows on
 * hover/focus-within and always on touch devices. Children are `MenuItem`s.
 */
export function CardActionsMenu({
  title,
  placement = 'bottom',
  menuClassName = 'w-52',
  children,
}: {
  title: string;
  /** Open upwards for cards at the bottom of a scroll area. */
  placement?: 'bottom' | 'top';
  menuClassName?: string;
  children: ReactNode;
}) {
  return (
    <Menu
      className='!absolute right-1.5 top-1.5'
      placement={placement}
      menuClassName={menuClassName}
      trigger={({ props, open }) => (
        <button
          {...props}
          aria-label={`More actions for ${title}`}
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-md text-fg-muted transition-opacity hover:bg-surface-muted hover:text-fg focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary',
            open
              ? 'bg-surface-muted opacity-100'
              : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100',
          )}
        >
          <MoreHorizontalIcon className='h-4 w-4' />
        </button>
      )}
    >
      {children}
    </Menu>
  );
}

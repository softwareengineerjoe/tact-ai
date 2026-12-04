import { Link } from 'react-router-dom';

import { BellIcon } from '@/components/icons';
import { buttonClasses } from '@/components/ui';

import { useNotifications } from '../api/useNotifications';

/**
 * Top-bar bell: links to the notifications list and shows the unread count.
 * Read-only; the count comes from the same query the list uses.
 */
export function NotificationBell() {
  const { data } = useNotifications(true);
  const unread = data?.unread_count ?? 0;
  const label =
    unread > 0
      ? `Notifications, ${unread} unread`
      : 'Notifications';

  return (
    <Link
      to='/notifications'
      aria-label={label}
      className={buttonClasses({
        variant: 'ghost',
        size: 'sm',
        iconOnly: true,
        className: 'relative shrink-0',
      })}
    >
      <BellIcon className='h-5 w-5' aria-hidden />
      {unread > 0 ? (
        <span
          aria-hidden
          className='absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-overline tracking-normal text-primary-fg'
        >
          {unread > 9 ? '9+' : unread}
        </span>
      ) : null}
    </Link>
  );
}

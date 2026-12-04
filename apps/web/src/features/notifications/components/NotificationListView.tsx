import { Link } from 'react-router-dom';

import { Button, Card, MetaItem, MetaRow, cardAccent } from '@/components/ui';
import { CalendarIcon } from '@/components/icons';
import type { Notification } from '@/features/notifications/types';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/formatDate';

interface NotificationListViewProps {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  pendingId?: string;
  /** Whether the current role may open a notification's `link`. Default: never link. */
  canOpenLink?: (link: string | null) => boolean;
}

/** Presentational list of in-app notifications (MASTER FR-018). Pure. */
export function NotificationListView({
  notifications,
  onMarkRead,
  pendingId,
  canOpenLink = () => false,
}: NotificationListViewProps) {
  return (
    <Card padding='none' className='overflow-hidden shadow-xs'>
      <ul className='divide-y divide-border'>
        {notifications.map((notification) => {
          const titleClass = cn(
            'text-body text-fg',
            notification.is_read ? 'font-normal' : 'font-semibold',
          );
          return (
            <li
              key={notification.id}
              className={cn(
                // Phones stack "Mark read" under the text so the message keeps the full width.
                'flex flex-col gap-1 p-3 transition-colors hover:bg-surface-muted sm:flex-row sm:items-start sm:justify-between sm:gap-3',
                cardAccent(notification.is_read ? null : 'primary'),
              )}
            >
              <div className='flex min-w-0 gap-3'>
                <span
                  aria-hidden
                  className={cn(
                    'mt-2 h-2 w-2 shrink-0 rounded-full',
                    notification.is_read ? 'bg-transparent' : 'bg-primary',
                  )}
                />
                <div className='min-w-0'>
                  <p className={titleClass}>
                    {!notification.is_read ? (
                      <span className='sr-only'>Unread: </span>
                    ) : null}
                    {notification.link && canOpenLink(notification.link) ? (
                      <Link
                        to={notification.link}
                        className='rounded-sm underline decoration-fg-subtle underline-offset-2 hover:text-primary hover:decoration-primary'
                      >
                        {notification.title}
                      </Link>
                    ) : (
                      notification.title
                    )}
                  </p>
                  {notification.body ? (
                    <p className='mt-0.5 text-body text-fg-muted'>
                      {notification.body}
                    </p>
                  ) : null}
                  <MetaRow className='mt-1'>
                    <MetaItem icon={<CalendarIcon />} label='Received'>
                      {formatDateTime(notification.created_at)}
                    </MetaItem>
                  </MetaRow>
                </div>
              </div>
              {!notification.is_read ? (
                <Button
                  variant='ghost'
                  size='sm'
                  className='shrink-0 self-start max-sm:ml-2'
                  onClick={() => onMarkRead(notification.id)}
                  disabled={pendingId === notification.id}
                  aria-label={`Mark "${notification.title}" as read`}
                >
                  {pendingId === notification.id ? 'Marking…' : 'Mark read'}
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

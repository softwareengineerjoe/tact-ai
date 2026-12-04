import { useState } from 'react';

import {
  EmptyState,
  ErrorState,
  LoadingState,
  toast,
} from '@/components/shared';
import { useHasPermission } from '@/hooks/usePermissions';
import { cn } from '@/utils/cn';
import { useMarkNotificationRead } from '../api/useMarkNotificationRead';
import { useNotifications } from '../api/useNotifications';
import { NotificationListView } from '../components/NotificationListView';
import { canOpenNotificationLink } from '../utils';

/**
 * Owns the notifications lifecycle: loading / error / empty / success plus the
 * mark-read mutation with visible success/error feedback (MASTER FR-018). The
 * All/Unread toolbar stays mounted while the list reloads.
 */
export function NotificationListContainer() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { data, isPending, isError, error, refetch } =
    useNotifications(unreadOnly);
  const markRead = useMarkNotificationRead();
  const has = useHasPermission();

  const handleMarkRead = (id: string) => {
    markRead.mutate(id, {
      onSuccess: () => toast.success('Notification marked as read'),
      onError: (mutationError) => toast.error(mutationError.message),
    });
  };

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div
          role='group'
          aria-label='Show notifications'
          className='inline-flex rounded-md bg-surface-muted p-0.5'
        >
          <Segment
            label='All'
            isActive={!unreadOnly}
            onClick={() => setUnreadOnly(false)}
          />
          <Segment
            label='Unread'
            isActive={unreadOnly}
            onClick={() => setUnreadOnly(true)}
          />
        </div>
        <p role='status' className='text-caption text-fg-muted'>
          {data ? `${data.unread_count} unread of ${data.total}` : ''}
        </p>
      </div>

      {isPending ? (
        <LoadingState label='Loading notifications' variant='cards' />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.items.length === 0 ? (
        <EmptyState
          title={
            unreadOnly ? 'No unread notifications' : 'No notifications yet'
          }
          description="You're all caught up."
        />
      ) : (
        <NotificationListView
          notifications={data.items}
          onMarkRead={handleMarkRead}
          pendingId={markRead.isPending ? markRead.variables : undefined}
          canOpenLink={(link) => canOpenNotificationLink(link, has)}
        />
      )}
    </div>
  );
}

function Segment({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-pressed={isActive}
      className={cn(
        'h-9 rounded-sm px-4 text-label transition-colors max-md:h-10',
        isActive
          ? 'bg-surface text-fg shadow-xs'
          : 'text-fg-muted hover:text-fg',
      )}
    >
      {label}
    </button>
  );
}

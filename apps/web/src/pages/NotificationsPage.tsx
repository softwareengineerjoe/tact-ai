import { PageHeader } from '@/components/shared';
import { NotificationListContainer } from '@/features/notifications';

export function NotificationsPage() {
  return (
    <section aria-labelledby='notifications-title'>
      <PageHeader
        id='notifications-title'
        title='Notifications'
        description='Alerts about your projects, tickets and team.'
      />
      <NotificationListContainer />
    </section>
  );
}

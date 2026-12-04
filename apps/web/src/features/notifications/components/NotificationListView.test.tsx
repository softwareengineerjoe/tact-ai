import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { NotificationListView } from '@/features/notifications/components/NotificationListView';
import type { Notification } from '@/features/notifications/types';
import { canOpenNotificationLink } from '@/features/notifications/utils';
import type { Permission } from '@/types/permissions';

function makeNotification(overrides?: Partial<Notification>): Notification {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    type: 'ticket_blocked',
    title: 'A ticket is blocked',
    body: 'Wire up charts is blocked.',
    link: '/tickets',
    is_read: false,
    read_at: null,
    created_at: '2026-09-14T08:00:00.000Z',
    ...overrides,
  };
}

function renderView(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

const holds =
  (...granted: Permission[]) =>
  (permission: Permission) =>
    granted.includes(permission);

describe('canOpenNotificationLink', () => {
  it('maps each route to its permission', () => {
    expect(canOpenNotificationLink('/tickets', holds('tickets.view'))).toBe(true);
    expect(canOpenNotificationLink('/tickets', holds('projects.view'))).toBe(false);
    expect(canOpenNotificationLink('/projects/123', holds('projects.view'))).toBe(true);
    expect(canOpenNotificationLink('/people', holds('people.view'))).toBe(true);
    expect(canOpenNotificationLink('/dashboard', holds('reports.view'))).toBe(true);
  });

  it('never links empty, external or unknown routes', () => {
    const all = holds('tickets.view', 'projects.view', 'people.view', 'reports.view');
    expect(canOpenNotificationLink(null, all)).toBe(false);
    expect(canOpenNotificationLink('https://example.com/tickets', all)).toBe(false);
    expect(canOpenNotificationLink('/ticketsfoo', all)).toBe(false);
    expect(canOpenNotificationLink('/somewhere-else', all)).toBe(false);
  });
});

describe('NotificationListView', () => {
  it('links the title only when the role can open the target route', () => {
    const notification = makeNotification({ link: '/tickets' });
    const { unmount } = renderView(
      <NotificationListView
        notifications={[notification]}
        onMarkRead={vi.fn()}
        canOpenLink={(link) => canOpenNotificationLink(link, holds('tickets.view'))}
      />,
    );
    expect(
      screen.getByRole('link', { name: 'A ticket is blocked' }),
    ).toHaveAttribute('href', '/tickets');
    unmount();

    renderView(
      <NotificationListView
        notifications={[notification]}
        onMarkRead={vi.fn()}
        canOpenLink={(link) => canOpenNotificationLink(link, holds('projects.view'))}
      />,
    );
    expect(screen.getByText('A ticket is blocked')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('renders the title, body, and a mark-read action for unread items', () => {
    renderView(
      <NotificationListView
        notifications={[makeNotification()]}
        onMarkRead={vi.fn()}
      />,
    );

    expect(screen.getByText('A ticket is blocked')).toBeInTheDocument();
    expect(screen.getByText('Wire up charts is blocked.')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Mark .* as read/ }),
    ).toBeInTheDocument();
  });

  it('hides the mark-read action for already-read items', () => {
    renderView(
      <NotificationListView
        notifications={[
          makeNotification({
            is_read: true,
            read_at: '2026-09-14T09:00:00.000Z',
          }),
        ]}
        onMarkRead={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole('button', { name: /Mark .* as read/ }),
    ).not.toBeInTheDocument();
  });

  it('calls onMarkRead with the notification id when clicked', async () => {
    const onMarkRead = vi.fn();
    renderView(
      <NotificationListView
        notifications={[makeNotification()]}
        onMarkRead={onMarkRead}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: /Mark .* as read/ }));

    expect(onMarkRead).toHaveBeenCalledWith(
      '00000000-0000-0000-0000-000000000001',
    );
  });
});

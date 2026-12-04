import { render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppLayout } from '@/app/AppLayout';
import { DefaultLanding } from '@/app/DefaultLanding';
import { setActiveDemoRole } from '@/app/auth/demoRole';
import { RequireDemoRole } from '@/app/guards/RequireDemoRole';
import { RequirePermission } from '@/app/guards/RequirePermission';
import type { Permission } from '@/types/permissions';

import { ROLE_KEYS } from './rolePermissions';
import { RoleProviders } from './testUtils';

vi.mock('@/services/notificationsService', () => ({
  notificationsService: {
    list: vi.fn().mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      page_size: 20,
      unread_count: 3,
    }),
    markRead: vi.fn(),
  },
}));

const GATED: Array<[string, Permission]> = [
  ['/dashboard', 'reports.view'],
  ['/projects', 'projects.view'],
  ['/people', 'people.view'],
  ['/tickets', 'tickets.view'],
  ['/assistant', 'assistant.use'],
];

function routes() {
  return [
    { path: '/welcome', element: <p>welcome page</p> },
    {
      element: (
        <RequireDemoRole>
          <AppLayout />
        </RequireDemoRole>
      ),
      children: [
        { index: true, element: <DefaultLanding /> },
        ...GATED.map(([path, permission]) => ({
          path,
          element: (
            <RequirePermission permission={permission}>
              <p>{`page ${path}`}</p>
            </RequirePermission>
          ),
        })),
        { path: '/my-work', element: <p>page /my-work</p> },
        { path: '/about', element: <p>about page</p> },
      ],
    },
  ];
}

function renderAt(path: string, roleKey: string) {
  const router = createMemoryRouter(routes(), { initialEntries: [path] });
  render(
    <RoleProviders roleKey={roleKey}>
      <RouterProvider router={router} />
    </RoleProviders>,
  );
  return router;
}

describe('app shell routing', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('tact-ai.tutorial-done', 'true');
  });
  afterEach(() => localStorage.clear());

  it('sends a visitor with no stored role to /welcome from any in-app route', async () => {
    const router = renderAt('/projects', 'organization_admin');
    expect(await screen.findByText('welcome page')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/welcome');
  });

  it.each(ROLE_KEYS)('landing for %s never shows a forbidden page', async (roleKey) => {
    setActiveDemoRole(roleKey);
    renderAt('/', roleKey);
    expect(await screen.findByText(/^page \//)).toBeInTheDocument();
    expect(screen.queryByText(/isn.t part of the/i)).not.toBeInTheDocument();
  });

  it('renders a labelled forbidden page with a way home for a role without access', async () => {
    setActiveDemoRole('team_member');
    renderAt('/dashboard', 'team_member');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /isn.t part of the team member view/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /go to home/i })).toHaveAttribute('href', '/');
  });

  it('shows only the sidebar items the role may open, plus About and Exit', async () => {
    setActiveDemoRole('executive_viewer');
    renderAt('/dashboard', 'executive_viewer');
    const nav = await screen.findByRole('navigation', { name: 'Primary' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Dashboard', 'Projects', 'Assistant']);
    expect(screen.getAllByRole('link', { name: /about/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /exit/i })).toBeInTheDocument();
  });

  it('has a skip link, a single main landmark, and a notification bell with the unread count', async () => {
    setActiveDemoRole('project_manager');
    renderAt('/dashboard', 'project_manager');
    expect(await screen.findByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main',
    );
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(await screen.findByRole('link', { name: 'Notifications, 3 unread' })).toHaveAttribute(
      'href',
      '/notifications',
    );
  });

  it('lands the Team Member on My work, listed first in the sidebar', async () => {
    setActiveDemoRole('team_member');
    const router = renderAt('/', 'team_member');
    expect(await screen.findByText('page /my-work')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/my-work');
    const nav = await screen.findByRole('navigation', { name: 'Primary' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['My work', 'Projects', 'Tickets', 'Assistant']);
  });

  it('has no static role card in the sidebar; the top-bar menu names the identity', async () => {
    setActiveDemoRole('team_member');
    renderAt('/my-work', 'team_member');
    const trigger = await screen.findByRole('button', {
      name: /viewing as daniel cruz · team member/i,
    });
    expect(trigger).toBeInTheDocument();
    const sidebar = screen.getByLabelText('Sidebar');
    expect(within(sidebar).queryByText(/viewing as/i)).not.toBeInTheDocument();
  });
});

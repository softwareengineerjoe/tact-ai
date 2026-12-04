import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppLayout } from '@/app/AppLayout';
import { getActiveDemoRole, setActiveDemoRole } from '@/app/auth/demoRole';

import { RoleProviders } from './testUtils';

vi.mock('@/services/notificationsService', () => ({
  notificationsService: {
    list: vi.fn().mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      page_size: 20,
      unread_count: 0,
    }),
    markRead: vi.fn(),
  },
}));

function renderShell() {
  const router = createMemoryRouter(
    [{ element: <AppLayout />, children: [{ index: true, element: <p>home</p> }] }],
    { initialEntries: ['/'] },
  );
  render(
    <RoleProviders roleKey='project_manager'>
      <RouterProvider router={router} />
    </RoleProviders>,
  );
}

describe('Exit demo confirmation', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('tact-ai.tutorial-done', 'true');
    setActiveDemoRole('project_manager');
    vi.stubGlobal('location', { ...window.location, assign: vi.fn() });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('opens a confirmation instead of exiting immediately', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole('button', { name: /exit demo/i }));

    const dialog = screen.getByRole('dialog', { name: 'Exit the demo?' });
    expect(dialog).toHaveTextContent(/Viewing as menu in the top bar/);
    expect(screen.getByRole('button', { name: 'Stay in demo' })).toHaveFocus();
    expect(window.location.assign).not.toHaveBeenCalled();
    expect(getActiveDemoRole()).toBe('project_manager');
  });

  it('keeps the role and does not navigate when cancelled', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole('button', { name: /exit demo/i }));
    await user.click(screen.getByRole('button', { name: 'Stay in demo' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(getActiveDemoRole()).toBe('project_manager');
    expect(window.location.assign).not.toHaveBeenCalled();
  });

  it('clears the role and goes to /welcome when confirmed', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole('button', { name: /exit demo/i }));
    const dialog = screen.getByRole('dialog', { name: 'Exit the demo?' });
    await user.click(
      Array.from(dialog.querySelectorAll('button')).find(
        (b) => b.textContent === 'Exit demo',
      ) as HTMLElement,
    );

    expect(getActiveDemoRole()).toBeNull();
    expect(window.location.assign).toHaveBeenCalledWith('/welcome');
  });
});

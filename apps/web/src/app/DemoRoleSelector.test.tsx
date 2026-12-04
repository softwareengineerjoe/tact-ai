import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionContext } from '@/app/auth/useSession';
import { DemoRoleSelector } from '@/app/DemoRoleSelector';
import { getActiveDemoRole, setActiveDemoRole } from '@/app/auth/demoRole';

describe('DemoRoleSelector', () => {
  beforeEach(() => {
    localStorage.clear();
    setActiveDemoRole('project_manager');
    // jsdom doesn't implement navigation, and its Location methods throw when
    // called on a copied object, so stub the one the component uses.
    vi.stubGlobal('location', { ...window.location, assign: vi.fn() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows the active role on the trigger', () => {
    render(<DemoRoleSelector />);
    expect(screen.getByRole('button', { name: /viewing as project manager/i })).toBeInTheDocument();
  });

  it('lists every role and marks the current one', async () => {
    const user = userEvent.setup();
    render(<DemoRoleSelector />);
    await user.click(screen.getByRole('button', { name: /viewing as/i }));

    const items = screen.getAllByRole('menuitemradio');
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('Organization Administrator'),
      expect.stringContaining('Resource Manager'),
      expect.stringContaining('Project Manager'),
      expect.stringContaining('Executive Viewer'),
      expect.stringContaining('Team Member'),
    ]);
    expect(items[2]).toHaveAttribute('aria-checked', 'true');
    // Opening the menu alone never switches or navigates.
    expect(window.location.assign).not.toHaveBeenCalled();
  });

  it('stores the chosen role and navigates to the role home', async () => {
    const user = userEvent.setup();
    render(<DemoRoleSelector />);
    await user.click(screen.getByRole('button', { name: /viewing as/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /team member/i }));

    expect(getActiveDemoRole()).toBe('team_member');
    expect(window.location.assign).toHaveBeenCalledWith('/');
  });

  it('does nothing when the current role is picked again', async () => {
    const user = userEvent.setup();
    render(<DemoRoleSelector />);
    await user.click(screen.getByRole('button', { name: /viewing as/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /project manager/i }));

    expect(window.location.assign).not.toHaveBeenCalled();
  });

  it('names the employee when the role acts as one', () => {
    setActiveDemoRole('team_member');
    render(
      <SessionContext.Provider
        value={{
          userId: 'u1',
          organizationId: 'o1',
          roles: ['team_member'],
          permissions: [],
          employee: { id: 'e1', displayName: 'Daniel Cruz', jobTitle: null },
        }}
      >
        <DemoRoleSelector />
      </SessionContext.Provider>,
    );
    expect(
      screen.getByRole('button', {
        name: /viewing as daniel cruz · team member/i,
      }),
    ).toBeInTheDocument();
  });
});

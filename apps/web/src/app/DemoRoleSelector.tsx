import { useContext } from 'react';

import {
  DEFAULT_DEMO_ROLE_KEY,
  DEMO_ROLES,
  getActiveDemoRole,
  getDemoRoleLabel,
  setActiveDemoRole,
} from '@/app/auth/demoRole';
import { SessionContext } from '@/app/auth/useSession';
import { ChevronDownIcon } from '@/components/icons';
import { Avatar, Button, Menu, MenuItem } from '@/components/ui';

/**
 * Demo-only role switcher (MASTER FR-001). An explicit menu (not a native
 * select, which changes on every arrow key): choosing a role stores it and
 * navigates to `/`, the role's home. The full reload is intentional so every
 * query, including the session, refetches with the new role's permissions.
 * Replaced by real Entra ID sign-in in Phase 2.
 */
export function DemoRoleSelector() {
  const active = getActiveDemoRole() ?? DEFAULT_DEMO_ROLE_KEY;
  const activeLabel = getDemoRoleLabel(active);
  // Optional: the menu also renders where no session is provided.
  const employee = useContext(SessionContext)?.employee ?? null;
  // "Daniel Cruz · Team Member" when the role acts as a named employee.
  const identity = employee ? `${employee.displayName} · ${activeLabel}` : activeLabel;

  const choose = (key: string) => {
    if (key === active) return;
    setActiveDemoRole(key);
    window.location.assign('/');
  };

  return (
    <Menu
      menuClassName='w-72'
      trigger={({ props }) => (
        <Button {...props} variant='secondary' size='sm' className='!h-10 !gap-2 !px-2.5'>
          <Avatar name={employee?.displayName ?? activeLabel} size='sm' />
          <span className='min-w-0 text-left leading-tight'>
            <span className='block text-caption font-normal text-fg-muted max-lg:sr-only'>
              Viewing as
            </span>
            <span className='block max-w-[16rem] truncate text-label text-fg max-sm:sr-only'>
              {identity}
            </span>
          </span>
          <ChevronDownIcon className='h-4 w-4 text-fg-muted' aria-hidden />
        </Button>
      )}
    >
      {DEMO_ROLES.map((role) => (
        <MenuItem
          key={role.key}
          checked={role.key === active}
          description={role.tagline}
          onSelect={() => choose(role.key)}
        >
          {role.label}
        </MenuItem>
      ))}
    </Menu>
  );
}

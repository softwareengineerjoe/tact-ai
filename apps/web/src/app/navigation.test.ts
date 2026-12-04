import { describe, expect, it } from 'vitest';

import { getLandingPath, getVisibleNavItems } from '@/app/navigation';
import type { Permission } from '@/types/permissions';

import { ROLE_PERMISSIONS } from './rolePermissions';

// Only the demo Team Member acts as an employee.
const isEmployee = (roleKey: string) => roleKey === 'team_member';

const can = (roleKey: string) => {
  const granted = new Set<Permission>(ROLE_PERMISSIONS[roleKey]);
  return (permission: Permission) => granted.has(permission);
};

const EXPECTED_NAV: Record<string, string[]> = {
  organization_admin: ['Dashboard', 'Projects', 'People', 'Tickets', 'Assistant'],
  resource_manager: ['Dashboard', 'Projects', 'People', 'Assistant'],
  project_manager: ['Dashboard', 'Projects', 'People', 'Tickets', 'Assistant'],
  executive_viewer: ['Dashboard', 'Projects', 'Assistant'],
  team_member: ['My work', 'Projects', 'Tickets', 'Assistant'],
};

const EXPECTED_HOME: Record<string, string> = {
  organization_admin: '/dashboard',
  resource_manager: '/dashboard',
  project_manager: '/dashboard',
  executive_viewer: '/dashboard',
  team_member: '/my-work',
};

describe('navigation', () => {
  it.each(Object.keys(EXPECTED_NAV))('lists the right items for %s', (roleKey) => {
    expect(getVisibleNavItems(can(roleKey), isEmployee(roleKey)).map((item) => item.label)).toEqual(
      EXPECTED_NAV[roleKey],
    );
  });

  it.each(Object.keys(EXPECTED_HOME))('lands %s on a page it can open', (roleKey) => {
    expect(getLandingPath(can(roleKey), isEmployee(roleKey))).toBe(EXPECTED_HOME[roleKey]);
  });

  it('hides My work and skips its landing without an employee identity', () => {
    expect(getVisibleNavItems(can('team_member')).map((item) => item.label)).toEqual([
      'Projects',
      'Tickets',
      'Assistant',
    ]);
    expect(getLandingPath(can('team_member'))).toBe('/tickets');
  });
});

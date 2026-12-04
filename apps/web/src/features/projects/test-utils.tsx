/* eslint-disable react-refresh/only-export-components -- test helper module */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { PERMISSIONS, type Permission } from '@/types/permissions';

/** The five demo roles' permission sets (mirrors apps/api demo_roles.py). */
export const ROLE_PERMISSIONS = {
  organization_admin: [...PERMISSIONS],
  resource_manager: [
    'projects.view',
    'people.view',
    'people.edit',
    'people.skills.manage',
    'people.availability.view',
    'people.availability.manage',
    'people.workload.view',
    'people.export',
    'team.recommend',
    'team.assign',
    'team.remove',
    'team.override_capacity',
    'reports.view',
    'assistant.use',
  ],
  project_manager: [
    'projects.create',
    'projects.view',
    'projects.edit',
    'projects.archive',
    'projects.close',
    'people.view',
    'people.availability.view',
    'people.workload.view',
    'team.recommend',
    'team.assign',
    'team.remove',
    'tickets.view',
    'tickets.create',
    'tickets.edit',
    'tickets.assign',
    'tickets.transition',
    'feedback.create',
    'feedback.view_shared',
    'feedback.view_private',
    'feedback.edit',
    'reports.view',
    'reports.generate',
    'assistant.use',
    'assistant.propose_actions',
    'assistant.approve_actions',
  ],
  executive_viewer: [
    'projects.view',
    'people.workload.view',
    'reports.view',
    'assistant.use',
  ],
  team_member: [
    'projects.view',
    'tickets.view',
    'feedback.view_shared',
    'feedback.acknowledge',
    'assistant.use',
  ],
} as const satisfies Record<string, readonly Permission[]>;

export type RoleKey = keyof typeof ROLE_PERMISSIONS;

export const ROLE_KEYS = Object.keys(ROLE_PERMISSIONS) as RoleKey[];

/** Renders `ui` as the given role (or explicit permissions) inside a router. */
export function renderAsRole(
  ui: ReactElement,
  role: RoleKey | readonly Permission[],
  options: { route?: string } = {},
) {
  const permissions = (
    typeof role === 'string' ? ROLE_PERMISSIONS[role] : role
  ) as Permission[];
  const session: Session = {
    userId: 'u1',
    organizationId: 'o1',
    roles: [typeof role === 'string' ? role : 'custom'],
    permissions,
    // The demo Team Member acts as a seeded employee.
    employee:
      role === 'team_member'
        ? { id: 'emp-1002', displayName: 'Daniel Cruz', jobTitle: 'Backend Engineer' }
        : null,
  };
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SessionContext.Provider value={session}>
        <MemoryRouter initialEntries={[options.route ?? '/']}>
          {ui}
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

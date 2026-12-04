import type { ReactNode } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { ROLE_PERMISSIONS } from './rolePermissions';

/** Session + query providers for rendering shell pieces as a given role. */
export function RoleProviders({
  roleKey,
  children,
}: {
  roleKey: string;
  children: ReactNode;
}) {
  const session: Session = {
    userId: 'user-1',
    organizationId: 'org-1',
    roles: [roleKey],
    permissions: [...(ROLE_PERMISSIONS[roleKey] ?? [])],
    // The demo Team Member acts as a seeded employee.
    employee:
      roleKey === 'team_member'
        ? { id: 'emp-1002', displayName: 'Daniel Cruz', jobTitle: 'Backend Engineer' }
        : null,
  };
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  return (
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
    </QueryClientProvider>
  );
}

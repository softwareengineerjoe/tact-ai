import { createContext, useContext } from 'react';

import type { Permission } from '@/types/permissions';

export interface Session {
  userId: string;
  organizationId: string;
  roles: string[];
  permissions: Permission[];
  /** The employee this session acts as (demo Team Member), if any. */
  employee?: {
    id: string;
    displayName: string;
    jobTitle: string | null;
  } | null;
}

export const SessionContext = createContext<Session | null>(null);

/** Returns the authenticated session. Throws if used outside the provider. */
export function useSession(): Session {
  const session = useContext(SessionContext);
  if (session === null) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return session;
}

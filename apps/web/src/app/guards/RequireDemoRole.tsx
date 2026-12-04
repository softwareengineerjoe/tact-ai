import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

import { getActiveDemoRole } from '@/app/auth/demoRole';

/**
 * Every in-app route needs a chosen demo role. Without one the backend would
 * silently treat the visitor as Organization Administrator, so send them to the
 * welcome page to pick a role first.
 */
export function RequireDemoRole({ children }: { children: ReactNode }) {
  if (!getActiveDemoRole()) return <Navigate to='/welcome' replace />;
  return <>{children}</>;
}

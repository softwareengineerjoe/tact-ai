import { Navigate } from 'react-router-dom';

import { getActiveDemoRole } from '@/app/auth/demoRole';
import { useSession } from '@/app/auth/useSession';
import { getLandingPath } from '@/app/navigation';
import { useHasPermission } from '@/hooks/usePermissions';

/**
 * The one landing rule: every entry point (welcome card, role menu, logo, tour
 * end) navigates to `/`, and this decides the role's home (see LANDING_ORDER in
 * navigation.tsx), so no role ever starts on a page it cannot open.
 */
export function DefaultLanding() {
  const hasPermission = useHasPermission();
  const hasEmployee = Boolean(useSession().employee);

  if (!getActiveDemoRole()) {
    return <Navigate to='/welcome' replace />;
  }

  return <Navigate to={getLandingPath(hasPermission, hasEmployee)} replace />;
}

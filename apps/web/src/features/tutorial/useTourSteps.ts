import { useMemo } from 'react';

import { getActiveDemoRole, getDemoRoleLabel } from '@/app/auth/demoRole';
import { useSession } from '@/app/auth/useSession';

import { buildTourSteps, type TourStep } from './steps';

/**
 * The tour steps for the active role. Steps gated by a permission the caller
 * lacks are dropped so the tour never points at a hidden feature. The array is
 * stable across renders (keyed on the session's permissions).
 */
export function useTourSteps(): readonly TourStep[] {
  const { permissions } = useSession();
  return useMemo(() => {
    const roleKey = getActiveDemoRole();
    return buildTourSteps(roleKey, getDemoRoleLabel(roleKey)).filter(
      (step) => !step.permission || permissions.includes(step.permission),
    );
  }, [permissions]);
}

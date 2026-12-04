import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { getActiveDemoRole, getDemoRoleLabel } from '@/app/auth/demoRole';
import { useSession } from '@/app/auth/useSession';
import { projectKeys } from '@/features/projects/api/projectKeys';
import type { ProjectList, ProjectListParams } from '@/features/projects/types';
import { projectsService } from '@/services/projectsService';
import type { ApiError } from '@/services/httpClient';
import { useTutorialStore } from '@/stores/tutorialStore';

import { buildTourSteps, NO_TOUR_PROJECTS, type TourProjects, type TourStep } from './steps';

const PROJECT_PARAMS: ProjectListParams = { pageSize: 100 };

/**
 * The tour steps for the active role. Steps gated by a permission the caller
 * lacks are dropped so the tour never points at a hidden feature. The array is
 * stable across renders (keyed on the session's permissions and the demo
 * projects). Which projects the deep routes use never changes the step count,
 * so the counter stays put while the project list loads.
 */
export function useTourSteps(): readonly TourStep[] {
  const { permissions } = useSession();
  const isActive = useTutorialStore((s) => s.isActive);
  const canSeeProjects = permissions.includes('projects.view');

  // Only fetched once the tour runs; shares the Projects list's cache entry.
  const { data } = useQuery<ProjectList, ApiError>({
    queryKey: projectKeys.list(PROJECT_PARAMS),
    queryFn: ({ signal }) => projectsService.list(PROJECT_PARAMS, signal),
    staleTime: 30_000,
    enabled: isActive && canSeeProjects,
  });

  const projects = useMemo<TourProjects>(() => {
    const items = data?.items ?? [];
    if (items.length === 0) return NO_TOUR_PROJECTS;
    return {
      staffingId: items.find((p) => p.status === 'staffing')?.id ?? null,
      activeId: items.find((p) => p.status === 'active')?.id ?? null,
    };
  }, [data]);

  return useMemo(() => {
    const roleKey = getActiveDemoRole();
    return buildTourSteps(roleKey, getDemoRoleLabel(roleKey), projects).filter(
      (step) => !step.permission || permissions.includes(step.permission),
    );
  }, [permissions, projects]);
}

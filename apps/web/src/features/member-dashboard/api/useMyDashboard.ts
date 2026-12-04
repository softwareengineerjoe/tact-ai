import { useQuery } from '@tanstack/react-query';

import { memberDashboardService } from '@/services/memberDashboardService';
import type { ApiError } from '@/services/httpClient';
import type { MemberDashboard } from '@/features/member-dashboard/types';
import { memberDashboardKeys } from './memberDashboardKeys';

/** The caller's own dashboard (`GET /me/dashboard`); no people.view needed. */
export function useMyDashboard(enabled: boolean) {
  return useQuery<MemberDashboard, ApiError>({
    queryKey: memberDashboardKeys.mine,
    queryFn: ({ signal }) => memberDashboardService.mine(signal),
    staleTime: 30_000,
    enabled,
  });
}

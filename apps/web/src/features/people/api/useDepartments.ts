import { useQuery } from '@tanstack/react-query';

import { peopleService } from '@/services/peopleService';
import type { ApiError } from '@/services/httpClient';
import { peopleKeys } from './peopleKeys';

/** Distinct departments across the whole organisation (not the current page). */
export function useDepartments() {
  return useQuery<string[], ApiError>({
    queryKey: peopleKeys.departments(),
    queryFn: ({ signal }) => peopleService.departments(signal),
    staleTime: 5 * 60_000,
  });
}

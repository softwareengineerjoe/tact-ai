import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { peopleService } from '@/services/peopleService';
import type { ApiError } from '@/services/httpClient';
import type { EmployeeList, EmployeeListParams } from '@/features/people/types';
import { peopleKeys } from './peopleKeys';

export function usePeople(params: EmployeeListParams, options: { enabled?: boolean } = {}) {
  return useQuery<EmployeeList, ApiError>({
    queryKey: peopleKeys.list(params),
    queryFn: ({ signal }) => peopleService.list(params, signal),
    staleTime: 30_000,
    enabled: options.enabled ?? true,
    // Keep the previous list on screen while a new search loads (no flashing skeleton).
    placeholderData: keepPreviousData,
  });
}

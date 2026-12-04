import { useQuery } from '@tanstack/react-query';

import { peopleService } from '@/services/peopleService';
import type { ApiError } from '@/services/httpClient';
import type { Employee } from '@/features/people/types';
import { peopleKeys } from './peopleKeys';

/** One employee (carries the optimistic-lock `version` needed to edit). */
export function usePerson(employeeId: string, enabled = true) {
  return useQuery<Employee, ApiError>({
    queryKey: peopleKeys.detail(employeeId),
    queryFn: ({ signal }) => peopleService.get(employeeId, signal),
    staleTime: 30_000,
    enabled: enabled && employeeId !== '',
  });
}

import { useQuery } from '@tanstack/react-query';

import { peopleService } from '@/services/peopleService';
import type { ApiError } from '@/services/httpClient';
import type { AvailabilityPeriod, EmployeeSkill } from '@/features/people/types';
import { peopleKeys } from './peopleKeys';

export function usePersonSkills(employeeId: string) {
  return useQuery<EmployeeSkill[], ApiError>({
    queryKey: peopleKeys.skills(employeeId),
    queryFn: ({ signal }) => peopleService.listSkills(employeeId, signal),
    staleTime: 30_000,
  });
}

export function usePersonAvailability(employeeId: string, enabled = true) {
  return useQuery<AvailabilityPeriod[], ApiError>({
    queryKey: peopleKeys.availability(employeeId),
    queryFn: ({ signal }) => peopleService.listAvailability(employeeId, signal),
    staleTime: 30_000,
    enabled,
  });
}

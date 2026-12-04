import { useMutation, useQueryClient } from '@tanstack/react-query';

import { peopleService } from '@/services/peopleService';
import type { ApiError } from '@/services/httpClient';
import { memberDashboardKeys } from '@/features/member-dashboard/api/memberDashboardKeys';
import type {
  AvailabilityPeriod,
  AvailabilityWrite,
  CreatePersonInput,
  Employee,
  EmployeeSkill,
  SkillWrite,
  UpdatePersonInput,
} from '@/features/people/types';
import { peopleKeys } from './peopleKeys';

export function useCreatePerson() {
  const queryClient = useQueryClient();
  return useMutation<Employee, ApiError, CreatePersonInput>({
    mutationFn: (input) => peopleService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKeys.lists() });
    },
  });
}

export function useUpdatePerson(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation<Employee, ApiError, UpdatePersonInput>({
    mutationFn: (input) => peopleService.update(employeeId, input),
    onSuccess: (employee) => {
      queryClient.setQueryData(peopleKeys.detail(employeeId), employee);
      void queryClient.invalidateQueries({ queryKey: peopleKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: memberDashboardKeys.detail(employeeId),
      });
    },
  });
}

export function useSetPersonSkills(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation<EmployeeSkill[], ApiError, SkillWrite[]>({
    mutationFn: (skills) => peopleService.setSkills(employeeId, skills),
    onSuccess: (skills) => {
      queryClient.setQueryData(peopleKeys.skills(employeeId), skills);
    },
  });
}

export function useSetPersonAvailability(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation<AvailabilityPeriod[], ApiError, AvailabilityWrite[]>({
    mutationFn: (periods) => peopleService.setAvailability(employeeId, periods),
    onSuccess: (periods) => {
      queryClient.setQueryData(peopleKeys.availability(employeeId), periods);
      void queryClient.invalidateQueries({
        queryKey: memberDashboardKeys.detail(employeeId),
      });
    },
  });
}

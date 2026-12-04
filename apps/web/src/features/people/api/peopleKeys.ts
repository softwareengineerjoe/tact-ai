import type { EmployeeListParams } from '@/features/people/types';

export const peopleKeys = {
  all: ['people'] as const,
  lists: () => [...peopleKeys.all, 'list'] as const,
  list: (params: EmployeeListParams) => [...peopleKeys.lists(), params] as const,
  details: () => [...peopleKeys.all, 'detail'] as const,
  detail: (id: string) => [...peopleKeys.details(), id] as const,
  departments: () => [...peopleKeys.all, 'departments'] as const,
  skills: (id: string) => [...peopleKeys.all, 'skills', id] as const,
  availability: (id: string) => [...peopleKeys.all, 'availability', id] as const,
};

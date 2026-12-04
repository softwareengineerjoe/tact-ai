import { z } from 'zod';

import { request, requestBlob } from '@/services/httpClient';
import {
  AvailabilityPeriodListSchema,
  EmployeeListSchema,
  EmployeeSchema,
  EmployeeSkillListSchema,
} from '@/features/people/schemas';
import type {
  AvailabilityWrite,
  CreatePersonInput,
  EmployeeListParams,
  SkillWrite,
  UpdatePersonInput,
} from '@/features/people/types';

function toQuery(params: EmployeeListParams): string {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.pageSize) query.set('page_size', String(params.pageSize));
  if (params.search) query.set('search', params.search);
  if (params.department) query.set('department', params.department);
  if (params.employmentStatus) query.set('employment_status', params.employmentStatus);
  if (params.sort) query.set('sort', params.sort);
  return query.toString();
}

export const peopleService = {
  list: (params: EmployeeListParams, signal?: AbortSignal) =>
    request(`/people?${toQuery(params)}`, EmployeeListSchema, { signal }),

  departments: (signal?: AbortSignal) =>
    request('/people/departments', z.array(z.string()), { signal }),

  /** All rows matching the filters as CSV (ignores paging). */
  exportCsv: (params: EmployeeListParams) =>
    requestBlob(`/people/export.csv?${toQuery({ ...params, page: undefined, pageSize: undefined })}`),

  get: (employeeId: string, signal?: AbortSignal) =>
    request(`/people/${employeeId}`, EmployeeSchema, { signal }),

  create: (input: CreatePersonInput) =>
    request('/people', EmployeeSchema, {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  update: (employeeId: string, input: UpdatePersonInput) =>
    request(`/people/${employeeId}`, EmployeeSchema, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  listSkills: (employeeId: string, signal?: AbortSignal) =>
    request(`/people/${employeeId}/skills`, EmployeeSkillListSchema, { signal }),

  setSkills: (employeeId: string, skills: SkillWrite[]) =>
    request(`/people/${employeeId}/skills`, EmployeeSkillListSchema, {
      method: 'PUT',
      body: JSON.stringify({ skills }),
    }),

  listAvailability: (employeeId: string, signal?: AbortSignal) =>
    request(`/people/${employeeId}/availability`, AvailabilityPeriodListSchema, {
      signal,
    }),

  setAvailability: (employeeId: string, periods: AvailabilityWrite[]) =>
    request(`/people/${employeeId}/availability`, AvailabilityPeriodListSchema, {
      method: 'PUT',
      body: JSON.stringify({ periods }),
    }),
};

import { request } from '@/services/httpClient';
import { MemberDashboardSchema } from '@/features/member-dashboard/schemas';

export const memberDashboardService = {
  mine: (signal?: AbortSignal) =>
    request('/me/dashboard', MemberDashboardSchema, { signal }),
  get: (employeeId: string, signal?: AbortSignal) =>
    request(`/people/${employeeId}/dashboard`, MemberDashboardSchema, { signal }),
};

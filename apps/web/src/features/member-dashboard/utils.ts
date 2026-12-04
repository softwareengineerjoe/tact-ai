import type { MemberDashboard } from './types';

export const ALLOCATION_LABEL: Record<MemberDashboard['allocation']['status'], string> = {
  available: 'Available',
  partially_available: 'Partially available',
  fully_allocated: 'Fully allocated',
  overallocated: 'Overallocated',
  unavailable: 'Unavailable',
  unknown: 'Unknown',
};

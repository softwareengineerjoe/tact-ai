import type {
  AvailabilityStatus,
  EmploymentStatus,
  ProficiencyLevel,
} from './types';

export const STATUS_LABEL: Record<EmploymentStatus, string> = {
  active: 'Active',
  on_leave: 'On leave',
  inactive: 'Inactive',
  unavailable: 'Unavailable',
  archived: 'Archived',
};

export const PROFICIENCY_LABEL: Record<ProficiencyLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  expert: 'Expert',
};

export const AVAILABILITY_LABEL: Record<AvailabilityStatus, string> = {
  available: 'Available',
  partially_available: 'Partially available',
  fully_allocated: 'Fully allocated',
  overallocated: 'Overallocated',
  unavailable: 'Unavailable',
  unknown: 'Unknown',
};

/** "2026-10-01T00:00:00Z" -> "2026-10-01" (the calendar day as stored). */
export function toDateOnly(iso: string): string {
  return iso.slice(0, 10);
}

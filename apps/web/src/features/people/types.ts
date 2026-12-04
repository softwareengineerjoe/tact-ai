import type { z } from 'zod';

import type {
  AvailabilityPeriodSchema,
  AvailabilityStatusSchema,
  EmployeeListSchema,
  EmployeeSkillSchema,
  PersonFormSchema,
  ProficiencyLevelSchema,
  EmployeeSchema,
  EmploymentStatusSchema,
} from './schemas';

export type Employee = z.infer<typeof EmployeeSchema>;
export type EmployeeList = z.infer<typeof EmployeeListSchema>;
export type EmploymentStatus = z.infer<typeof EmploymentStatusSchema>;
export type EmployeeSkill = z.infer<typeof EmployeeSkillSchema>;
export type ProficiencyLevel = z.infer<typeof ProficiencyLevelSchema>;
export type AvailabilityPeriod = z.infer<typeof AvailabilityPeriodSchema>;
export type AvailabilityStatus = z.infer<typeof AvailabilityStatusSchema>;
export type PersonFormValues = z.infer<typeof PersonFormSchema>;

export interface CreatePersonInput {
  employee_code: string;
  display_name: string;
  email: string;
  job_title: string | null;
  department: string | null;
  primary_role: string | null;
  time_zone: string | null;
  employment_status: EmploymentStatus;
}

export interface UpdatePersonInput {
  display_name?: string;
  job_title?: string | null;
  department?: string | null;
  primary_role?: string | null;
  time_zone?: string | null;
  employment_status?: EmploymentStatus;
  version: number;
}

export interface SkillWrite {
  skill_name: string;
  category: string | null;
  proficiency_level: ProficiencyLevel;
  years_of_experience: number | null;
}

export interface AvailabilityWrite {
  period_start: string;
  period_end: string;
  status: AvailabilityStatus;
  base_capacity_percent: number;
  note: string | null;
  data_source: string | null;
}

export interface EmployeeListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  department?: string;
  employmentStatus?: EmploymentStatus;
  sort?: 'name' | '-name' | 'department' | '-department';
}

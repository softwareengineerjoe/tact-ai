import { z } from 'zod';

export const EmploymentStatusSchema = z.enum([
  'active',
  'inactive',
  'on_leave',
  'unavailable',
  'archived',
]);

export const EmployeeSchema = z.object({
  id: z.string().uuid(),
  organization_id: z.string().uuid(),
  employee_code: z.string(),
  display_name: z.string(),
  email: z.string(),
  job_title: z.string().nullable(),
  department: z.string().nullable(),
  primary_role: z.string().nullable(),
  time_zone: z.string().nullable(),
  employment_status: EmploymentStatusSchema,
  version: z.number().int().nonnegative(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const EmployeeListSchema = z.object({
  items: z.array(EmployeeSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  page_size: z.number().int().positive(),
});

export const ProficiencyLevelSchema = z.enum([
  'beginner',
  'intermediate',
  'advanced',
  'expert',
]);

export const EmployeeSkillSchema = z.object({
  id: z.string().uuid(),
  skill_id: z.string().uuid(),
  skill_name: z.string(),
  category: z.string().nullable(),
  proficiency_level: ProficiencyLevelSchema,
  years_of_experience: z.number().int().nullable(),
});

export const EmployeeSkillListSchema = z.array(EmployeeSkillSchema);

export const AvailabilityStatusSchema = z.enum([
  'available',
  'partially_available',
  'fully_allocated',
  'overallocated',
  'unavailable',
  'unknown',
]);

export const AvailabilityPeriodSchema = z.object({
  id: z.string().uuid(),
  period_start: z.string(),
  period_end: z.string(),
  status: AvailabilityStatusSchema,
  base_capacity_percent: z.number().int(),
  note: z.string().nullable(),
  data_source: z.string().nullable(),
});

export const AvailabilityPeriodListSchema = z.array(AvailabilityPeriodSchema);

/** Person form (add and edit). Validated on submit; trimmed and normalised. */
export const PersonFormSchema = z.object({
  display_name: z.string().trim().min(1, "Enter the person's full name.").max(200),
  email: z
    .string()
    .trim()
    .min(1, 'Enter a work email.')
    .email('Enter a valid email address, like name@company.com.'),
  employee_code: z
    .string()
    .trim()
    .min(1, 'Enter an employee ID, for example EMP-1042.')
    .max(40, 'Use 40 characters or fewer.'),
  job_title: z.string().trim(),
  department: z.string().trim(),
  primary_role: z.string().trim(),
  time_zone: z.string().trim(),
  employment_status: EmploymentStatusSchema,
});

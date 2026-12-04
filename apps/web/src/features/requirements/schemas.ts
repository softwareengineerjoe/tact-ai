import { z } from 'zod';

export const RequirementFormSchema = z.object({
  roleName: z.string().trim().min(1, 'Role name is required').max(160),
  headcount: z.coerce
    .number({ invalid_type_error: 'Enter a number from 1 to 99' })
    .int('Enter a whole number')
    .min(1, 'At least 1 person')
    .max(99, 'No more than 99 people'),
  allocationPercent: z.coerce
    .number({ invalid_type_error: 'Enter a number from 0 to 100' })
    .int('Enter a whole number')
    .min(0, 'Enter a number from 0 to 100')
    .max(100, 'Enter a number from 0 to 100'),
  description: z.string().max(2000).optional(),
  requiredSkills: z.array(z.string().min(1)),
  preferredSkills: z.array(z.string().min(1)),
});

export type RequirementFormValues = z.infer<typeof RequirementFormSchema>;

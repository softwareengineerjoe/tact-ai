import { z } from 'zod';

import { PERMISSIONS } from '@/types/permissions';
import { request } from './httpClient';

const PermissionSchema = z.enum(PERMISSIONS);

export const SessionSchema = z.object({
  user_id: z.string().uuid(),
  organization_id: z.string().uuid(),
  roles: z.array(z.string()),
  permissions: z.array(PermissionSchema),
  /** The seeded employee the demo role acts as; null for other roles. */
  employee: z
    .object({
      id: z.string().uuid(),
      display_name: z.string(),
      job_title: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});

export type SessionResponse = z.infer<typeof SessionSchema>;

export const sessionService = {
  me: (signal?: AbortSignal) => request('/me', SessionSchema, { signal }),
};

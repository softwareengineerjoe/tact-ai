import { z } from 'zod';

import { DEMO_ROLE_HEADER, getActiveDemoRole } from '@/app/auth/demoRole';

// Build-time API origin. Empty in local dev so the Vite proxy handles `/api`.
// In production it points at the deployed backend, e.g. https://<app>.azurecontainerapps.io
const API_ORIGIN = import.meta.env.VITE_API_BASE ?? '';
export const API_BASE = `${API_ORIGIN}/api/v1`;

export interface ApiError extends Error {
  status: number;
  code: string;
  correlationId?: string;
}

function createApiError(
  status: number,
  code: string,
  message: string,
  correlationId?: string,
): ApiError {
  const error = new Error(message) as ApiError;
  error.name = 'ApiError';
  error.status = status;
  error.code = code;
  error.correlationId = correlationId;
  return error;
}

const ErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    correlationId: z.string().nullish(),
  }),
});

async function toApiError(response: Response): Promise<ApiError> {
  const correlationId = response.headers.get('X-Correlation-Id') ?? undefined;
  try {
    const parsed = ErrorEnvelopeSchema.parse(await response.json());
    return createApiError(
      response.status,
      parsed.error.code,
      parsed.error.message,
      parsed.error.correlationId ?? correlationId,
    );
  } catch {
    return createApiError(
      response.status,
      'unexpected_error',
      response.statusText || 'Request failed',
      correlationId,
    );
  }
}

/** Demo-only header selecting the acting role (MASTER FR-001). */
export function demoRoleHeaders(): Record<string, string> {
  const role = getActiveDemoRole();
  return role ? { [DEMO_ROLE_HEADER]: role } : {};
}

export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Correlation-Id': crypto.randomUUID(),
      ...demoRoleHeaders(),
      ...init?.headers,
    },
  });
  if (!response.ok) throw await toApiError(response);
  return schema.parse(await response.json());
}

/** For endpoints that return no body (HTTP 204). */
export async function requestVoid(
  path: string,
  init?: RequestInit,
): Promise<void> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Correlation-Id': crypto.randomUUID(),
      ...demoRoleHeaders(),
      ...init?.headers,
    },
  });
  if (!response.ok) throw await toApiError(response);
}

/** GET a binary/text download. Returns the Blob and the server-suggested filename. */
export async function requestBlob(
  path: string,
  init?: RequestInit,
): Promise<{ blob: Blob; filename: string | null }> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'X-Correlation-Id': crypto.randomUUID(),
      ...demoRoleHeaders(),
      ...init?.headers,
    },
  });
  if (!response.ok) throw await toApiError(response);
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  return { blob: await response.blob(), filename: match?.[1] ?? null };
}

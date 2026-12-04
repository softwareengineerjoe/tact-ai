import type { Permission } from '@/types/permissions';

/** Route prefix → permission needed to open it (mirrors the nav / route guards). */
const ROUTE_PERMISSIONS: readonly (readonly [string, Permission])[] = [
  ['/tickets', 'tickets.view'],
  ['/projects', 'projects.view'],
  ['/people', 'people.view'],
  ['/dashboard', 'reports.view'],
];

/**
 * True when the in-app `link` points at a route the caller may open. Unknown
 * routes are not linked, so a notification never leads to a forbidden page.
 */
export function canOpenNotificationLink(
  link: string | null,
  has: (permission: Permission) => boolean,
): boolean {
  if (!link || !link.startsWith('/')) return false;
  const path = link.split(/[?#]/)[0] ?? '';
  const match = ROUTE_PERMISSIONS.find(
    ([prefix]) => path === prefix || path.startsWith(`${prefix}/`),
  );
  return match !== undefined && has(match[1]);
}

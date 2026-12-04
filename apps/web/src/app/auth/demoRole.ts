// Demo role selector support (MASTER FR-001). Local/demo builds send the chosen
// role to the backend, which resolves the matching permission set. This is a
// demonstration aid only and is replaced by real Entra ID auth in Phase 2.

export const DEMO_ROLE_HEADER = 'X-Demo-Role';
const STORAGE_KEY = 'tact-ai.demo-role';

export interface DemoRoleOption {
  key: string;
  label: string;
  /** One-line description of the role's job (role menu, welcome card). */
  tagline: string;
  /** Short access level shown on the welcome card. */
  access: string;
  /** Three plain-language facts about what the role can do. */
  facts: readonly [string, string, string];
}

// Keys mirror the backend catalog in security/demo_roles.py. Ordered most to
// least access.
export const DEMO_ROLES: readonly DemoRoleOption[] = [
  {
    key: 'organization_admin',
    label: 'Organization Administrator',
    tagline: 'Run the whole workspace',
    access: 'Full access',
    facts: [
      'Every project, person, and ticket',
      'Create, edit, and close projects',
      'Import people and staff teams',
    ],
  },
  {
    key: 'resource_manager',
    label: 'Resource Manager',
    tagline: 'Own people and staffing',
    access: 'Staffing',
    facts: [
      'Find available people',
      'Assign people to project roles',
      'Keep the directory up to date',
    ],
  },
  {
    key: 'project_manager',
    label: 'Project Manager',
    tagline: 'Deliver projects end to end',
    access: 'Delivery',
    facts: [
      'Build and approve project teams',
      'Run tickets and give feedback',
      'Generate status reports',
    ],
  },
  {
    key: 'executive_viewer',
    label: 'Executive Viewer',
    tagline: 'See the big picture',
    access: 'Read-only',
    facts: [
      'Portfolio dashboard and reports',
      'Project status and capacity',
      'Nothing to edit or break',
    ],
  },
  {
    key: 'team_member',
    label: 'Team Member',
    tagline: 'Focus on your work',
    access: 'My work',
    facts: [
      'Your assigned projects and tickets',
      'Feedback shared with you',
      'Ask Tia about your work',
    ],
  },
];

export const DEFAULT_DEMO_ROLE_KEY = 'organization_admin';

/** The active demo role key, or null when nothing has been selected. */
export function getActiveDemoRole(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Friendly label for a demo role key; unknown keys read as Team Member. */
export function getDemoRoleLabel(key: string | null): string {
  return DEMO_ROLES.find((role) => role.key === key)?.label ?? 'Team Member';
}

/** Persist the active demo role. Callers refresh queries after changing it. */
export function setActiveDemoRole(key: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, key);
  } catch {
    // Ignore storage failures — the selector simply won't persist.
  }
}

/** Clear the active demo role (used by logout to return to the landing page). */
export function clearActiveDemoRole(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures — worst case the role persists until reload.
  }
}

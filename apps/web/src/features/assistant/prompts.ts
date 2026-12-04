import type { Permission } from '@/types/permissions';

export interface AssistantPrompt {
  id: string;
  label: string;
  /** Text sent to the assistant. */
  prompt: string;
  /** One-line example shown under the label. */
  example: string;
  /** Needed to see this prompt. */
  permission: Permission;
  /** Hidden when the viewer holds any of these (keeps "my work" prompts to team members). */
  hideWith?: readonly Permission[];
}

// Grounded in what the read-only assistant can answer (MASTER FR-020). Order
// matters: the first four visible prompts are shown.
export const ASSISTANT_PROMPTS: readonly AssistantPrompt[] = [
  {
    id: 'my-tickets',
    label: 'My open tickets',
    prompt: 'Which tickets are open and assigned to me?',
    example: 'Open tickets assigned to me',
    permission: 'tickets.view',
    hideWith: ['people.view', 'reports.view'],
  },
  {
    id: 'due-this-week',
    label: "What's due this week?",
    prompt: "What's due this week?",
    example: 'Tickets with a due date in the next 7 days',
    permission: 'tickets.view',
    hideWith: ['people.view', 'reports.view'],
  },
  {
    id: 'active-projects',
    label: 'Active projects',
    prompt: 'Which projects are currently active?',
    example: 'Which projects are currently active?',
    permission: 'projects.view',
  },
  {
    id: 'blocked-tickets',
    label: 'Blocked tickets',
    prompt: 'Which tickets are currently blocked?',
    example: 'Which tickets are currently blocked?',
    permission: 'tickets.view',
  },
  {
    id: 'available-people',
    label: 'Who is available?',
    prompt: 'Who is available for a new project?',
    example: 'Who is available for a new project?',
    permission: 'people.view',
  },
  {
    id: 'staffing-gaps',
    label: 'Staffing gaps',
    prompt: 'Which project roles are still unfilled?',
    example: 'Which project roles are still unfilled?',
    permission: 'team.recommend',
  },
  {
    id: 'overallocated',
    label: 'Overallocated people',
    prompt: 'Show everyone above 90% allocation.',
    example: 'Show everyone above 90% allocation.',
    permission: 'people.view',
  },
  {
    id: 'weekly-summary',
    label: 'Weekly summary',
    prompt: 'Create a weekly status summary.',
    example: 'Create a weekly status summary.',
    permission: 'reports.view',
  },
];

const MAX_PROMPTS = 4;

/** Prompts the viewer's permissions allow, at most four. */
export function getSuggestedPrompts(
  has: (permission: Permission) => boolean,
): AssistantPrompt[] {
  return ASSISTANT_PROMPTS.filter(
    (p) => has(p.permission) && !(p.hideWith ?? []).some(has),
  ).slice(0, MAX_PROMPTS);
}

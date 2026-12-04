import { describe, expect, it } from 'vitest';

import type { Permission } from '@/types/permissions';
import { getSuggestedPrompts } from './prompts';

const has = (granted: Permission[]) => (p: Permission) => granted.includes(p);
const labels = (granted: Permission[]) =>
  getSuggestedPrompts(has(granted)).map((p) => p.label);

describe('getSuggestedPrompts', () => {
  it('gives team members personal work prompts and nothing they cannot see', () => {
    const result = labels(['projects.view', 'tickets.view', 'assistant.use']);
    expect(result).toEqual([
      'My open tickets',
      "What's due this week?",
      'Active projects',
      'Blocked tickets',
    ]);
  });

  it('gives executive viewers only project and report prompts', () => {
    expect(labels(['projects.view', 'reports.view', 'people.workload.view'])).toEqual([
      'Active projects',
      'Weekly summary',
    ]);
  });

  it('gives resource managers people and staffing prompts, not ticket ones', () => {
    const result = labels([
      'projects.view',
      'people.view',
      'team.recommend',
      'reports.view',
    ]);
    expect(result).toContain('Who is available?');
    expect(result).toContain('Staffing gaps');
    expect(result).not.toContain('Blocked tickets');
    expect(result).not.toContain('My open tickets');
  });

  it('shows at most four prompts and no personal ones to managers', () => {
    const all: Permission[] = [
      'projects.view',
      'tickets.view',
      'people.view',
      'team.recommend',
      'reports.view',
    ];
    const result = labels(all);
    expect(result).toHaveLength(4);
    expect(result).not.toContain('My open tickets');
  });
});

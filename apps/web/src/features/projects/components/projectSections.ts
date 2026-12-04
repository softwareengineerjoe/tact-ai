import type { Permission } from '@/types/permissions';

export type ProjectSection =
  | 'overview'
  | 'team'
  | 'feedback'
  | 'report'
  | 'settings';

export interface ProjectSectionDef {
  key: ProjectSection;
  label: string;
  /** Route suffix after `/projects/:id`. */
  path: string;
  /** Permission required to see the tab. */
  permission?: Permission;
}

/** The project hub's sections, in order. Tickets is a header link, not a tab. */
export const PROJECT_SECTIONS: readonly ProjectSectionDef[] = [
  { key: 'overview', label: 'Overview', path: '' },
  { key: 'team', label: 'Team', path: '/team-builder', permission: 'team.recommend' },
  {
    key: 'feedback',
    label: 'Feedback',
    path: '/feedback',
    permission: 'feedback.view_shared',
  },
  { key: 'report', label: 'Report', path: '/reports', permission: 'reports.view' },
  { key: 'settings', label: 'Settings', path: '/setup', permission: 'projects.edit' },
];

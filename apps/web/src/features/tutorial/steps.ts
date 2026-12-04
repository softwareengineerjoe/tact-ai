import type { Permission } from '@/types/permissions';

export type StepPlacement = 'auto' | 'center' | 'right' | 'bottom';

export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** Route to navigate to before showing the step (top-level, always exists). */
  route?: string;
  /** `data-tour` value of the element to spotlight. Omit for a centered card. */
  target?: string;
  placement?: StepPlacement;
  /** Only show this step when the caller holds this permission. */
  permission?: Permission;
}

/** "a Project Manager", "an Executive Viewer". */
export function withArticle(label: string): string {
  return /^[aeiou]/i.test(label) ? `an ${label}` : `a ${label}`;
}

/**
 * What each role's tour says, in at most five steps: who you are, your home
 * page, your one key task, Ask Tia, and switching role. Add the Team Member
 * "My work" step here when that page exists.
 */
interface RoleTour {
  /** Two sentences: what you can do, what is hidden. */
  intro: string;
  home: Pick<TourStep, 'title' | 'body' | 'route' | 'target'>;
  /** The key task; omitted when it is the same page as home. */
  task?: Pick<TourStep, 'title' | 'body' | 'route' | 'target'>;
}

const DASHBOARD_HOME = {
  route: '/dashboard',
  target: 'nav:/dashboard',
} as const;

const PROJECTS_TASK = {
  route: '/projects',
  target: 'nav:/projects',
} as const;

const ROLE_TOURS: Record<string, RoleTour> = {
  organization_admin: {
    intro:
      'you can see and do everything: every project, person, ticket, and report. Other roles see less, and you can switch to compare.',
    home: {
      ...DASHBOARD_HOME,
      title: 'Your home: the dashboard',
      body: 'Start here to see what needs attention across all projects. Each tile opens the matching list.',
    },
    task: {
      ...PROJECTS_TASK,
      title: 'Staff a project',
      body: 'Open a project and use its Team tab to compare candidates by Project Fit Score, then assign people to its roles. You always make the final call.',
    },
  },
  resource_manager: {
    intro:
      'you own people and staffing: find who is available and assign them to project roles. You can read projects and reports, but you cannot edit projects or manage tickets.',
    home: {
      ...DASHBOARD_HOME,
      title: 'Your home: the dashboard',
      body: 'See capacity, who is overallocated, and which projects still need people.',
    },
    task: {
      route: '/people',
      target: 'nav:/people',
      title: 'Find the right people',
      body: 'Browse the directory, open a person to see their workload, then staff a project from its Team tab.',
    },
  },
  project_manager: {
    intro:
      'you run projects end to end: plan the roles, build and approve the team, track tickets, and give feedback. You cannot edit the employee directory.',
    home: {
      ...DASHBOARD_HOME,
      title: 'Your home: the dashboard',
      body: 'See which of your projects need attention, then open one to act on it.',
    },
    task: {
      ...PROJECTS_TASK,
      title: 'Build a project team',
      body: 'Open a project and use its Team tab to compare candidates by Project Fit Score, then reserve and assign people. From the project you can also open its tickets, feedback, and report.',
    },
  },
  executive_viewer: {
    intro:
      'you get a read-only view of the portfolio: project status, capacity, and reports. You cannot create or change anything, which keeps this tour short.',
    home: {
      ...DASHBOARD_HOME,
      title: 'Your home: the dashboard',
      body: 'A portfolio snapshot: which projects are healthy, which are at risk, and how much capacity is free.',
    },
    task: {
      ...PROJECTS_TASK,
      title: 'Read a status report',
      body: 'Open a project and choose its Report tab for progress, health, risks, and highlights this week.',
    },
  },
  team_member: {
    intro:
      'you focus on your own work: your assigned projects, your tickets, and feedback shared with you. Staffing, the people directory, and private feedback are hidden from this role.',
    home: {
      route: '/my-work',
      target: 'nav:/my-work',
      title: 'Your home: My work',
      body: 'Your open tickets, deadlines, assigned projects, and feedback shared with you, all in one place.',
    },
    task: {
      route: '/tickets',
      target: 'nav:/tickets',
      title: 'Your tickets',
      body: 'Tickets are filtered to the ones assigned to you. Untick "Assigned to me" to see everything on your projects.',
    },
  },
};

const FALLBACK_TOUR: RoleTour = {
  intro:
    'here is a short look at what your role can do. Pages your role cannot open are hidden.',
  home: {
    route: '/',
    target: 'nav-rail',
    title: 'Your home',
    body: 'Everything your role can open is listed in the sidebar.',
  },
};

/** The role-specific tour (at most five steps). */
export function buildTourSteps(
  roleKey: string | null,
  roleLabel: string,
): TourStep[] {
  const tour = (roleKey && ROLE_TOURS[roleKey]) || FALLBACK_TOUR;
  const steps: TourStep[] = [
    {
      id: 'intro',
      title: `Welcome, ${roleLabel}`,
      body: `As ${withArticle(roleLabel)}, ${tour.intro}`,
      placement: 'center',
    },
    { id: 'home', placement: 'right', ...tour.home },
  ];
  if (tour.task) {
    steps.push({ id: 'task', placement: 'right', ...tour.task });
  }
  steps.push(
    {
      id: 'assistant',
      title: 'Ask Tia from anywhere',
      body: 'Tia answers using only what your role can see. For anything that changes data, Tia prepares a proposal that a person approves first.',
      target: 'assistant-button',
      placement: 'bottom',
      permission: 'assistant.use',
    },
    {
      id: 'switch-role',
      title: 'Switch role to compare',
      body: 'Use this menu to see the same demo as another role. Pages and actions change to match what that role is allowed to do.',
      target: 'role-selector',
      placement: 'bottom',
    },
  );
  return steps;
}

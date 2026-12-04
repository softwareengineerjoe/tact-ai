import type { Permission } from '@/types/permissions';

export type StepPlacement = 'auto' | 'center' | 'right' | 'bottom';

export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** Route to navigate to before showing the step. */
  route?: string;
  /** `data-tour` value of the element to spotlight. Omit for a centered card. */
  target?: string;
  placement?: StepPlacement;
  /** Only show this step when the caller holds this permission. */
  permission?: Permission;
}

/**
 * Demo projects the tour can deep-link into. Either may be null (no project of
 * that kind exists, or the list has not loaded); steps then fall back to the
 * Projects list.
 */
export interface TourProjects {
  /** A project that is still being staffed (shows the Team tab at work). */
  staffingId: string | null;
  /** A running project (shows the feedback, report, and tickets in use). */
  activeId: string | null;
}

export const NO_TOUR_PROJECTS: TourProjects = { staffingId: null, activeId: null };

/** "a Project Manager", "an Executive Viewer". */
export function withArticle(label: string): string {
  return /^[aeiou]/i.test(label) ? `an ${label}` : `a ${label}`;
}

/** A step as written for a role, before the demo project is known. */
interface StepSpec
  extends Pick<TourStep, 'id' | 'title' | 'body' | 'target' | 'placement'> {
  route?: string;
  /** Deep route into a demo project; resolved when a project is available. */
  project?: {
    kind: 'staffing' | 'active';
    route: (projectId: string) => string;
    /** Used when no project resolves: the Projects list, with softer copy. */
    fallback: Pick<TourStep, 'body' | 'target'>;
  };
}

const FALLBACK_PROJECTS_ROUTE = '/projects';
const FALLBACK_PROJECTS_TARGET = 'nav:/projects';

const dashboardStep = (body: string): StepSpec => ({
  id: 'dashboard',
  title: 'Dashboard: what needs attention',
  body,
  route: '/dashboard',
  target: 'dashboard-attention',
  placement: 'auto',
});

const TEAM_BODY =
  'Pick a role to see candidates ranked by Project Fit Score: their skills match plus availability for the project dates. Reserve holds someone for a week, Assign confirms them, and you make the final call.';

const teamStep: StepSpec = {
  id: 'team',
  title: 'Team tab: staff a project',
  body: TEAM_BODY,
  placement: 'auto',
  project: {
    kind: 'staffing',
    route: (id) => `/projects/${id}/team-builder`,
    fallback: {
      body: `Open a project, then its Team tab. ${TEAM_BODY}`,
      target: FALLBACK_PROJECTS_TARGET,
    },
  },
  target: 'team-builder-roles',
};

const BOARD_BODY =
  'Every ticket sits in a column for its status. Drag a card to the next allowed column, or open it to use the next-step button or block it with a reason.';

const ticketsBoardStep: StepSpec = {
  id: 'tickets',
  title: 'Tickets: the work board',
  body: BOARD_BODY,
  route: '/tickets',
  target: 'tickets-board',
  placement: 'auto',
};

const peopleStep = (body: string): StepSpec => ({
  id: 'people',
  title: 'People: your directory',
  body,
  route: '/people',
  target: 'people-toolbar',
  placement: 'auto',
});

const assistantStep = (body: string): StepSpec => ({
  id: 'assistant',
  title: 'Ask Tia from anywhere',
  body,
  target: 'assistant-button',
  placement: 'bottom',
});

const switchRoleStep: StepSpec = {
  id: 'switch-role',
  title: 'Switch role to compare',
  body: 'Use this menu to see the demo as another role. Pages and actions change to match.',
  target: 'role-selector',
  placement: 'bottom',
};

/** What each role's tour says (at most six steps each). */
interface RoleTour {
  intro: string;
  steps: StepSpec[];
}

const ROLE_TOURS: Record<string, RoleTour> = {
  organization_admin: {
    intro:
      'you oversee everything: projects, people, tickets, and reports. Use the Viewing as menu in the top bar any time to see the app as another role.',
    steps: [
      dashboardStep(
        'See what needs attention across every project, ticket, and person. Open any tile to see the list behind it.',
      ),
      peopleStep(
        'Add people here or import them from a CSV. Open anyone to edit their skills and availability, and export the list from the filters bar.',
      ),
      teamStep,
      ticketsBoardStep,
      assistantStep(
        'Ask in plain language, for example "Which project roles are still unfilled?" Tia can also draft changes for you to approve.',
      ),
    ],
  },
  resource_manager: {
    intro:
      'you keep the right people on the right projects. You will mostly manage skills and availability, and staff project roles.',
    steps: [
      dashboardStep(
        'See who is available, who is overallocated, and which projects still have roles to fill. Open the People tile for the full list.',
      ),
      peopleStep(
        'Add people here, then open anyone to edit their skills and availability. Filter by department and export a CSV from the bar below.',
      ),
      teamStep,
      assistantStep(
        'Ask in plain language, for example "Who is available for a new project?"',
      ),
      switchRoleStep,
    ],
  },
  project_manager: {
    intro:
      'you run projects from kickoff to delivery: build teams, move tickets along, and keep feedback and reports current. Use the Viewing as menu in the top bar to see the app as another role.',
    steps: [
      dashboardStep(
        'See which projects, tickets, and people need attention, then open one to act on it.',
      ),
      {
        id: 'project-hub',
        title: 'Project hub: one place per project',
        body: 'Every project has tabs for Overview, Team, Feedback, Report, and Settings. Manager-only feedback stays private, while shared feedback reaches the person.',
        placement: 'auto',
        target: 'project-tabs',
        project: {
          kind: 'active',
          route: (id) => `/projects/${id}/feedback`,
          fallback: {
            body: 'Open a project to find tabs for Overview, Team, Feedback, Report, and Settings. Manager-only feedback stays private, while shared feedback reaches the person.',
            target: FALLBACK_PROJECTS_TARGET,
          },
        },
      },
      teamStep,
      ticketsBoardStep,
      assistantStep(
        'Ask in plain language, for example "Which tickets are currently blocked?" Tia can also draft changes for you to approve.',
      ),
    ],
  },
  executive_viewer: {
    intro:
      'you keep an eye on the whole portfolio. You will mostly check project health, free capacity, and weekly reports.',
    steps: [
      dashboardStep(
        'See which projects are active, which tickets are blocked or overdue, and how much capacity is free.',
      ),
      {
        id: 'report',
        title: 'Report tab: the weekly status',
        body: 'Every project has a weekly report with progress, health, risks, and highlights. Open any project and choose its Report tab.',
        placement: 'auto',
        target: 'project-report',
        project: {
          kind: 'active',
          route: (id) => `/projects/${id}/reports`,
          fallback: {
            body: 'Open a project, then choose its Report tab. You get progress, health, risks, and highlights for the week.',
            target: FALLBACK_PROJECTS_TARGET,
          },
        },
      },
      assistantStep('Ask in plain language, for example "Create a weekly status summary."'),
      switchRoleStep,
    ],
  },
  team_member: {
    intro:
      'you focus on your own work. You will mostly check your tickets, deadlines, and the feedback shared with you.',
    steps: [
      {
        id: 'my-work',
        title: 'My work: your home',
        body: 'Your open tickets, blocked items, and upcoming deadlines in one place. Your assigned projects and allocation are just below.',
        route: '/my-work',
        target: 'mywork-tickets',
        placement: 'auto',
      },
      {
        id: 'tickets',
        title: 'Tickets: your board',
        body: 'Your tickets show here by default. Untick "Assigned to me" to see the whole project, and open a ticket to read it and add a comment.',
        route: '/tickets',
        target: 'tickets-board',
        placement: 'auto',
      },
      {
        id: 'feedback',
        title: 'Feedback shared with you',
        body: "Feedback your managers share with you collects here. Acknowledge it right here to let them know you've read it.",
        route: '/my-work',
        target: 'mywork-feedback',
        placement: 'auto',
      },
      assistantStep('Ask in plain language, for example "What\'s due this week?"'),
      switchRoleStep,
    ],
  },
};

const FALLBACK_TOUR: RoleTour = {
  intro: 'here is a short look around. Everything you can open is listed in the sidebar.',
  steps: [
    {
      id: 'home',
      title: 'Your home',
      body: 'The sidebar lists everything you can open.',
      route: '/',
      target: 'nav-rail',
      placement: 'right',
    },
    switchRoleStep,
  ],
};

function resolveStep(spec: StepSpec, projects: TourProjects): TourStep {
  const { project, ...rest } = spec;
  if (!project) return rest;
  const projectId = project.kind === 'staffing' ? projects.staffingId : projects.activeId;
  // A staffing project is the best Team demo, but any project beats none.
  const id = projectId ?? projects.activeId ?? projects.staffingId;
  if (id) return { ...rest, route: project.route(id) };
  return {
    ...rest,
    ...project.fallback,
    route: FALLBACK_PROJECTS_ROUTE,
    placement: 'right',
  };
}

/** The role-specific tour (between 4 and 6 steps), with deep routes resolved. */
export function buildTourSteps(
  roleKey: string | null,
  roleLabel: string,
  projects: TourProjects = NO_TOUR_PROJECTS,
): TourStep[] {
  const tour = (roleKey && ROLE_TOURS[roleKey]) || FALLBACK_TOUR;
  const steps: TourStep[] = [
    {
      id: 'intro',
      title: `Welcome, ${roleLabel}`,
      body: `As ${withArticle(roleLabel)}, ${tour.intro}`,
      placement: 'center',
    },
    ...tour.steps.map((spec) => resolveStep(spec, projects)),
  ];
  // Attach the permission gate for Tia here so every role shares one rule.
  return steps.map((step) =>
    step.id === 'assistant' ? { ...step, permission: 'assistant.use' as const } : step,
  );
}

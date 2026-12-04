import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { NotFoundState, PageHeader } from '@/components/shared';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { useHasPermission } from '@/hooks/usePermissions';
import { formatDate, formatDateRange } from '@/utils/formatDate';
import { useProject } from '../api/useProject';
import type { Project } from '../types';
import { ProjectMoreMenu } from './ProjectMoreMenu';
import { ProjectStatusBadge } from './ProjectStatusBadge';
import { PROJECT_SECTIONS, type ProjectSection } from './projectSections';
import { ProjectTabs } from './ProjectTabs';

interface ProjectHeaderProps {
  projectId: string;
  /** Which tab the page is. Sets the document title and hides a redundant action. */
  section: ProjectSection;
}

const PRIORITY_LABEL: Record<Project['priority'], string> = {
  low: 'Low priority',
  medium: 'Medium priority',
  high: 'High priority',
  critical: 'Critical priority',
};

/** Dates arrive as UTC midnight; compare calendar dates, not instants. */
function dateOnly(value: string | null): string | null {
  return value ? value.slice(0, 10) : null;
}

function projectMeta(project: Project): string {
  const start = dateOnly(project.start_date);
  const end = dateOnly(project.target_end_date);
  const dates =
    start && end
      ? formatDateRange(start, end)
      : start
        ? `Starts ${formatDate(start)}`
        : end
          ? `Ends ${formatDate(end)}`
          : '';
  return [dates, PRIORITY_LABEL[project.priority]].filter(Boolean).join(' · ');
}

/**
 * Shared header for every project page: back link, project name as the page
 * `h1` with its status, the next-step action, "View tickets" when the role can
 * open tickets, a "More" menu, and the permission-filtered section tabs.
 */
export function ProjectHeader({ projectId, section }: ProjectHeaderProps) {
  const { data: project, error } = useProject(projectId);
  const has = useHasPermission();

  const sectionLabel =
    PROJECT_SECTIONS.find((item) => item.key === section)?.label ?? 'Project';

  // PageHeader sets "{name} · TACT AI"; make the tab part of the title so each
  // route has its own document title. Runs after PageHeader's own effect.
  useEffect(() => {
    document.title =
      error?.status === 404
        ? 'Project not found · TACT AI'
        : `${sectionLabel} · ${project?.name ?? 'Project'} · TACT AI`;
  }, [sectionLabel, project?.name, error?.status]);

  const canBuildTeam = has('team.recommend');
  const canViewTickets = has('tickets.view');
  const status = project?.status;

  const buildTeamIsNext =
    status === 'staffing' && canBuildTeam && section !== 'team';
  const ticketsIsNext = !buildTeamIsNext && status === 'active' && canViewTickets;

  const actions = project ? (
    <>
      {buildTeamIsNext ? (
        <Link
          to={`/projects/${projectId}/team-builder`}
          className={buttonClasses({ variant: 'primary' })}
        >
          Build team
        </Link>
      ) : null}
      {canViewTickets ? (
        <Link
          to={`/tickets?project=${projectId}`}
          className={buttonClasses({
            variant: ticketsIsNext ? 'primary' : 'secondary',
          })}
        >
          View tickets
        </Link>
      ) : null}
      <ProjectMoreMenu
        projectId={projectId}
        projectName={project.name}
        status={project.status}
      />
    </>
  ) : null;

  // A project the caller cannot see (not assigned, or deleted) is a 404.
  if (error?.status === 404) {
    return (
      <NotFoundState
        asPage
        title='Project not found'
        description="This project doesn't exist, or you aren't assigned to it."
      />
    );
  }

  return (
    <div className='mb-6'>
      <PageHeader
        className='mb-4'
        title={project?.name ?? 'Project'}
        eyebrow='Project'
        backTo={{ to: '/projects', label: 'Projects' }}
        badge={project ? <ProjectStatusBadge status={project.status} /> : null}
        meta={project ? projectMeta(project) || undefined : undefined}
        actions={actions}
      />
      <ProjectTabs projectId={projectId} />
    </div>
  );
}

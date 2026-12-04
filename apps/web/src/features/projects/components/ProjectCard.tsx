import { useId } from 'react';
import { Link } from 'react-router-dom';

import { CalendarIcon } from '@/components/icons';
import {
  CardActionsMenu,
  MenuItem,
  MetaItem,
  MetaRow,
  PriorityIndicator,
  cardAccent,
} from '@/components/ui';
import { cardClasses } from '@/components/ui/cardClasses';
import { useHasPermission } from '@/hooks/usePermissions';
import { cn } from '@/utils/cn';
import { formatDate, formatDateRange } from '@/utils/formatDate';
import type { Project } from '@/features/projects/types';
import { ProjectStatusBadge } from './ProjectStatusBadge';

interface ProjectCardProps {
  project: Project;
  className?: string;
}

function scheduleText(project: Project): string {
  const start = project.start_date?.slice(0, 10) ?? null;
  const end = project.target_end_date?.slice(0, 10) ?? null;
  if (start && end) return formatDateRange(start, end);
  if (start) return `Starts ${formatDate(start)}`;
  if (end) return `Ends ${formatDate(end)}`;
  return '';
}

const FINISHED: ReadonlyArray<Project['status']> = ['completed', 'archived'];

function isOverdue(project: Project, now: Date = new Date()): boolean {
  if (!project.target_end_date || FINISHED.includes(project.status)) return false;
  return new Date(project.target_end_date).getTime() < now.getTime();
}

/**
 * Project card in the shared card language: the whole card is one link to the
 * project; the contextual next step (Build team / View tickets) lives in the
 * sibling "..." menu for roles allowed to use it. Presentational.
 */
export function ProjectCard({ project, className }: ProjectCardProps) {
  const has = useHasPermission();
  const schedule = scheduleText(project);
  const overdue = isOverdue(project);
  const canBuildTeam = project.status === 'staffing' && has('team.recommend');
  const canViewTickets = project.status === 'active' && has('tickets.view');
  const showMenu = canBuildTeam || canViewTickets;
  const titleId = useId();
  const detailsId = useId();

  return (
    <div className={cn('group relative h-full', className)}>
      <Link
        to={`/projects/${project.id}`}
        aria-labelledby={titleId}
        aria-describedby={detailsId}
        className={cardClasses({
          padding: 'none',
          interactive: true,
          className: cn(
            'flex h-full flex-col gap-2 p-4 shadow-xs',
            cardAccent(overdue ? 'danger' : null),
          ),
        })}
      >
        <span className={cn('flex items-start justify-between gap-2', showMenu && 'pr-6')}>
          <h2 id={titleId} className='line-clamp-2 min-w-0 text-sm font-medium text-fg'>
            {project.name}
          </h2>
          <ProjectStatusBadge status={project.status} />
        </span>
        <span id={detailsId} className='flex flex-1 flex-col gap-2'>
          <span className='line-clamp-2 flex-1 text-body text-fg-muted'>
            {project.description ?? ''}
          </span>
          <MetaRow>
            <span className='inline-flex shrink-0 items-center gap-1'>
              <PriorityIndicator priority={project.priority} />
              <span aria-hidden className='capitalize'>
                {project.priority}
              </span>
            </span>
            {schedule ? (
              <MetaItem
                danger={overdue}
                label={overdue ? 'Overdue, schedule' : 'Schedule'}
                icon={<CalendarIcon />}
              >
                {schedule}
              </MetaItem>
            ) : null}
          </MetaRow>
        </span>
      </Link>

      {showMenu ? (
        <CardActionsMenu title={project.name}>
          <MenuItem to={`/projects/${project.id}`}>Open project</MenuItem>
          {canBuildTeam ? (
            <MenuItem to={`/projects/${project.id}/team-builder`}>Build team</MenuItem>
          ) : null}
          {canViewTickets ? (
            <MenuItem to={`/tickets?project=${project.id}`}>View tickets</MenuItem>
          ) : null}
        </CardActionsMenu>
      ) : null}
    </div>
  );
}

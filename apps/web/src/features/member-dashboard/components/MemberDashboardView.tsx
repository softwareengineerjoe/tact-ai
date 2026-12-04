import { Link } from 'react-router-dom';

import { TicketIcon } from '@/components/icons';
import { Card, CardHeader, DueDate, MetaItem, MetaRow, StatCard } from '@/components/ui';
import { cardClasses } from '@/components/ui/cardClasses';
import { EmptyState } from '@/components/shared';
import { ProjectStatusBadge } from '@/features/projects';
import type { MemberDashboard } from '@/features/member-dashboard/types';
import { ALLOCATION_LABEL } from '../utils';

interface MemberDashboardViewProps {
  data: MemberDashboard;
  /**
   * Section headings. Default to the third-person "Work" / "Projects" used when
   * viewing someone else; a self view passes "My work" / "My projects".
   */
  headings?: {
    work?: string;
    projects?: string;
  };
}

/**
 * Presentational person dashboard: work, allocation, projects, deadlines
 * (FR-016). Pure. Allocation figures are percentages of one person's time.
 */
export function MemberDashboardView({ data, headings }: MemberDashboardViewProps) {
  const { allocation, projects, tickets, upcoming_deadlines, feedback } = data;
  const workHeading = headings?.work ?? 'Work';
  const projectsHeading = headings?.projects ?? 'Projects';

  return (
    <div className='space-y-8'>
      <section aria-labelledby='member-work' data-tour='mywork-tickets'>
        <h2 id='member-work' className='mb-3 text-h2 text-fg'>
          {workHeading}
        </h2>
        <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard label='Open tickets' value={tickets.open} />
          <StatCard label='Blocked' value={tickets.blocked} tone='danger' />
          <StatCard label='Overdue' value={tickets.overdue} tone='danger' />
          <StatCard label='Review requests' value={tickets.review_requests} tone='warning' />
        </div>
      </section>

      <section aria-labelledby='member-allocation'>
        <h2 id='member-allocation' className='mb-3 text-h2 text-fg'>
          Allocation
        </h2>
        <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard
            label='Allocated now'
            value={`${allocation.confirmed_percent}%`}
            hint={ALLOCATION_LABEL[allocation.status]}
          />
          <StatCard
            label='Free capacity'
            value={`${allocation.remaining_percent}%`}
            hint='Next 90 days'
          />
          <StatCard label='Shared feedback' value={feedback.shared_count} />
        </div>
      </section>

      <div className='grid gap-6 lg:grid-cols-2'>
        <Card as='section' aria-labelledby='member-projects'>
          <CardHeader id='member-projects' title={projectsHeading} />
          {projects.length === 0 ? (
            <EmptyState inline title='Not currently assigned to a project.' />
          ) : (
            <ul className='space-y-2'>
              {projects.map((project) => (
                <li key={project.project_id}>
                  <Link
                    to={`/projects/${project.project_id}`}
                    className={cardClasses({
                      padding: 'none',
                      interactive: true,
                      className: 'flex flex-col gap-2 p-3 shadow-xs',
                    })}
                  >
                    <span className='flex items-start justify-between gap-2'>
                      <span className='line-clamp-2 min-w-0 text-sm font-medium text-fg'>
                        {project.name}
                      </span>
                      <ProjectStatusBadge status={project.status} />
                    </span>
                    <MetaRow>
                      <MetaItem chip label='Allocation'>
                        <span className='tabular-nums'>{project.allocation_percent}% allocated</span>
                      </MetaItem>
                    </MetaRow>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card as='section' aria-labelledby='member-deadlines'>
          <CardHeader id='member-deadlines' title='Upcoming deadlines' />
          {upcoming_deadlines.length === 0 ? (
            <EmptyState inline title='No deadlines in the next two weeks.' />
          ) : (
            <ul className='space-y-2'>
              {upcoming_deadlines.map((deadline) => (
                <li
                  key={deadline.ticket_id}
                  className={cardClasses({ padding: 'none', className: 'flex flex-col gap-2 p-3 shadow-xs' })}
                >
                  <span className='flex items-start gap-2'>
                    <TicketIcon aria-hidden className='mt-0.5 h-4 w-4 shrink-0 text-fg-muted' />
                    <span className='line-clamp-2 min-w-0 text-sm font-medium text-fg'>
                      {deadline.title}
                    </span>
                  </span>
                  <MetaRow>
                    <DueDate date={deadline.due_date} />
                  </MetaRow>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

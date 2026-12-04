import { Link } from 'react-router-dom';

import { AlertTriangleIcon, CheckIcon } from '@/components/icons';
import { PermissionGate } from '@/components/shared';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import type { ProjectOverview } from '@/features/projects/types';
import { HealthBadge } from './HealthBadge';
import { ProgressBar } from './ProgressBar';

interface ProjectOverviewCardProps {
  projectId: string;
  overview: ProjectOverview;
}

const SECTION_LINK =
  'inline-flex min-h-6 items-center rounded-sm text-label text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** Presentational project health snapshot: progress, health, staffing, tickets. */
export function ProjectOverviewCard({ projectId, overview }: ProjectOverviewCardProps) {
  const { progress, health, staffing, tickets } = overview;
  const onTrack = health.status === 'green';
  return (
    <div className='space-y-8'>
      <div className='grid gap-4 lg:grid-cols-3'>
        <Card as='section' aria-labelledby='overview-progress' className='lg:col-span-2'>
          <CardHeader id='overview-progress' title='Progress' />
          <ProgressBar progress={progress} />
        </Card>

        <Card as='section' aria-labelledby='overview-health'>
          <CardHeader
            id='overview-health'
            title='Health'
            action={<HealthBadge status={health.status} />}
          />
          {health.reasons.length > 0 ? (
            <ul className='space-y-2 text-body text-fg-body'>
              {health.reasons.map((reason) => (
                <li key={reason} className='flex items-start gap-2'>
                  {onTrack ? (
                    <CheckIcon aria-hidden className='mt-0.5 h-4 w-4 text-success' />
                  ) : (
                    <AlertTriangleIcon aria-hidden className='mt-0.5 h-4 w-4 text-warning' />
                  )}
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-body text-fg-muted'>No risks detected.</p>
          )}
        </Card>
      </div>

      {/* Staffing is a manager's view: roles without team.recommend skip it. */}
      <PermissionGate permission='team.recommend'>
        <section aria-labelledby='overview-staffing'>
          <div className='mb-3 flex items-center justify-between gap-2'>
            <h2 id='overview-staffing' className='text-h2 text-fg'>
              Staffing
            </h2>
            <Link to={`/projects/${projectId}/team-builder`} className={SECTION_LINK}>
              Open team builder
            </Link>
          </div>
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2'>
            <StatCard label='Roles required' value={staffing.required_headcount} />
            <StatCard label='Roles filled' value={staffing.filled_headcount} />
            <StatCard
              label='Unfilled roles'
              value={staffing.unfilled_roles}
              tone='warning'
              hint={staffing.unfilled_roles > 0 ? 'Needs attention' : undefined}
            />
          </div>
        </section>
      </PermissionGate>

      <section aria-labelledby='overview-tickets'>
        <div className='mb-3 flex items-center justify-between gap-2'>
          <h2 id='overview-tickets' className='text-h2 text-fg'>
            Tickets
          </h2>
          <PermissionGate permission='tickets.view'>
            <Link to={`/tickets?project=${projectId}`} className={SECTION_LINK}>
              View tickets
            </Link>
          </PermissionGate>
        </div>
        <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard label='Open' value={tickets.open} />
          <StatCard label='Done' value={tickets.done} />
          <StatCard
            label='Blocked'
            value={tickets.blocked}
            tone='danger'
            hint={tickets.blocked > 0 ? 'Needs attention' : undefined}
          />
          <StatCard
            label='Overdue'
            value={tickets.overdue}
            tone='danger'
            hint={tickets.overdue > 0 ? 'Needs attention' : undefined}
          />
        </div>
      </section>
    </div>
  );
}

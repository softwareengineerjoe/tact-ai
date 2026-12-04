import { AlertTriangleIcon, CheckIcon } from '@/components/icons';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { HealthBadge, ProgressBar } from '@/features/projects';
import type { WeeklyStatusReport } from '@/features/reports/types';
import { formatDateTime } from '@/utils/formatDate';

interface WeeklyStatusReportViewProps {
  report: WeeklyStatusReport;
}

/** Presentational weekly status report: progress, health, risks, highlights. Pure. */
export function WeeklyStatusReportView({
  report,
}: WeeklyStatusReportViewProps) {
  const {
    summary,
    progress,
    health,
    staffing,
    tickets,
    highlights,
    risks,
    blocked_tickets,
    overdue_tickets,
    generated_at,
  } = report;

  return (
    <article
      aria-labelledby='report-title'
      data-tour='project-report'
      className='space-y-6'
    >
      <header className='flex flex-wrap items-start justify-between gap-3'>
        <div>
          <h2 id='report-title' className='text-h2 text-fg'>
            Weekly status report
          </h2>
          <p className='mt-0.5 text-caption text-fg-muted'>
            Progress, health, risks, and highlights this week. Generated{' '}
            {formatDateTime(generated_at)}.
          </p>
        </div>
        <HealthBadge status={health.status} />
      </header>

      <Card padding='none' className='p-5 text-body-lg text-fg-body'>
        {summary}
      </Card>

      <Card as='section' aria-labelledby='report-progress'>
        <CardHeader id='report-progress' title='Progress' />
        <ProgressBar progress={progress} />
      </Card>

      <section aria-labelledby='report-metrics'>
        <h3 id='report-metrics' className='mb-3 text-h3 text-fg'>
          At a glance
        </h3>
        <div className='grid grid-cols-2 gap-3 lg:grid-cols-4 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard size='sm' label='Open tickets' value={tickets.open} />
          <StatCard
            size='sm'
            label='Blocked'
            value={tickets.blocked}
            tone='danger'
          />
          <StatCard
            size='sm'
            label='Overdue'
            value={tickets.overdue}
            tone='danger'
          />
          <StatCard
            size='sm'
            label='Roles filled'
            value={`${staffing.filled_headcount} of ${staffing.required_headcount}`}
          />
        </div>
      </section>

      <div className='grid gap-4 lg:grid-cols-2'>
        <ReportList
          id='report-highlights'
          title='Highlights'
          items={highlights}
          empty='No highlights this week.'
        />
        <ReportList
          id='report-risks'
          title='Risks'
          items={risks}
          empty='No risks detected.'
          tone='danger'
        />
      </div>

      {blocked_tickets.length > 0 ? (
        <TicketRefList
          id='report-blocked'
          title='Blocked tickets'
          tickets={blocked_tickets}
        />
      ) : null}
      {overdue_tickets.length > 0 ? (
        <TicketRefList
          id='report-overdue'
          title='Overdue tickets'
          tickets={overdue_tickets}
        />
      ) : null}
    </article>
  );
}

function ReportList({
  id,
  title,
  items,
  empty,
  tone = 'default',
}: {
  id: string;
  title: string;
  items: string[];
  empty: string;
  tone?: 'default' | 'danger';
}) {
  return (
    <Card as='section' aria-labelledby={id}>
      <CardHeader id={id} level={3} title={title} />
      {items.length === 0 ? (
        <p className='text-body text-fg-muted'>{empty}</p>
      ) : (
        <ul className='space-y-2'>
          {items.map((item) => (
            <li key={item} className='flex items-start gap-2 text-body text-fg-body'>
              {tone === 'danger' ? (
                <AlertTriangleIcon
                  aria-hidden
                  className='mt-0.5 h-4 w-4 text-danger'
                />
              ) : (
                <CheckIcon aria-hidden className='mt-0.5 h-4 w-4 text-success' />
              )}
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function TicketRefList({
  id,
  title,
  tickets,
}: {
  id: string;
  title: string;
  tickets: WeeklyStatusReport['blocked_tickets'];
}) {
  return (
    <Card as='section' aria-labelledby={id}>
      <CardHeader id={id} level={3} title={title} />
      <ul className='divide-y divide-border'>
        {tickets.map((ticket) => (
          <li
            key={ticket.ticket_id}
            className='py-2 text-body text-fg-body first:pt-0 last:pb-0'
          >
            {ticket.title}
          </li>
        ))}
      </ul>
    </Card>
  );
}

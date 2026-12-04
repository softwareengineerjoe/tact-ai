import { AlertTriangleIcon } from '@/components/icons';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import type { Ticket } from '@/features/tickets';
import { formatDateRange } from '@/utils/formatDate';

interface ContributionSummaryProps {
  tickets: readonly Ticket[];
}

interface Metric {
  label: string;
  value: number;
}

function computeMetrics(tickets: readonly Ticket[]): Metric[] {
  const now = Date.now();
  const assigned = tickets.filter((t) => t.assignee_id !== null).length;
  const completed = tickets.filter((t) => t.status === 'done').length;
  const blocked = tickets.filter((t) => t.status === 'blocked').length;
  const overdue = tickets.filter(
    (t) =>
      t.due_date !== null &&
      new Date(t.due_date).getTime() < now &&
      t.status !== 'done' &&
      t.status !== 'cancelled',
  ).length;
  const storyPoints = tickets
    .filter((t) => t.status === 'done')
    .reduce((sum, t) => sum + (t.story_points ?? 0), 0);

  return [
    { label: 'Assigned tickets', value: assigned },
    { label: 'Completed tickets', value: completed },
    { label: 'Story points completed', value: storyPoints },
    { label: 'Blocked tickets', value: blocked },
    { label: 'Overdue tickets', value: overdue },
  ];
}

/** The data window covered by the summary: earliest ticket to today. */
function dataRange(tickets: readonly Ticket[]): string | null {
  const first = tickets[0];
  if (!first) return null;
  const earliest = tickets.reduce(
    (min, t) => (t.created_at < min ? t.created_at : min),
    first.created_at,
  );
  return formatDateRange(earliest, new Date());
}

const ATTENTION = new Set(['Blocked tickets', 'Overdue tickets']);

/**
 * Factual project contribution summary: counts only, never a hidden
 * performance score and never a ranking. Shows the date range it covers and
 * makes missing data visible rather than assuming it.
 */
export function ContributionSummary({ tickets }: ContributionSummaryProps) {
  const metrics = computeMetrics(tickets);
  const range = dataRange(tickets);
  const missingStoryPoints = tickets.some(
    (t) => t.status === 'done' && t.story_points === null,
  );

  return (
    <Card as='section' aria-labelledby='contribution-title'>
      <div className='mb-4 flex flex-wrap items-baseline justify-between gap-2'>
        <h2 id='contribution-title' className='text-h3 text-fg'>
          Project contribution
        </h2>
        <p className='text-caption text-fg-muted'>
          {range ? `Data from ${range}` : 'No ticket data yet'}
        </p>
      </div>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2'>
        {metrics.map((metric) => (
          <StatCard
            key={metric.label}
            size='sm'
            label={metric.label}
            value={metric.value}
            tone={ATTENTION.has(metric.label) ? 'danger' : 'default'}
            hint={
              ATTENTION.has(metric.label) && metric.value > 0
                ? 'Needs attention'
                : undefined
            }
          />
        ))}
      </div>
      {missingStoryPoints ? (
        <p className='mt-3 flex items-start gap-1.5 text-caption text-warning'>
          <AlertTriangleIcon aria-hidden className='mt-px h-3.5 w-3.5 shrink-0' />
          Some completed tickets have no story points, so the points total is
          incomplete.
        </p>
      ) : null}
      <p className='mt-3 text-caption text-fg-muted'>
        Counts come from tickets in TACT AI. They are not a productivity score.
      </p>
    </Card>
  );
}

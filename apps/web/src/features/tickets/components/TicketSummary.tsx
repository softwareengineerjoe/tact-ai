import { cn } from '@/utils/cn';

interface TicketSummaryProps {
  total: number;
  open: number;
  blocked: number;
  overdue: number;
  done: number;
}

/** Compact inline stats for the ticket toolbar. Pure. */
export function TicketSummary({ total, open, blocked, overdue, done }: TicketSummaryProps) {
  const stats = [
    { label: 'Total', value: total, alert: false },
    { label: 'Open', value: open, alert: false },
    { label: 'Blocked', value: blocked, alert: blocked > 0 },
    { label: 'Overdue', value: overdue, alert: overdue > 0 },
    { label: 'Done', value: done, alert: false },
  ];

  return (
    <dl className='no-scrollbar flex items-center divide-x divide-border overflow-x-auto'>
      {stats.map((stat) => (
        <div
          key={stat.label}
          className='flex shrink-0 items-baseline gap-1 px-2 first:pl-0 last:pr-0 sm:gap-1.5 sm:px-3'
        >
          <dt className='text-caption text-fg-muted'>{stat.label}</dt>
          <dd className={cn('text-label tabular-nums', stat.alert ? 'text-danger' : 'text-fg')}>
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

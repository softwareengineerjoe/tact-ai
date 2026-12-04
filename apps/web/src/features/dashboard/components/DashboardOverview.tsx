import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import {
  AlertTriangleIcon,
  CheckIcon,
  ChevronRightIcon,
} from '@/components/icons';
import { Card, StatCard, cardAccent } from '@/components/ui';
import { useSession } from '@/app/auth/useSession';
import type { Dashboard } from '@/features/dashboard/types';
import { useHasPermission } from '@/hooks/usePermissions';
import { cn } from '@/utils/cn';

interface DashboardOverviewProps {
  data: Dashboard;
}

interface AttentionItem {
  key: string;
  count: number;
  tone: 'danger' | 'warning';
  text: string;
  context: string;
  /** Undefined when the current role cannot open the target page. */
  to?: string;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Management overview: "Needs attention" first, then Projects / Tickets / People tiles (FR-015). */
export function DashboardOverview({ data }: DashboardOverviewProps) {
  const { projects, tickets, people } = data;
  const has = useHasPermission();
  const { roles } = useSession();

  const projectsTo = has('projects.view') ? '/projects' : undefined;
  const ticketsTo = has('tickets.view') ? '/tickets' : undefined;
  const peopleTo = has('people.view') ? '/people' : undefined;

  const candidates: AttentionItem[] = [
    {
      key: 'blocked',
      count: tickets.blocked,
      tone: 'danger',
      text: `${tickets.blocked} ${plural(tickets.blocked, 'ticket is', 'tickets are')} blocked`,
      context: 'Work cannot move forward until the blocker is cleared.',
      to: ticketsTo,
    },
    {
      key: 'overdue',
      count: tickets.overdue,
      tone: 'danger',
      text: `${tickets.overdue} ${plural(tickets.overdue, 'ticket is', 'tickets are')} overdue`,
      context: 'Past the due date and not done.',
      to: ticketsTo,
    },
    {
      key: 'staffing',
      count: projects.awaiting_staffing,
      tone: 'warning',
      text: `${projects.awaiting_staffing} ${plural(projects.awaiting_staffing, 'project is', 'projects are')} awaiting staffing`,
      context: 'Staffing or approval pending.',
      to: projectsTo,
    },
    {
      key: 'overallocated',
      count: people.overallocated,
      tone: 'warning',
      text: `${people.overallocated} ${plural(people.overallocated, 'person is', 'people are')} overallocated`,
      context: 'Confirmed work exceeds their capacity.',
      to: peopleTo,
    },
  ];
  const attention = candidates.filter((item) => item.count > 0).slice(0, 4);

  const sections: Record<'projects' | 'tickets' | 'people', ReactNode> = {
    projects: (
      <Section
        key='projects'
        id='dashboard-projects-title'
        title='Projects'
        link={projectsTo ? { to: projectsTo, label: 'View projects' } : undefined}
      >
        <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard
            label='Active'
            value={projects.active}
            to={projectsTo}
          />
          <StatCard
            label='Awaiting staffing'
            value={projects.awaiting_staffing}
            tone='warning'
            hint='Staffing or approval pending'
            to={projectsTo}
          />
          <StatCard label='Total' value={projects.total} to={projectsTo} />
        </div>
      </Section>
    ),
    tickets: (
      <Section
        key='tickets'
        id='dashboard-tickets-title'
        title='Tickets'
        link={ticketsTo ? { to: ticketsTo, label: 'View tickets' } : undefined}
      >
        <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard
            label='Open'
            value={tickets.open}
            to={ticketsTo}
          />
          <StatCard
            label='In review'
            value={tickets.in_review}
            to={ticketsTo}
          />
          <StatCard
            label='Blocked'
            value={tickets.blocked}
            tone='danger'
            to={ticketsTo}
          />
          <StatCard
            label='Overdue'
            value={tickets.overdue}
            tone='danger'
            to={ticketsTo}
          />
        </div>
      </Section>
    ),
    people: (
      <Section
        key='people'
        id='dashboard-people-title'
        title='People'
        link={peopleTo ? { to: peopleTo, label: 'View people' } : undefined}
      >
        <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard
            label='Available'
            value={people.available}
            tone='success'
            hint='Next 90 days'
            to={peopleTo}
          />
          <StatCard
            label='Fully allocated'
            value={people.fully_allocated}
            to={peopleTo}
          />
          <StatCard
            label='Overallocated'
            value={people.overallocated}
            tone='warning'
            to={peopleTo}
          />
          <StatCard label='Total' value={people.total} to={peopleTo} />
        </div>
      </Section>
    ),
  };

  // The Resource Manager works from capacity first.
  const order: ('projects' | 'tickets' | 'people')[] = roles.includes(
    'resource_manager',
  )
    ? ['people', 'projects', 'tickets']
    : ['projects', 'tickets', 'people'];

  return (
    <div className='space-y-8'>
      <section aria-labelledby='dashboard-attention-title' data-tour='dashboard-attention'>
        <h2 id='dashboard-attention-title' className='mb-3 text-h2 text-fg'>
          Needs attention
        </h2>
        <Card padding='none' className='overflow-hidden shadow-xs'>
          {attention.length === 0 ? (
            <div className='flex min-h-14 items-center gap-3 px-4'>
              <Chip tone='success'>
                <CheckIcon aria-hidden className='h-4 w-4' />
              </Chip>
              <p className='text-body font-medium text-fg'>
                Nothing needs attention right now.
              </p>
            </div>
          ) : (
            <ul className='divide-y divide-border'>
              {attention.map((item) => (
                <li key={item.key}>
                  <AttentionRow item={item} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      {order.map((key) => sections[key])}
    </div>
  );
}

function Chip({
  tone,
  children,
}: {
  tone: 'danger' | 'warning' | 'success';
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
        tone === 'danger' && 'bg-danger-subtle text-danger',
        tone === 'warning' && 'bg-warning-subtle text-warning',
        tone === 'success' && 'bg-success-subtle text-success',
      )}
    >
      {children}
    </span>
  );
}

function AttentionRow({ item }: { item: AttentionItem }) {
  const body = (
    <>
      <Chip tone={item.tone}>
        <AlertTriangleIcon className='h-4 w-4' />
      </Chip>
      <span className='min-w-0 flex-1'>
        <span className='block text-body font-medium text-fg'>{item.text}</span>
        <span className='block text-caption text-fg-muted sm:truncate'>
          {item.context}
        </span>
      </span>
      {item.to ? (
        <ChevronRightIcon aria-hidden className='h-4 w-4 shrink-0 text-fg-muted' />
      ) : null}
    </>
  );
  const row = cn('flex min-h-14 items-center gap-3 px-4 py-2', cardAccent(item.tone));
  return item.to ? (
    <Link
      to={item.to}
      className={cn(
        row,
        'transition-colors hover:bg-surface-muted focus-visible:-outline-offset-2',
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={row}>{body}</div>
  );
}

function Section({
  id,
  title,
  link,
  children,
}: {
  id: string;
  title: string;
  link?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id}>
      <div className='mb-3 flex items-baseline justify-between gap-3'>
        <h2 id={id} className='text-h2 text-fg'>
          {title}
        </h2>
        {link ? (
          <Link
            to={link.to}
            className='inline-flex min-h-6 items-center rounded-sm text-label text-primary hover:underline'
          >
            {link.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

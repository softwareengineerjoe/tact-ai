import type { ComponentType, SVGProps } from 'react';

import { CheckIcon, PeopleIcon, ProjectsIcon, TicketIcon, UploadIcon } from '@/components/icons';
import { Badge } from '@/components/ui';

type Status = 'demo' | 'planned';

const TOOLS: Array<{
  name: string;
  brings: string;
  status: Status;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}> = [
  { name: 'Excel and CSV', brings: 'People, skills and availability', status: 'demo', icon: UploadIcon },
  { name: 'Built-in tickets', brings: 'Boards, blockers and due dates', status: 'demo', icon: TicketIcon },
  { name: 'Jira', brings: 'Tickets and sprints', status: 'planned', icon: TicketIcon },
  { name: 'Azure DevOps', brings: 'Work items and boards', status: 'planned', icon: ProjectsIcon },
  { name: 'Workday', brings: 'People directory and org chart', status: 'planned', icon: PeopleIcon },
  { name: 'Microsoft Teams', brings: 'Notifications where people work', status: 'planned', icon: PeopleIcon },
];

const POINTS = [
  'Bring in the data you already have, then keep it in sync',
  'Each tool plugs in through its own adapter, so the app does not change',
  'Imported data follows the same role-based access as everything else',
];

/** "Plug in the tools you already use": honest about what ships in the demo. */
export function IntegrationsSection() {
  return (
    <section
      id='integrations'
      aria-labelledby='integrations-title'
      className='scroll-mt-6 py-14 lg:py-20'
    >
      <div className='grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14'>
        <div>
          <p className='text-overline uppercase text-primary'>Integrations</p>
          <h2
            id='integrations-title'
            tabIndex={-1}
            className='mt-2 text-h1 text-fg outline-none'
          >
            Plug in the tools you already use
          </h2>
          <p className='mt-2 max-w-[48ch] text-body text-fg-muted'>
            TACT AI works with your existing data instead of replacing it. Import today, connect
            more tools as plugins.
          </p>
          <ul className='mt-6 space-y-3 text-body font-normal text-fg-body'>
            {POINTS.map((point) => (
              <li key={point} className='flex items-start gap-2'>
                <CheckIcon className='mt-[3px] h-4 w-4 shrink-0 text-primary' aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <ul className='grid gap-3 sm:grid-cols-2'>
          {TOOLS.map(({ name, brings, status, icon: Icon }) => (
            <li
              key={name}
              className='flex items-start gap-3 rounded-xl border border-border bg-surface p-4'
            >
              <span
                aria-hidden
                className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-primary'
              >
                <Icon className='h-5 w-5' />
              </span>
              <span className='min-w-0 flex-1'>
                <span className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                  <span className='text-h3 text-fg'>{name}</span>
                  <Badge tone={status === 'demo' ? 'success' : 'neutral'}>
                    {status === 'demo' ? 'In this demo' : 'Planned adapter'}
                  </Badge>
                </span>
                <span className='mt-1 block text-body font-normal text-fg-muted'>{brings}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

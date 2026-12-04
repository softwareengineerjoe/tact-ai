import type { ComponentType, SVGProps } from 'react';

import {
  AlertTriangleIcon,
  CalendarIcon,
  CheckIcon,
  PeopleIcon,
  SearchIcon,
} from '@/components/icons';
import { Button } from '@/components/ui';
import { AssistantAvatar } from '@/features/assistant/components/AssistantAvatar';

const CAPABILITIES: Array<{
  title: string;
  body: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}> = [
  {
    title: 'Ask in plain language',
    body: 'Projects, tickets and availability, answered in a sentence.',
    icon: SearchIcon,
  },
  {
    title: 'Get weekly summaries',
    body: 'Status and risks in seconds, ready for the weekly update.',
    icon: CalendarIcon,
  },
  {
    title: 'Understand staffing',
    body: 'Tia explains fit scores. The manager makes the call.',
    icon: PeopleIcon,
  },
  {
    title: 'Suggest, then you approve',
    body: 'Tia proposes actions, and nothing changes without approval.',
    icon: AlertTriangleIcon,
  },
];

const TRUST_LINES = [
  'Only uses data your role can see',
  'Shows where answers come from',
  'Never ranks or scores people',
];

interface TiaSectionProps {
  onStartTour: () => void;
}

/** Full-bleed solid brand-green introduction of Tia, the AI assistant. */
export function TiaSection({ onStartTour }: TiaSectionProps) {
  return (
    <section
      id='meet-tia'
      aria-labelledby='meet-tia-title'
      className='scroll-mt-6 bg-sidebar py-14 text-primary-fg lg:py-20'
    >
      <div className='mx-auto grid max-w-[76rem] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14 lg:px-8'>
        <div>
          <p className='text-overline uppercase text-accent-mint'>Meet Tia</p>
          <h2
            id='meet-tia-title'
            tabIndex={-1}
            className='mt-2 max-w-[22ch] text-h1 text-primary-fg outline-none sm:text-[1.75rem] sm:leading-9'
          >
            Your AI assistant for projects, people and tickets
          </h2>
          <p className='mt-3 max-w-[56ch] text-body-lg text-sidebar-fg-muted'>
            Ask a question, get an answer from your own data, and decide what happens next.
          </p>

          <ul className='mt-8 grid gap-5 sm:grid-cols-2'>
            {CAPABILITIES.map(({ title, body, icon: Icon }) => (
              <li key={title} className='flex gap-3'>
                <span
                  aria-hidden
                  className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-active text-accent-mint'
                >
                  <Icon className='h-5 w-5' />
                </span>
                <span>
                  <span className='block text-label text-primary-fg'>{title}</span>
                  <span className='mt-0.5 block text-body font-normal text-sidebar-fg-muted'>
                    {body}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <ul className='mt-7 flex flex-col gap-2 text-body font-normal text-primary-fg'>
            {TRUST_LINES.map((line) => (
              <li key={line} className='flex items-center gap-2'>
                <CheckIcon className='h-4 w-4 shrink-0 text-accent-mint' aria-hidden />
                {line}
              </li>
            ))}
          </ul>

          <div className='mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6'>
            <Button
              variant='secondary'
              size='lg'
              onClick={onStartTour}
              className='border-transparent !text-primary'
            >
              Try Tia in the demo
            </Button>
            <a
              href='#choose-role'
              className='rounded-md text-body font-medium text-primary-fg underline underline-offset-4 hover:text-accent-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-mint max-sm:text-center'
            >
              or choose a role
            </a>
          </div>
        </div>

        <figure
          aria-labelledby='tia-example-title'
          className='mx-auto w-full max-w-[30rem] overflow-hidden rounded-xl bg-surface text-fg shadow-lg lg:max-w-none'
        >
          <figcaption className='flex items-center gap-3 border-b border-border px-4 py-3'>
            <AssistantAvatar size={32} />
            <span>
              <span id='tia-example-title' className='block text-label text-fg'>
                Tia <span className='sr-only'>, example conversation</span>
              </span>
            </span>
            <span className='ml-auto rounded-full bg-surface-muted px-2.5 py-1 text-caption font-medium text-fg-body'>
              Answering as Project Manager
            </span>
          </figcaption>

          <div className='space-y-4 px-4 py-5'>
            <p className='ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-primary px-3.5 py-2.5 text-body text-primary-fg'>
              Who&rsquo;s available for the Atlas backend role?
            </p>
            <div className='max-w-[92%] rounded-xl rounded-bl-sm bg-surface-muted px-3.5 py-3 text-body font-normal text-fg-body'>
              <p>
                <strong className='font-semibold text-fg'>Maria Santos</strong> has 100% capacity
                and covers Python, FastAPI and PostgreSQL.
              </p>
              <p className='mt-2'>
                <strong className='font-semibold text-fg'>Alex Reyes</strong> has 30% capacity and
                covers Python only.
              </p>
              <p className='mt-3 text-caption font-normal text-fg-muted'>
                Sources: Team Builder, availability
              </p>
            </div>
            <div aria-hidden className='flex flex-wrap gap-2'>
              <span className='inline-flex h-9 items-center rounded-md bg-primary px-3 text-label text-primary-fg'>
                Reserve Maria Santos
              </span>
              <span className='inline-flex h-9 items-center rounded-md border border-border-strong bg-surface px-3 text-label text-fg'>
                Not now
              </span>
            </div>
            <p className='text-caption font-normal text-fg-muted'>
              Tia suggests. You approve before anything changes.
            </p>
          </div>
        </figure>
      </div>
    </section>
  );
}

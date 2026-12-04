import type { ComponentType, SVGProps } from 'react';

import { LockIcon, ShieldIcon, UserIcon } from '@/components/icons';

const ITEMS: Array<{
  title: string;
  body: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}> = [
  {
    title: 'Access follows your role',
    body: 'The server enforces what each role can open and change. Hiding a button in the UI is never the only check.',
    icon: ShieldIcon,
  },
  {
    title: 'Private feedback stays private',
    body: 'Manager-only feedback never reaches other roles or Tia, and every read of it is logged.',
    icon: LockIcon,
  },
  {
    title: 'People are not scored',
    body: 'No rankings or productivity scores of individuals. Fit scores only compare skills and availability for a role.',
    icon: UserIcon,
  },
];

/** "Built for trust": four compact items, icons only. */
export function TrustSection() {
  return (
    <section
      id='trust'
      aria-labelledby='trust-title'
      className='border-t border-border py-14 lg:py-20'
    >
      <h2 id='trust-title' tabIndex={-1} className='text-h1 text-fg outline-none'>
        Built for trust
      </h2>
      <p className='mt-1 max-w-[64ch] text-body text-fg-muted'>
        A demo of how people data should be handled.
      </p>
      <ul className='mt-8 grid gap-x-8 gap-y-8 md:grid-cols-3'>
        {ITEMS.map(({ title, body, icon: Icon }) => (
          <li key={title}>
            <span
              aria-hidden
              className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary'
            >
              <Icon className='h-5 w-5' />
            </span>
            <h3 className='mt-4 text-h3 text-fg'>{title}</h3>
            <p className='mt-1 text-body font-normal text-fg-muted'>{body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

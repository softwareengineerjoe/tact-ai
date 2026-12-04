import { useId, useRef, useState, type ComponentType, type KeyboardEvent, type SVGProps } from 'react';

import { DEMO_ROLES, type DemoRoleOption } from '@/app/auth/demoRole';
import {
  ArrowRightIcon,
  CheckIcon,
  DashboardIcon,
  PeopleIcon,
  ProjectsIcon,
  ShieldIcon,
  TicketIcon,
} from '@/components/icons';
import { Badge, Button } from '@/components/ui';
import { cn } from '@/utils/cn';

import { ProductFrame } from './ProductFrame';
import { useMediaQuery } from './useMediaQuery';

const ROLE_ICON: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  organization_admin: ShieldIcon,
  resource_manager: PeopleIcon,
  project_manager: ProjectsIcon,
  executive_viewer: DashboardIcon,
  team_member: TicketIcon,
};

const PHOTO_ALT: Record<string, string> = {
  organization_admin: 'A woman at a desk with a laptop, looking out of a calm, bright office.',
  resource_manager:
    'Two colleagues in an office: one pins notes to a planning board while the other works at a laptop.',
  project_manager:
    'A team gathered around a flipchart of sticky notes while a colleague leads the discussion.',
  executive_viewer:
    'Hands around a meeting table with printed reports and a tablet, one person pointing at a chart.',
  team_member: 'A developer typing at a laptop with code on the screen.',
};

const HOME_ALT: Record<string, string> = {
  organization_admin: 'The Organization Administrator home page.',
  resource_manager: 'The Resource Manager home page.',
  project_manager: 'The Project Manager home page.',
  executive_viewer: 'The Executive Viewer home page.',
  team_member: 'The Team Member home page, My work.',
};

/** The recommended first role: the main journey in MASTER section 9 is theirs. */
export const RECOMMENDED_ROLE = 'project_manager';

function RolePhoto({ roleKey, className }: { roleKey: string; className?: string }) {
  return (
    <img
      src={`/images/roles/${roleKey}-1200.webp`}
      srcSet={`/images/roles/${roleKey}-640.webp 640w, /images/roles/${roleKey}-1200.webp 1200w`}
      sizes='(min-width: 1024px) 640px, (min-width: 768px) 90vw, 100vw'
      width={1200}
      height={750}
      alt={PHOTO_ALT[roleKey] ?? ''}
      loading='lazy'
      decoding='async'
      className={cn('block w-full object-cover', className)}
    />
  );
}

function RoleBadges({ role }: { role: DemoRoleOption }) {
  return (
    <>
      <Badge tone='neutral'>{role.access}</Badge>
      {role.key === RECOMMENDED_ROLE ? <Badge tone='success'>Recommended start</Badge> : null}
    </>
  );
}

interface RolePickerProps {
  onChoose: (roleKey: string) => void;
}

/**
 * Interactive role picker. md+: an ARIA tabs pattern (select to preview; the
 * button inside the panel enters the demo). Below md: five stacked cards.
 */
export function RolePicker({ onChoose }: RolePickerProps) {
  const compact = !useMediaQuery('(min-width: 768px)');
  const vertical = useMediaQuery('(min-width: 1024px)');
  return compact ? (
    <RoleCards onChoose={onChoose} />
  ) : (
    <RoleTabs onChoose={onChoose} vertical={vertical} />
  );
}

function RoleCards({ onChoose }: RolePickerProps) {
  return (
    <ul className='mt-6 flex flex-col gap-4'>
      {DEMO_ROLES.map((role) => (
        <li
          key={role.key}
          data-recommended={role.key === RECOMMENDED_ROLE ? 'true' : undefined}
          className={cn(
            'overflow-hidden rounded-xl border bg-surface',
            role.key === RECOMMENDED_ROLE ? 'border-primary' : 'border-border',
          )}
        >
          <RolePhoto roleKey={role.key} className='aspect-video' />
          <div className='p-4'>
            <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
              <h3 className='text-h3 text-fg'>{role.label}</h3>
              <RoleBadges role={role} />
            </div>
            <p className='mt-1 text-body font-normal text-fg-muted'>{role.tagline}</p>
            <Button
              variant={role.key === RECOMMENDED_ROLE ? 'primary' : 'secondary'}
              onClick={() => onChoose(role.key)}
              className='mt-4 w-full'
            >
              Explore as {role.label}
              <ArrowRightIcon className='h-4 w-4 shrink-0' aria-hidden />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function RoleTabs({ onChoose, vertical }: RolePickerProps & { vertical: boolean }) {
  const [selected, setSelected] = useState(RECOMMENDED_ROLE);
  const baseId = useId();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabId = (key: string) => `${baseId}-tab-${key}`;
  const panelId = `${baseId}-panel`;
  const role = DEMO_ROLES.find((r) => r.key === selected);

  const move = (index: number) => {
    const next = DEMO_ROLES[(index + DEMO_ROLES.length) % DEMO_ROLES.length];
    if (!next) return;
    setSelected(next.key);
    tabRefs.current[next.key]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const index = DEMO_ROLES.findIndex((r) => r.key === selected);
    const forward = vertical ? 'ArrowDown' : 'ArrowRight';
    const back = vertical ? 'ArrowUp' : 'ArrowLeft';
    let target: number | null = null;
    if (event.key === forward) target = index + 1;
    else if (event.key === back) target = index - 1;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = DEMO_ROLES.length - 1;
    if (target === null) return;
    event.preventDefault();
    move(target);
  };

  if (!role) return null;
  const Icon = ROLE_ICON[role.key] ?? ShieldIcon;

  return (
    <div className='mt-6 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-8'>
      <div
        role='tablist'
        aria-label='Demo roles'
        aria-orientation={vertical ? 'vertical' : 'horizontal'}
        onKeyDown={onKeyDown}
        className={cn(
          vertical
            ? 'flex flex-col gap-2'
            : 'no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1',
        )}
      >
        {DEMO_ROLES.map((r) => {
          const isSelected = r.key === selected;
          const TabIcon = ROLE_ICON[r.key] ?? ShieldIcon;
          return (
            <button
              key={r.key}
              ref={(node) => {
                tabRefs.current[r.key] = node;
              }}
              id={tabId(r.key)}
              type='button'
              role='tab'
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(r.key)}
              className={cn(
                'relative flex shrink-0 items-center gap-3 rounded-lg border text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                vertical ? 'flex-1 px-4 py-3.5' : 'px-4 py-2.5',
                isSelected
                  ? 'border-primary bg-primary-subtle'
                  : 'border-border bg-surface hover:border-border-strong hover:bg-surface-muted',
              )}
            >
              {isSelected && vertical ? (
                <span
                  aria-hidden
                  className='absolute inset-y-3 left-0 w-1 rounded-r-full bg-primary'
                />
              ) : null}
              <span
                aria-hidden
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                  isSelected ? 'bg-surface text-primary' : 'bg-primary-subtle text-primary',
                )}
              >
                <TabIcon className='h-5 w-5' />
              </span>
              <span className='min-w-0 flex-1'>
                <span className='block text-h3 text-fg'>{r.label}</span>
                {vertical ? (
                  <span className='mt-0.5 block text-body font-normal text-fg-muted'>
                    {r.tagline}
                  </span>
                ) : null}
              </span>
              {vertical ? <Badge tone='neutral'>{r.access}</Badge> : null}
            </button>
          );
        })}
      </div>

      <div
        id={panelId}
        role='tabpanel'
        aria-labelledby={tabId(role.key)}
        tabIndex={0}
        data-recommended={role.key === RECOMMENDED_ROLE ? 'true' : undefined}
        className='rounded-xl border border-border bg-surface p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-4'
      >
        <div className='relative'>
          <RolePhoto roleKey={role.key} className='aspect-[16/10] rounded-lg' />
          <ProductFrame
            name={`home-${role.key}`}
            alt={HOME_ALT[role.key] ?? ''}
            className='absolute -bottom-8 right-4 w-[55%] shadow-md'
          />
        </div>
        <div className='mt-10 px-1 pb-1 sm:px-2'>
          <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
            <Icon className='h-5 w-5 text-primary' aria-hidden />
            <h3 className='text-h2 text-fg'>{role.label}</h3>
            <RoleBadges role={role} />
          </div>
          <p className='mt-1 text-body font-normal text-fg-muted'>{role.tagline}</p>
          <ul className='mt-4 space-y-2 text-body font-normal text-fg-body'>
            {role.facts.map((fact) => (
              <li key={fact} className='flex items-start gap-2'>
                <CheckIcon className='mt-[3px] h-4 w-4 shrink-0 text-primary' aria-hidden />
                {fact}
              </li>
            ))}
          </ul>
          <Button variant='primary' size='lg' onClick={() => onChoose(role.key)} className='mt-5'>
            Explore as {role.label}
            <ArrowRightIcon className='h-4 w-4 shrink-0' aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}

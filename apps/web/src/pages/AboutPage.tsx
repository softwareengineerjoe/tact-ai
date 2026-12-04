import { PageHeader } from '@/components/shared';
import { Tabs } from '@/components/ui';
import { ArchitectureReference } from '@/pages/ArchitecturePage';
import { RolesReference } from '@/pages/RolesReferencePage';

const ABOUT_TABS = [
  { to: '/about', label: 'Roles', end: true },
  { to: '/about/architecture', label: 'Architecture' },
] as const;

/**
 * "About this demo": reference material kept out of the work navigation.
 * Two tabs (Roles, Architecture), each its own route. `/admin/roles` and
 * `/architecture` redirect to the matching tab.
 */
export function AboutPage({ tab }: { tab: 'roles' | 'architecture' }) {
  return (
    <>
      <PageHeader
        title='About this demo'
        description='The five roles and how the system behind them works.'
      />
      <Tabs items={ABOUT_TABS} aria-label='About this demo sections' />
      {tab === 'roles' ? <RolesReference /> : <ArchitectureReference />}
    </>
  );
}

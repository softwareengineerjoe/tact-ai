import { getActiveDemoRole, getDemoRoleLabel } from '@/app/auth/demoRole';
import { CheckIcon, XIcon } from '@/components/icons';
import { Badge, Card } from '@/components/ui';

/**
 * Read-only reference explaining each role, its purpose, and what it can do.
 * Content mirrors the demo role catalog (backend security/demo_roles.py).
 * Static by design: role and permission definitions are configuration, so no
 * data fetching is needed. Rendered by the About page ("Roles" tab).
 */

interface RoleInfo {
  name: string;
  audience: string;
  summary: string;
  canDo: readonly string[];
  cannotDo: readonly string[];
}

const ROLES: readonly RoleInfo[] = [
  {
    name: 'Organization Administrator',
    audience: 'IT / platform owner',
    summary:
      'Runs the whole workspace. Has full access for setup, demos, and support.',
    canDo: [
      'Everything every other role can do',
      'Manage users, roles, and integrations',
      'View audit logs and organization settings',
    ],
    cannotDo: ['Nothing is restricted (full access)'],
  },
  {
    name: 'Resource Manager',
    audience: 'Staffing / resourcing lead',
    summary:
      'Owns people: their skills, availability, and how they get staffed onto projects.',
    canDo: [
      'Manage the employee directory, skills, and availability',
      'Recommend, assign, and remove people from teams',
      'Override capacity when staffing a project',
      'View projects and reports; use the AI assistant',
    ],
    cannotDo: [
      'Create or edit projects',
      'Manage tickets or feedback',
      'Manage users, roles, or integrations',
    ],
  },
  {
    name: 'Project Manager',
    audience: 'Person delivering a project',
    summary:
      'Owns their projects end to end: the plan, the team, the tickets, and the feedback.',
    canDo: [
      'Create, edit, archive, and close projects',
      'Build teams (recommend / assign / remove)',
      'Manage tickets and give feedback (incl. private)',
      'Generate reports; approve AI action proposals',
    ],
    cannotDo: [
      'Edit the employee directory or skills',
      'Override capacity limits',
      'Manage users, roles, or integrations',
    ],
  },
  {
    name: 'Executive Viewer',
    audience: 'Leadership / stakeholders',
    summary:
      'Sees the big picture without touching anything. Read-only oversight.',
    canDo: [
      'View projects and reports',
      'See workload summaries; use the AI assistant',
    ],
    cannotDo: [
      'Create or change anything',
      'View private feedback',
      'Manage people, tickets, users, or settings',
    ],
  },
  {
    name: 'Team Member',
    audience: 'People doing the work',
    summary:
      'Focuses on their own work: assigned projects, tickets, and feedback shared with them.',
    canDo: [
      'View projects and their assigned tickets',
      'View and acknowledge feedback shared with them',
      'Use the AI assistant',
    ],
    cannotDo: [
      'Manage projects, teams, or tickets',
      'View private feedback',
      'Manage people, users, or settings',
    ],
  },
];

function RoleCard({ role, current }: { role: RoleInfo; current: boolean }) {
  return (
    <Card as='article' padding='lg' selected={current}>
      <div className='flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <h3 className='text-h2 text-fg'>{role.name}</h3>
          {current ? <Badge tone='success'>You are viewing as this role</Badge> : null}
        </div>
        <span className='text-caption font-normal text-fg-muted'>
          {role.audience}
        </span>
      </div>
      <p className='mt-2 text-body text-fg-body'>{role.summary}</p>
      <div className='mt-4 grid gap-4 sm:grid-cols-2'>
        <div>
          <h4 className='text-overline uppercase text-success'>Can do</h4>
          <ul className='mt-2 space-y-1.5 text-body text-fg-body'>
            {role.canDo.map((item) => (
              <li key={item} className='flex gap-2'>
                <CheckIcon
                  className='mt-0.5 h-4 w-4 shrink-0 text-success'
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className='text-overline uppercase text-fg-muted'>Cannot do</h4>
          <ul className='mt-2 space-y-1.5 text-body text-fg-muted'>
            {role.cannotDo.map((item) => (
              <li key={item} className='flex gap-2'>
                <XIcon
                  className='mt-0.5 h-4 w-4 shrink-0 text-fg-subtle'
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

/** Body of the "Roles" tab on the About page. */
export function RolesReference() {
  const currentLabel = getDemoRoleLabel(getActiveDemoRole());
  return (
    <section aria-labelledby='roles-title' className='pt-6'>
      <h2 id='roles-title' className='text-h2 text-fg'>
        The five roles in this demo and what each can do
      </h2>
      <p className='mt-1 text-body text-fg-muted'>
        Listed from most to least access. Switch roles from the top bar to see
        the difference.
      </p>
      <div className='mt-4 space-y-4'>
        {ROLES.map((role) => (
          <RoleCard
            key={role.name}
            role={role}
            current={role.name === currentLabel}
          />
        ))}
      </div>
      <Card as='aside' padding='lg' className='mt-6 bg-surface-muted'>
        <h3 className='text-h3 text-fg'>How access is decided</h3>
        <p className='mt-2 text-body text-fg-body'>
          Each role is just a bundle of fine-grained permissions (for example
          &ldquo;create projects&rdquo; or &ldquo;view private feedback&rdquo;).
          The backend always enforces them, and the AI assistant can never do
          more than the person using it.
        </p>
      </Card>
    </section>
  );
}

import { Link, useInRouterContext } from 'react-router-dom';

import { getActiveDemoRole, getDemoRoleLabel } from '@/app/auth/demoRole';
import { LockIcon } from '@/components/icons';
import { buttonClasses } from '@/components/ui/buttonClasses';

import { StatePanel } from './StatePanel';
import type { ForbiddenStateProps } from './types';

/**
 * Shown when the active role lacks the required permission(s). Plain-language
 * copy; the raw permission key appears only in a muted caption. Not an alert:
 * it is an expected state, not an error.
 */
export function ForbiddenState({
  requiredPermissions,
  asPage = false,
  className,
}: ForbiddenStateProps) {
  const inRouter = useInRouterContext();
  const roleLabel = getDemoRoleLabel(getActiveDemoRole());
  return (
    <StatePanel
      role='status'
      tone='neutral'
      level={asPage ? 1 : 2}
      icon={<LockIcon className='h-6 w-6' />}
      title={`This page isn't part of the ${roleLabel} view`}
      description='Switch role in the top bar to see it, or go to your home page.'
      action={
        inRouter ? (
          <Link to='/' className={buttonClasses({ variant: 'primary' })}>
            Go to home
          </Link>
        ) : (
          <a href='/' className={buttonClasses({ variant: 'primary' })}>
            Go to home
          </a>
        )
      }
      caption={
        requiredPermissions.length > 0
          ? `Requires: ${requiredPermissions.join(', ')}`
          : undefined
      }
      className={className}
    />
  );
}

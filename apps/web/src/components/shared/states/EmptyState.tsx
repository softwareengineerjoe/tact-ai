import { Link } from 'react-router-dom';

import { ProjectsIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { cn } from '@/utils/cn';

import { PermissionGate } from '../PermissionGate';
import { StatePanel } from './StatePanel';
import type { EmptyStateProps } from './types';

/**
 * Designed empty state with an optional (permission-gated) primary action.
 * Use `inline` inside a section that already has its own heading.
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  inline = false,
  className,
}: EmptyStateProps) {
  const actionNode = action ? (
    <PermissionGate permission={action.permission ? [action.permission] : []}>
      {action.to ? (
        <Link
          to={action.to}
          className={buttonClasses({ variant: inline ? 'secondary' : 'primary' })}
        >
          {action.label}
        </Link>
      ) : (
        <Button
          variant={inline ? 'secondary' : 'primary'}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </PermissionGate>
  ) : null;

  if (inline) {
    return (
      <div className={cn('py-6 text-left', className)}>
        <p className='text-body font-medium text-fg'>{title}</p>
        {description ? (
          <p className='mt-0.5 text-body text-fg-muted'>{description}</p>
        ) : null}
        {actionNode ? <div className='mt-3'>{actionNode}</div> : null}
      </div>
    );
  }

  return (
    <StatePanel
      icon={icon ?? <ProjectsIcon className='h-6 w-6' />}
      title={title}
      description={description}
      action={actionNode}
      className={className}
    />
  );
}

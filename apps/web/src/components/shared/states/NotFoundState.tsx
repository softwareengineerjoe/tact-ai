import { Link } from 'react-router-dom';

import { SearchIcon } from '@/components/icons';
import { buttonClasses } from '@/components/ui/buttonClasses';

import { StatePanel } from './StatePanel';
import type { NotFoundStateProps } from './types';

/** "That doesn't exist" panel (unknown route or missing record). */
export function NotFoundState({
  title = "We can't find that page",
  description = 'It may have been moved or the link may be wrong.',
  asPage = false,
  className,
}: NotFoundStateProps) {
  return (
    <StatePanel
      role='status'
      tone='neutral'
      level={asPage ? 1 : 2}
      icon={<SearchIcon className='h-6 w-6' />}
      title={title}
      description={description}
      action={
        <Link to='/' className={buttonClasses({ variant: 'secondary' })}>
          Go to home
        </Link>
      }
      className={className}
    />
  );
}

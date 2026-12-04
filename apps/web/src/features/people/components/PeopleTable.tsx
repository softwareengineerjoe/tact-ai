import { Link } from 'react-router-dom';

import {
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ChevronsUpDownIcon,
} from '@/components/icons';
import { Avatar } from '@/components/ui';
import type { Employee } from '@/features/people/types';
import { useCanManagePeople } from '@/features/people/hooks/useCanManagePeople';
import { PersonRowActions } from './PersonRowActions';
import { EmploymentStatusBadge } from './EmploymentStatusBadge';

export type PeopleSort = 'name' | '-name' | 'department' | '-department';

interface PeopleTableProps {
  employees: readonly Employee[];
  /** Current sort; with `onSortChange` the Name and Department headers become sort buttons. */
  sort?: PeopleSort;
  onSortChange?: (sort: PeopleSort) => void;
}

function SortHeader({
  column,
  label,
  sort,
  onSortChange,
}: {
  column: 'name' | 'department';
  label: string;
  sort: PeopleSort;
  onSortChange: (sort: PeopleSort) => void;
}) {
  const active = sort === column || sort === `-${column}`;
  const descending = sort === `-${column}`;
  const Icon = !active ? ChevronsUpDownIcon : descending ? ChevronDownIcon : ChevronUpIcon;
  return (
    <th
      scope='col'
      aria-sort={!active ? 'none' : descending ? 'descending' : 'ascending'}
      className='h-10 px-4 text-overline uppercase text-fg-muted'
    >
      <button
        type='button'
        aria-label={`Sort by ${label.toLowerCase()}`}
        onClick={() =>
          onSortChange(active && !descending ? (`-${column}` as PeopleSort) : column)
        }
        className={`-mx-2 inline-flex h-8 items-center gap-1 rounded-md px-2 uppercase hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${active ? 'text-fg' : ''}`}
      >
        {label}
        <Icon aria-hidden className={`h-3.5 w-3.5 ${active ? '' : 'opacity-50'}`} />
      </button>
    </th>
  );
}

/**
 * Presentational directory table. Pure: no data fetching.
 * The name is a link whose hit area stretches over the whole row. Below `md`
 * each row stacks (name, then role · department, then status).
 */
export function PeopleTable({ employees, sort, onSortChange }: PeopleTableProps) {
  const canManage = useCanManagePeople();
  return (
    <div className='overflow-x-auto rounded-lg border border-border bg-surface'>
      <table className='block w-full text-left md:table'>
        <thead className='hidden bg-surface-muted md:table-header-group'>
          <tr>
            {sort && onSortChange ? (
              <SortHeader column='name' label='Name' sort={sort} onSortChange={onSortChange} />
            ) : (
              <th scope='col' className='h-10 px-4 text-overline uppercase text-fg-muted'>
                Name
              </th>
            )}
            <th scope='col' className='h-10 px-4 text-overline uppercase text-fg-muted'>
              Role
            </th>
            {sort && onSortChange ? (
              <SortHeader
                column='department'
                label='Department'
                sort={sort}
                onSortChange={onSortChange}
              />
            ) : (
              <th scope='col' className='h-10 px-4 text-overline uppercase text-fg-muted'>
                Department
              </th>
            )}
            <th scope='col' className='h-10 px-4 text-overline uppercase text-fg-muted'>
              Status
            </th>
            <th scope='col' className='h-10 w-10 px-4'>
              <span className='sr-only'>Open</span>
            </th>
            {canManage ? (
              <th scope='col' className='h-10 w-12 px-2'>
                <span className='sr-only'>Actions</span>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className='block md:table-row-group'>
          {employees.map((employee, index) => (
            <tr
              key={employee.id}
              className='relative flex flex-wrap items-center gap-x-1.5 gap-y-1 border-t border-border px-4 py-3 transition-colors first:border-t-0 hover:bg-surface-muted/60 md:table-row md:p-0 md:first:border-t'
            >
              <td
                className={`flex w-full items-center gap-3 md:table-cell md:h-14 md:w-auto md:px-4 ${canManage ? 'pr-8 md:pr-4' : ''}`}
              >
                <span className='flex min-w-0 flex-1 items-center gap-3'>
                  <Avatar name={employee.display_name} />
                  <span className='min-w-0'>
                    <Link
                      to={`/people/${employee.id}`}
                      className='block truncate text-body font-medium text-fg after:absolute after:inset-0 hover:text-primary'
                    >
                      {employee.display_name}
                    </Link>
                    <span className='block truncate text-caption text-fg-muted'>
                      {employee.email}
                    </span>
                  </span>
                </span>
                {/* Phones: only an exception (on leave, inactive) is worth the space,
                    shown on the name row so every row keeps the same shape. */}
                {employee.employment_status !== 'active' ? (
                  <span className='shrink-0 md:hidden'>
                    <EmploymentStatusBadge status={employee.employment_status} />
                  </span>
                ) : null}
              </td>
              <td className='pl-11 text-body text-fg-body md:table-cell md:px-4'>
                {employee.job_title ?? '—'}
              </td>
              <td className='text-body text-fg-muted md:table-cell md:px-4 md:text-fg-body'>
                <span aria-hidden className='md:hidden'>
                  ·{' '}
                </span>
                {employee.department ?? '—'}
              </td>
              <td className='hidden md:table-cell md:px-4'>
                <EmploymentStatusBadge status={employee.employment_status} />
              </td>
              <td className='hidden w-10 px-4 text-fg-subtle md:table-cell'>
                <ChevronRightIcon aria-hidden className='h-4 w-4' />
              </td>
              {canManage ? (
                <td className='absolute right-2 top-2 z-10 md:relative md:table-cell md:px-2 md:align-middle'>
                  <PersonRowActions
                    employee={employee}
                    placement={
                      index >= employees.length - 3 && employees.length > 3 ? 'top' : 'bottom'
                    }
                  />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

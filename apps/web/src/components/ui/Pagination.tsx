import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';
import { cn } from '@/utils/cn';

import { Button } from './Button';
import { Select } from './Field';
import { pageWindow } from './paginationWindow';

export interface PaginationProps {
  /** Current page, 1-based. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  /** Shows the "Rows per page" select when given. */
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: readonly number[];
  /** Accessible name of the nav, e.g. "People pages". */
  label: string;
  /** Singular and plural noun for the summary, e.g. ['person', 'people']. */
  noun?: readonly [string, string];
  className?: string;
}

/**
 * Table pagination: summary on the left; rows-per-page, Previous, windowed page
 * numbers and Next on the right. Below `sm` it collapses to "Page 2 of 3" with
 * larger Previous / Next buttons.
 */
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  label,
  noun = ['item', 'items'],
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const first = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const last = Math.min(current * pageSize, total);
  const word = total === 1 ? noun[0] : noun[1];
  const prevDisabled = current <= 1;
  const nextDisabled = current >= totalPages;
  const options = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b);

  return (
    <nav
      aria-label={label}
      className={cn(
        'flex flex-col gap-3 text-caption text-fg-muted sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p>
        {total === 0
          ? `No ${noun[1]}`
          : `Showing ${first}–${last} of ${total} ${word}`}
      </p>

      {/* Mobile */}
      <div className='flex items-center justify-between gap-3 sm:hidden'>
        <Button
          variant='secondary'
          disabled={prevDisabled}
          icon={<ChevronLeftIcon aria-hidden className='h-4 w-4' />}
          onClick={() => onPageChange(current - 1)}
          aria-label='Previous page'
        >
          Previous
        </Button>
        <span aria-hidden={false} className='text-body text-fg'>
          Page {current} of {totalPages}
        </span>
        <Button
          variant='secondary'
          disabled={nextDisabled}
          onClick={() => onPageChange(current + 1)}
          aria-label='Next page'
        >
          Next
          <ChevronRightIcon aria-hidden className='h-4 w-4' />
        </Button>
      </div>

      {/* sm and up */}
      <div className='hidden items-center gap-4 sm:flex'>
        {onPageSizeChange ? (
          <label className='flex items-center gap-2'>
            <span>Rows per page</span>
            <Select
              value={String(pageSize)}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              className='!h-8 w-20 !py-0'
            >
              {options.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </label>
        ) : null}
        {totalPages > 1 ? (
          <ul className='flex items-center gap-1'>
            <li>
              <Button
                variant='ghost'
                size='sm'
                iconOnly
                icon={<ChevronLeftIcon aria-hidden className='h-4 w-4' />}
                aria-label='Previous page'
                disabled={prevDisabled}
                onClick={() => onPageChange(current - 1)}
              />
            </li>
            {pageWindow(current, totalPages).map((item) =>
              typeof item === 'number' ? (
                <li key={item}>
                  <button
                    type='button'
                    aria-label={`Page ${item}`}
                    aria-current={item === current ? 'page' : undefined}
                    onClick={() => onPageChange(item)}
                    className={cn(
                      'h-8 min-w-8 rounded-md px-2 text-label tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                      item === current
                        ? 'bg-primary text-primary-fg'
                        : 'text-fg-body hover:bg-surface-muted',
                    )}
                  >
                    {item}
                  </button>
                </li>
              ) : (
                <li key={item} aria-hidden className='px-1 text-fg-subtle'>
                  …
                </li>
              ),
            )}
            <li>
              <Button
                variant='ghost'
                size='sm'
                iconOnly
                icon={<ChevronRightIcon aria-hidden className='h-4 w-4' />}
                aria-label='Next page'
                disabled={nextDisabled}
                onClick={() => onPageChange(current + 1)}
              />
            </li>
          </ul>
        ) : null}
      </div>
    </nav>
  );
}

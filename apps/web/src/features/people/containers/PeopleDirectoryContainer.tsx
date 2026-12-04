import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  EmptyState,
  ErrorState,
  ForbiddenState,
  LoadingState,
} from '@/components/shared';
import { DownloadIcon } from '@/components/icons';
import { toast } from '@/components/shared/toastStore';
import { Button, Input, Label, Pagination, Select, buttonClasses } from '@/components/ui';
import { useExportPeople } from '@/features/people/api/useExportPeople';
import { useHasPermission } from '@/hooks/usePermissions';
import { useDepartments } from '@/features/people/api/useDepartments';
import { usePeople } from '@/features/people/api/usePeople';
import { PeopleTable, type PeopleSort } from '@/features/people/components/PeopleTable';
import { EmploymentStatusSchema } from '@/features/people/schemas';
import { STATUS_LABEL } from '@/features/people/labels';
import type { EmploymentStatus } from '@/features/people/types';
import { cn } from '@/utils/cn';

const SEARCH_DEBOUNCE_MS = 250;
const DEFAULT_PAGE_SIZE = 20;
const PAGE_SIZES = [10, 20, 50];
const SORTS: PeopleSort[] = ['name', '-name', 'department', '-department'];
const SORT_LABEL: Record<PeopleSort, string> = {
  name: 'Name A\u2013Z',
  '-name': 'Name Z\u2013A',
  department: 'Department A\u2013Z',
  '-department': 'Department Z\u2013A',
};
const STATUS_FILTERS: EmploymentStatus[] = ['active', 'on_leave', 'inactive'];

/**
 * Owns the directory toolbar and the data-fetch lifecycle (FRONTEND_STANDARDS
 * §13A). Filters live in the URL (`?q=&department=&status=`) so back/forward,
 * refresh and deep links keep them. The toolbar stays mounted while results load.
 */
export function PeopleDirectoryContainer({
  onAddPerson,
}: {
  onAddPerson?: () => void;
}) {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const department = params.get('department') ?? '';
  const statusParam = params.get('status') ?? '';
  const status = EmploymentStatusSchema.safeParse(statusParam).success
    ? (statusParam as EmploymentStatus)
    : '';

  const sortParam = params.get('sort') ?? '';
  const sort: PeopleSort = SORTS.includes(sortParam as PeopleSort)
    ? (sortParam as PeopleSort)
    : 'name';
  const sizeParam = Number(params.get('size'));
  const pageSize = PAGE_SIZES.includes(sizeParam) ? sizeParam : DEFAULT_PAGE_SIZE;
  const pageParam = Number(params.get('page'));
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const resultsRef = useRef<HTMLDivElement>(null);
  const has = useHasPermission();
  const exporter = useExportPeople();

  const [searchInput, setSearchInput] = useState(q);
  // Back/forward or "Clear filters" changes the URL: follow it.
  useEffect(() => setSearchInput(q), [q]);

  // Any change other than the page itself starts again from page 1.
  const setParam = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== 'page') next.delete('page');
        return next;
      },
      { replace: true },
    );
  const setSort = (value: PeopleSort) => setParam('sort', value === 'name' ? '' : value);
  const goToPage = (value: number) => {
    setParam('page', value > 1 ? String(value) : '');
    resultsRef.current?.focus();
  };

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === q) return;
    const timer = window.setTimeout(() => setParam('q', trimmed), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, q]);

  const departments = useDepartments();
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    usePeople({
      search: q || undefined,
      department: department || undefined,
      employmentStatus: status || undefined,
      sort,
      page,
      pageSize,
    });
  const total = data?.total;

  // Clamp: a shrinking total (filter, or a status change) must not leave an empty page.
  useEffect(() => {
    if (total === undefined || isPlaceholderData) return;
    const last = Math.max(1, Math.ceil(total / pageSize));
    if (page > last) setParam('page', last > 1 ? String(last) : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, pageSize, page, isPlaceholderData]);

  const handleExport = () => {
    const filters = {
      search: q || undefined,
      department: department || undefined,
      employmentStatus: status || undefined,
      sort,
    };
    exporter.mutate(filters, {
      onSuccess: () =>
        toast.success(`Exported ${total} ${total === 1 ? 'person' : 'people'}`),
      onError: (error) => toast.error(error.message || 'Could not export people.'),
    });
  };

  const filtered = q !== '' || department !== '' || status !== '';
  const exportLabel = filtered
    ? `Export ${total ?? 0} ${total === 1 ? 'person' : 'people'} to CSV`
    : 'Export all people to CSV';
  const clearFilters = () => {
    setSearchInput('');
    setParams(
      (prev) => {
        const next = new URLSearchParams();
        for (const key of ['sort', 'size']) {
          const kept = prev.get(key);
          if (kept) next.set(key, kept);
        }
        return next;
      },
      { replace: true },
    );
  };

  if (isError && error.status === 403) {
    return <ForbiddenState requiredPermissions={['people.view']} />;
  }

  // Keep a deep-linked department selectable even before the list loads.
  const departmentOptions = [
    ...new Set([...(departments.data ?? []), ...(department ? [department] : [])]),
  ].sort((a, b) => a.localeCompare(b));

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-end gap-3'>
        <div className='w-full sm:w-[22rem]'>
          <Label htmlFor='people-search' className='sr-only'>
            Search by name, email, ID or job title
          </Label>
          <Input
            id='people-search'
            search
            type='search'
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder='Search by name, email, ID or job title'
          />
        </div>
        <div className='min-w-0 basis-[calc(50%-0.375rem)] sm:w-48 sm:flex-none sm:basis-auto'>
          <Label htmlFor='people-department' className='sr-only'>
            Department
          </Label>
          <Select
            id='people-department'
            value={department}
            onChange={(event) => setParam('department', event.target.value)}
          >
            <option value=''>All departments</option>
            {departmentOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
        </div>
        <div className='min-w-0 basis-[calc(50%-0.375rem)] sm:w-40 sm:flex-none sm:basis-auto'>
          <Label htmlFor='people-status' className='sr-only'>
            Status
          </Label>
          <Select
            id='people-status'
            value={status}
            onChange={(event) => setParam('status', event.target.value)}
          >
            <option value=''>All statuses</option>
            {STATUS_FILTERS.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABEL[value]}
              </option>
            ))}
          </Select>
        </div>
        <div className='min-w-0 basis-full sm:hidden'>
          <Label htmlFor='people-sort' className='sr-only'>
            Sort by
          </Label>
          <Select
            id='people-sort'
            value={sort}
            onChange={(event) => setSort(event.target.value as PeopleSort)}
          >
            {SORTS.map((value) => (
              <option key={value} value={value}>
                Sort: {SORT_LABEL[value]}
              </option>
            ))}
          </Select>
        </div>
        {filtered ? (
          <button
            type='button'
            onClick={clearFilters}
            className={buttonClasses({ variant: 'link' })}
          >
            Clear filters
          </button>
        ) : null}
        <p
          role='status'
          aria-live='polite'
          className='ml-auto self-center text-caption text-fg-muted'
        >
          {data
            ? `${data.total} ${data.total === 1 ? 'person' : 'people'}`
            : ''}
        </p>
        {has('people.export') ? (
          <Button
            variant='secondary'
            icon={<DownloadIcon aria-hidden className='h-4 w-4' />}
            aria-label={exportLabel}
            title={total === 0 ? 'There are no people to export.' : undefined}
            disabled={!total}
            loading={exporter.isPending}
            onClick={handleExport}
            className='max-sm:w-10 max-sm:px-0'
          >
            <span className='max-sm:sr-only'>Export CSV</span>
          </Button>
        ) : null}
      </div>

      {isPending ? (
        <LoadingState label='Loading people' variant='table' />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.items.length === 0 ? (
        filtered ? (
          <EmptyState
            title='No people match these filters'
            description='Try a different search, department or status.'
            action={{ label: 'Clear filters', onClick: clearFilters }}
          />
        ) : (
          <EmptyState
            title='No people found'
            description='Add the first person, or import a CSV file from Imports.'
            action={
              onAddPerson
                ? {
                    label: 'Add person',
                    onClick: onAddPerson,
                    permission: 'people.edit',
                  }
                : undefined
            }
          />
        )
      ) : (
        <div
          ref={resultsRef}
          tabIndex={-1}
          role='region'
          aria-label='People list'
          aria-busy={isPlaceholderData}
          className={cn(
            'space-y-3 outline-none transition-opacity',
            isPlaceholderData && 'opacity-60',
          )}
        >
          <PeopleTable employees={data.items} sort={sort} onSortChange={setSort} />
          <Pagination
            label='People pages'
            noun={['person', 'people']}
            page={page}
            pageSize={pageSize}
            total={data.total}
            onPageChange={goToPage}
            onPageSizeChange={(size) =>
              setParam('size', size === DEFAULT_PAGE_SIZE ? '' : String(size))
            }
            pageSizeOptions={PAGE_SIZES}
          />
        </div>
      )}
    </div>
  );
}

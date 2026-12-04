import { AlertTriangleIcon } from '@/components/icons';
import { Card, StatCard } from '@/components/ui';
import type { ImportJob } from '@/features/imports/types';

interface ImportResultViewProps {
  job: ImportJob;
}

/** Presentational summary + per-row results of an import job (FR-019). Pure. */
export function ImportResultView({ job }: ImportResultViewProps) {
  const invalidRows = job.rows.filter((row) => row.status === 'invalid');

  return (
    <section aria-labelledby='import-result' className='space-y-4'>
      <h2 id='import-result' className='text-h2 text-fg'>
        Import result for {job.filename}
      </h2>

      {job.status === 'failed' ? (
        <p
          role='alert'
          className='flex items-start gap-2 rounded-lg bg-danger-subtle p-4 text-body text-danger'
        >
          <AlertTriangleIcon aria-hidden className='mt-0.5 h-4 w-4 shrink-0' />
          {job.error ?? 'The import failed.'}
        </p>
      ) : (
        <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'>
          <StatCard label='Total rows' value={job.total_rows} />
          <StatCard label='Created' value={job.created_count} />
          <StatCard label='Updated' value={job.updated_count} />
          <StatCard label='Invalid' value={job.invalid_count} tone='danger' />
        </div>
      )}

      {invalidRows.length > 0 ? (
        <section aria-labelledby='import-invalid'>
          <h3 id='import-invalid' className='mb-2 text-h3 text-fg'>
            Rows needing attention
          </h3>
          <Card padding='none'>
            <ul className='divide-y divide-border'>
              {invalidRows.map((row) => (
                <li
                  key={row.row_number}
                  className='flex items-start gap-2 px-4 py-3 text-body text-fg-body'
                >
                  <AlertTriangleIcon
                    aria-hidden
                    className='mt-0.5 h-4 w-4 shrink-0 text-danger'
                  />
                  <span>
                    Row {row.row_number}
                    {row.identifier ? ` (${row.identifier})` : ''}: {row.message}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      ) : null}
    </section>
  );
}

import { useRef, useState } from 'react';

import { UploadIcon } from '@/components/icons';
import { EmptyState, PermissionGate, toast } from '@/components/shared';
import { Button, Card, CardHeader, buttonClasses } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useCreateImport } from '../api/useCreateImport';
import { ImportResultView } from '../components/ImportResultView';
import type { ImportJob } from '../types';

const REQUIRED_COLUMNS = 'employee_code, display_name, email';

/**
 * Owns the employee CSV import flow: pick a file, submit, and review the
 * per-row result. Mutations resolve to a visible success/error (MASTER FR-019).
 */
export function ImportEmployeesContainer() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [job, setJob] = useState<ImportJob | null>(null);
  const createImport = useCreateImport();

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      setFilename(null);
      setContent(null);
      return;
    }
    setFilename(file.name);
    setContent(await file.text());
    setJob(null);
  };

  const handleSubmit = () => {
    if (!filename || !content) return;
    createImport.mutate(
      { kind: 'employees', filename, content },
      {
        onSuccess: (result) => {
          setJob(result);
          if (result.status === 'failed') {
            toast.error('The import could not be processed.');
          } else {
            toast.success(
              `Imported ${result.created_count} new and ${result.updated_count} updated employees.`,
            );
          }
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  const handleReset = () => {
    setFilename(null);
    setContent(null);
    setJob(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className='space-y-6'>
      <PermissionGate
        permission='people.edit'
        fallback={
          <EmptyState
            title='You can view people but not import them'
            description='Switch to a role that manages people to import a CSV file.'
          />
        }
      >
        <Card as='section' aria-labelledby='import-title' className='max-w-2xl'>
          <CardHeader
            id='import-title'
            title='Import people from a CSV file'
            description={`The first row must be a header with ${REQUIRED_COLUMNS}. People who already exist are matched by employee code and updated.`}
          />

          <div className='flex flex-wrap items-center gap-3'>
            <label
              className={cn(
                buttonClasses({ variant: 'secondary' }),
                'cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary',
              )}
            >
              <input
                ref={inputRef}
                type='file'
                accept='.csv,text/csv'
                onChange={handleFileChange}
                className='sr-only'
              />
              <UploadIcon aria-hidden className='h-4 w-4' />
              Choose CSV file
            </label>
            {filename ? (
              <span className='text-body text-fg-body'>{filename}</span>
            ) : (
              <span className='text-body text-fg-muted'>No file selected</span>
            )}
          </div>

          <div className='mt-4 flex items-center gap-2'>
            <Button
              variant='primary'
              onClick={handleSubmit}
              disabled={!content}
              loading={createImport.isPending}
            >
              {createImport.isPending ? 'Importing…' : 'Run import'}
            </Button>
            {filename ? (
              <Button variant='ghost' onClick={handleReset}>
                Clear
              </Button>
            ) : null}
          </div>
        </Card>

        {job ? <ImportResultView job={job} /> : null}
      </PermissionGate>
    </div>
  );
}

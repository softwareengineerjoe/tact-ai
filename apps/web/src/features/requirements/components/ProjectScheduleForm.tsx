import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { useFocusFirstInvalid } from '@/features/projects';
import type { Project, UpdateProjectInput } from '@/features/projects';

interface ProjectScheduleFormProps {
  project: Project;
  isPending?: boolean;
  onSubmit: (input: UpdateProjectInput) => void;
}

/** Converts an ISO datetime (or null) to a `YYYY-MM-DD` value for date inputs. */
function toDateInput(value: string | null): string {
  return value ? value.slice(0, 10) : '';
}

/** Converts a `YYYY-MM-DD` value back to an ISO datetime (or null). */
function toIso(value: string): string | null {
  return value ? new Date(`${value}T00:00:00Z`).toISOString() : null;
}

/** Form for the project schedule (start and target end dates). */
export function ProjectScheduleForm({
  project,
  isPending = false,
  onSubmit,
}: ProjectScheduleFormProps) {
  const [startDate, setStartDate] = useState(toDateInput(project.start_date));
  const [targetEndDate, setTargetEndDate] = useState(
    toDateInput(project.target_end_date),
  );
  const [error, setError] = useState<string | null>(null);
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid();

  const initialStart = toDateInput(project.start_date);
  const initialEnd = toDateInput(project.target_end_date);
  const isDirty = startDate !== initialStart || targetEndDate !== initialEnd;

  const handleReset = () => {
    setStartDate(initialStart);
    setTargetEndDate(initialEnd);
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (startDate && targetEndDate && targetEndDate < startDate) {
      setError('Target end date must be on or after the start date.');
      focusFirstInvalid();
      return;
    }
    setError(null);
    onSubmit({
      startDate: toIso(startDate),
      targetEndDate: toIso(targetEndDate),
      version: project.version,
    });
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className='max-w-[720px] space-y-5'
    >
      <div className='grid gap-5 sm:grid-cols-2'>
        <Field label='Start date' optional>
          {(control) => (
            <Input
              {...control}
              type='date'
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          )}
        </Field>
        <Field label='Target end date' optional error={error ?? undefined}>
          {(control) => (
            <Input
              {...control}
              type='date'
              value={targetEndDate}
              onChange={(event) => setTargetEndDate(event.target.value)}
            />
          )}
        </Field>
      </div>

      <div className='flex items-center justify-end gap-2 border-t border-border pt-5'>
        <Button
          variant='secondary'
          onClick={handleReset}
          disabled={isPending || !isDirty}
        >
          Reset
        </Button>
        <Button
          type='submit'
          variant='primary'
          loading={isPending}
          disabled={!isDirty}
        >
          {isPending ? 'Saving…' : 'Save schedule'}
        </Button>
      </div>
    </form>
  );
}

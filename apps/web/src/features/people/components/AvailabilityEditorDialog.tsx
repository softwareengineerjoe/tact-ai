import { useId, useRef, useState } from 'react';

import { PlusIcon, XIcon } from '@/components/icons';
import { toast } from '@/components/shared/toastStore';
import { Button, Dialog, Field, Input, Select } from '@/components/ui';
import { useFocusFirstInvalid } from '@/features/projects/hooks/useFocusFirstInvalid';
import { useSetPersonAvailability } from '@/features/people/api/usePersonMutations';
import { AvailabilityStatusSchema } from '@/features/people/schemas';
import type {
  AvailabilityPeriod,
  AvailabilityStatus,
  AvailabilityWrite,
} from '@/features/people/types';
import { AVAILABILITY_LABEL, toDateOnly } from '@/features/people/labels';
import {
  validatePeriodRows,
  type PeriodErrors,
  type PeriodRow,
} from '@/features/people/validation';

let rowSeq = 0;
const newKey = () => `period-${(rowSeq += 1)}`;

function toRows(periods: readonly AvailabilityPeriod[]): PeriodRow[] {
  return periods.map((p) => ({
    key: newKey(),
    start: toDateOnly(p.period_start),
    end: toDateOnly(p.period_end),
    status: p.status,
    capacity: String(p.base_capacity_percent),
    note: p.note ?? '',
    dataSource: p.data_source,
    origStart: p.period_start,
    origEnd: p.period_end,
  }));
}

function toWrite(row: PeriodRow): AvailabilityWrite {
  return {
    period_start:
      row.origStart && toDateOnly(row.origStart) === row.start
        ? row.origStart
        : `${row.start}T00:00:00Z`,
    period_end:
      row.origEnd && toDateOnly(row.origEnd) === row.end
        ? row.origEnd
        : `${row.end}T23:59:59Z`,
    status: row.status,
    base_capacity_percent: Number(row.capacity),
    note: row.note.trim() || null,
    data_source: row.dataSource ?? 'manual',
  };
}

interface AvailabilityEditorDialogProps {
  open: boolean;
  onClose: () => void;
  employeeId: string;
  personName: string;
  periods: readonly AvailabilityPeriod[];
}

/** Full-list availability editor. Save replaces the person's periods (PUT). */
export function AvailabilityEditorDialog({
  open,
  onClose,
  employeeId,
  personName,
  periods,
}: AvailabilityEditorDialogProps) {
  const formId = useId();
  const save = useSetPersonAvailability(employeeId);
  const close = () => {
    save.reset();
    onClose();
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      title='Manage availability'
      description={`Availability for ${personName}. Saving replaces the full list.`}
      dismissible={!save.isPending}
      className='sm:max-w-3xl'
      footer={
        <div className='flex justify-end gap-2'>
          <Button variant='secondary' onClick={close} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type='submit' form={formId} variant='primary' loading={save.isPending}>
            Save availability
          </Button>
        </div>
      }
    >
      <AvailabilityForm
        formId={formId}
        initial={periods}
        errorMessage={save.isError ? save.error.message : null}
        onSave={(payload) =>
          save.mutate(payload, {
            onSuccess: () => {
              toast.success(`Saved availability for ${personName}`);
              onClose();
            },
          })
        }
      />
    </Dialog>
  );
}

function AvailabilityForm({
  formId,
  initial,
  errorMessage,
  onSave,
}: {
  formId: string;
  initial: readonly AvailabilityPeriod[];
  errorMessage: string | null;
  onSave: (periods: AvailabilityWrite[]) => void;
}) {
  const [rows, setRows] = useState<PeriodRow[]>(() => toRows(initial));
  const [errors, setErrors] = useState<Record<string, PeriodErrors>>({});
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid();
  const addRef = useRef<HTMLButtonElement>(null);

  const patch = (key: string, change: Partial<PeriodRow>) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...change } : r)));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: {} }));
  };

  const addRow = () => {
    const key = newKey();
    setRows((prev) => [
      ...prev,
      { key, start: '', end: '', status: 'available', capacity: '100', note: '', dataSource: null },
    ]);
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>(`[data-row='${key}'] input`)?.focus(),
    );
  };

  const removeRow = (key: string) => {
    setRows((prev) => prev.filter((r) => r.key !== key));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    addRef.current?.focus();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validatePeriodRows(rows);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    onSave(rows.map(toWrite));
  };

  return (
    <form id={formId} ref={formRef} onSubmit={handleSubmit} noValidate className='space-y-3'>
      {errorMessage ? (
        <p role='alert' className='rounded-md border border-danger/30 bg-danger-subtle p-3 text-body text-fg'>
          {errorMessage}
        </p>
      ) : null}
      {rows.length === 0 ? (
        <p className='rounded-md border border-dashed border-border-strong p-4 text-body text-fg-muted'>
          No availability periods yet. Add the first one.
        </p>
      ) : (
        <ul className='space-y-3'>
          {rows.map((row, index) => (
            <li
              key={row.key}
              data-row={row.key}
              className='rounded-lg border border-border bg-surface p-3'
            >
              <div className='mb-2 flex items-center justify-between'>
                <p className='text-label text-fg'>Period {index + 1}</p>
                <Button
                  variant='ghost'
                  size='sm'
                  iconOnly
                  icon={<XIcon aria-hidden className='h-4 w-4' />}
                  aria-label={`Remove period ${index + 1}`}
                  onClick={() => removeRow(row.key)}
                />
              </div>
              <div className='grid grid-cols-2 gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))_5.5rem]'>
                <Field label='Start date' error={errors[row.key]?.start} className='col-span-2 sm:col-span-1'>
                  {(control) => (
                    <Input
                      {...control}
                      type='date'
                      value={row.start}
                      onChange={(event) => patch(row.key, { start: event.target.value })}
                    />
                  )}
                </Field>
                <Field label='End date' error={errors[row.key]?.end} className='col-span-2 sm:col-span-1'>
                  {(control) => (
                    <Input
                      {...control}
                      type='date'
                      value={row.end}
                      onChange={(event) => patch(row.key, { end: event.target.value })}
                    />
                  )}
                </Field>
                <Field label='Status' className='col-span-2 sm:col-span-1'>
                  {(control) => (
                    <Select
                      {...control}
                      value={row.status}
                      onChange={(event) =>
                        patch(row.key, { status: event.target.value as AvailabilityStatus })
                      }
                    >
                      {AvailabilityStatusSchema.options.map((status) => (
                        <option key={status} value={status}>
                          {AVAILABILITY_LABEL[status]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label='Capacity %' error={errors[row.key]?.capacity} className='col-span-2 sm:col-span-1'>
                  {(control) => (
                    <Input
                      {...control}
                      inputMode='numeric'
                      value={row.capacity}
                      onChange={(event) => patch(row.key, { capacity: event.target.value })}
                    />
                  )}
                </Field>
                <Field label='Note' optional className='col-span-2 sm:col-span-4'>
                  {(control) => (
                    <Input
                      {...control}
                      value={row.note}
                      onChange={(event) => patch(row.key, { note: event.target.value })}
                    />
                  )}
                </Field>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Button
        ref={addRef}
        variant='secondary'
        size='sm'
        icon={<PlusIcon aria-hidden className='h-4 w-4' />}
        onClick={addRow}
      >
        Add period
      </Button>
    </form>
  );
}

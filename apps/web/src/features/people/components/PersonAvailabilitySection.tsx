import { useState } from 'react';

import { EmptyState, ErrorState, LoadingState, PermissionGate } from '@/components/shared';
import { Badge, Button, Card, CardHeader, MetaItem, MetaRow, type BadgeTone } from '@/components/ui';
import { CalendarIcon } from '@/components/icons';
import { usePersonAvailability } from '@/features/people/api/usePersonDetails';
import type { AvailabilityStatus } from '@/features/people/types';
import { formatDate } from '@/utils/formatDate';
import { AVAILABILITY_LABEL, toDateOnly } from '@/features/people/labels';
import { AvailabilityEditorDialog } from './AvailabilityEditorDialog';

const TONE: Record<AvailabilityStatus, BadgeTone> = {
  available: 'success',
  partially_available: 'info',
  fully_allocated: 'neutral',
  overallocated: 'warning',
  unavailable: 'warning',
  unknown: 'neutral',
};

interface PersonAvailabilitySectionProps {
  employeeId: string;
  personName: string;
}

/** Availability periods; "Manage availability" needs `people.availability.manage`. */
export function PersonAvailabilitySection({
  employeeId,
  personName,
}: PersonAvailabilitySectionProps) {
  const periods = usePersonAvailability(employeeId);
  const [editing, setEditing] = useState(false);

  return (
    <Card as='section' aria-labelledby='person-availability'>
      <CardHeader
        id='person-availability'
        title='Availability'
        action={
          periods.data ? (
            <PermissionGate permission='people.availability.manage'>
              <Button size='sm' variant='secondary' onClick={() => setEditing(true)}>
                Manage availability
              </Button>
            </PermissionGate>
          ) : undefined
        }
      />
      {periods.isPending ? (
        <LoadingState label='Loading availability' variant='cards' />
      ) : periods.isError ? (
        <ErrorState inline error={periods.error} onRetry={() => void periods.refetch()} />
      ) : periods.data.length === 0 ? (
        <EmptyState inline title='No availability periods recorded yet.' />
      ) : (
        <ul className='space-y-2'>
          {periods.data.map((period) => (
            <li
              key={period.id}
              className='flex flex-col gap-2 rounded-lg border border-border bg-surface p-3 shadow-xs'
            >
              <span className='flex flex-wrap items-center justify-between gap-2'>
                <span className='flex items-center gap-2 text-body font-medium text-fg'>
                  <CalendarIcon aria-hidden className='h-4 w-4 text-fg-muted' />
                  {formatDate(toDateOnly(period.period_start))} to{' '}
                  {formatDate(toDateOnly(period.period_end))}
                </span>
                <Badge tone={TONE[period.status]}>{AVAILABILITY_LABEL[period.status]}</Badge>
              </span>
              <MetaRow wrap>
                <MetaItem chip label='Capacity'>
                  <span className='tabular-nums'>{period.base_capacity_percent}% capacity</span>
                </MetaItem>
                {period.note ? <MetaItem label='Note'>{period.note}</MetaItem> : null}
              </MetaRow>
            </li>
          ))}
        </ul>
      )}
      {periods.data ? (
        <AvailabilityEditorDialog
          open={editing}
          onClose={() => setEditing(false)}
          employeeId={employeeId}
          personName={personName}
          periods={periods.data}
        />
      ) : null}
    </Card>
  );
}

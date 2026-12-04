import { useId } from 'react';

import { Button, Input, Label, Select } from '@/components/ui';
import type { Project } from '@/features/projects';
import type { TicketPriority } from '@/features/tickets/types';
import { TICKET_PRIORITY_LABELS } from '../utils';

export interface TicketFilterValues {
  search: string;
  projectId: string;
  priority: TicketPriority | '';
}

interface TicketFiltersProps {
  values: TicketFilterValues;
  projects: readonly Project[];
  onChange: (values: TicketFilterValues) => void;
  onClear: () => void;
  /** Shown only for sessions that act as an employee (the demo Team Member). */
  assignedToMe?: { value: boolean; onChange: (value: boolean) => void };
}

const PRIORITIES: TicketPriority[] = ['critical', 'high', 'medium', 'low'];

/** Presentational filter toolbar for the ticket board. Controlled. */
export function TicketFilters({
  values,
  projects,
  onChange,
  onClear,
  assignedToMe,
}: TicketFiltersProps) {
  const uid = useId();
  const isActive = values.search !== '' || values.projectId !== '' || values.priority !== '';

  return (
    <div className='grid grid-cols-2 gap-2 md:flex md:flex-wrap md:items-center'>
      <div className='col-span-2 md:max-w-[22.5rem] md:flex-1'>
        <Label htmlFor={`${uid}-search`} className='sr-only'>
          Search tickets
        </Label>
        <Input
          id={`${uid}-search`}
          search
          type='search'
          value={values.search}
          onChange={(event) => onChange({ ...values, search: event.target.value })}
          placeholder='Search by title'
        />
      </div>

      <div className='md:w-44'>
        <Label htmlFor={`${uid}-project`} className='sr-only'>
          Filter by project
        </Label>
        <Select
          id={`${uid}-project`}
          value={values.projectId}
          onChange={(event) => onChange({ ...values, projectId: event.target.value })}
        >
          <option value=''>All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </Select>
      </div>

      <div className='md:w-40'>
        <Label htmlFor={`${uid}-priority`} className='sr-only'>
          Filter by priority
        </Label>
        <Select
          id={`${uid}-priority`}
          value={values.priority}
          onChange={(event) =>
            onChange({
              ...values,
              priority: event.target.value as TicketPriority | '',
            })
          }
        >
          <option value=''>All priorities</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {TICKET_PRIORITY_LABELS[priority]}
            </option>
          ))}
        </Select>
      </div>

      {assignedToMe ? (
        <label className='col-span-2 flex h-10 items-center gap-2 text-body text-fg md:col-auto'>
          <input
            type='checkbox'
            checked={assignedToMe.value}
            onChange={(event) => assignedToMe.onChange(event.target.checked)}
            className='h-4 w-4 rounded border-border-strong accent-primary'
          />
          Assigned to me
        </label>
      ) : null}

      {isActive ? (
        <Button variant='ghost' onClick={onClear} className='col-span-2 md:col-auto'>
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}

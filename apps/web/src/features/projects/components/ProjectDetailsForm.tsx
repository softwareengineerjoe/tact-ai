import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { ProjectPrioritySchema } from '@/features/projects/schemas';
import type {
  Project,
  ProjectPriority,
  UpdateProjectDetailsInput,
} from '@/features/projects/types';
import { useFocusFirstInvalid } from '../hooks/useFocusFirstInvalid';

interface ProjectDetailsFormProps {
  project: Project;
  isPending?: boolean;
  onSubmit: (input: UpdateProjectDetailsInput) => void;
}

const PRIORITIES = ProjectPrioritySchema.options;

type Errors = { name?: string; teamSize?: string };

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Edit the core project details (name, description, objective, priority). */
export function ProjectDetailsForm({
  project,
  isPending = false,
  onSubmit,
}: ProjectDetailsFormProps) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? '');
  const [businessObjective, setBusinessObjective] = useState(
    project.business_objective ?? '',
  );
  const [priority, setPriority] = useState<ProjectPriority>(project.priority);
  const [expectedTeamSize, setExpectedTeamSize] = useState(
    project.expected_team_size?.toString() ?? '',
  );
  const [errors, setErrors] = useState<Errors>({});
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid();

  const initialDescription = project.description ?? '';
  const initialObjective = project.business_objective ?? '';
  const initialTeamSize = project.expected_team_size?.toString() ?? '';
  const isDirty =
    name !== project.name ||
    description !== initialDescription ||
    businessObjective !== initialObjective ||
    priority !== project.priority ||
    expectedTeamSize !== initialTeamSize;

  const handleReset = () => {
    setName(project.name);
    setDescription(initialDescription);
    setBusinessObjective(initialObjective);
    setPriority(project.priority);
    setExpectedTeamSize(initialTeamSize);
    setErrors({});
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (name.trim().length === 0) next.name = 'Project name is required.';
    if (expectedTeamSize) {
      const size = Number(expectedTeamSize);
      if (!Number.isInteger(size) || size < 1 || size > 999) {
        next.teamSize = 'Enter a whole number between 1 and 999.';
      }
    }
    if (next.name || next.teamSize) {
      setErrors(next);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      businessObjective: businessObjective.trim() || null,
      priority,
      expectedTeamSize: expectedTeamSize ? Number(expectedTeamSize) : null,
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
      <Field label='Project name' required error={errors.name}>
        {(control) => (
          <Input
            {...control}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </Field>

      <Field label='Description' optional>
        {(control) => (
          <Textarea
            {...control}
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </Field>

      <Field label='Business objective' optional>
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            value={businessObjective}
            onChange={(event) => setBusinessObjective(event.target.value)}
          />
        )}
      </Field>

      <div className='grid gap-5 sm:grid-cols-2'>
        <Field label='Priority'>
          {(control) => (
            <Select
              {...control}
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as ProjectPriority)
              }
            >
              {PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {capitalize(value)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label='Expected team size' optional error={errors.teamSize}>
          {(control) => (
            <Input
              {...control}
              type='number'
              inputMode='numeric'
              value={expectedTeamSize}
              onChange={(event) => setExpectedTeamSize(event.target.value)}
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
          {isPending ? 'Saving…' : 'Save details'}
        </Button>
      </div>
    </form>
  );
}

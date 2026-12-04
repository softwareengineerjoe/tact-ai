import { useState } from 'react';

import { ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/Button';
import { cardClasses } from '@/components/ui/cardClasses';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import {
  CreateProjectSchema,
  ProjectPrioritySchema,
} from '@/features/projects/schemas';
import type {
  CreateProjectInput,
  ProjectPriority,
} from '@/features/projects/types';
import { useFocusFirstInvalid } from '../hooks/useFocusFirstInvalid';

interface CreateProjectFormProps {
  isPending?: boolean;
  onSubmit: (values: CreateProjectInput) => void;
  onCancel?: () => void;
}

interface FormState {
  name: string;
  description: string;
  business_objective: string;
  priority: ProjectPriority;
}

const PRIORITIES = ProjectPrioritySchema.options;

const EMPTY: FormState = {
  name: '',
  description: '',
  business_objective: '',
  priority: 'medium',
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Controlled form to create a new project. Validates on submit (never disables
 * the button for validity) and moves focus to the first invalid field.
 */
export function CreateProjectForm({
  isPending = false,
  onSubmit,
  onCancel,
}: CreateProjectFormProps) {
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid();

  const isDirty =
    values.name !== EMPTY.name ||
    values.description !== EMPTY.description ||
    values.business_objective !== EMPTY.business_objective ||
    values.priority !== EMPTY.priority;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = CreateProjectSchema.safeParse({
      name: values.name.trim(),
      description: values.description || undefined,
      business_objective: values.business_objective || undefined,
      priority: values.priority,
    });
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormState;
        nextErrors[key] ??= issue.message;
      }
      setErrors(nextErrors);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    onSubmit(result.data);
  };

  const handleCancel = () => {
    if (!onCancel) return;
    if (isDirty) {
      setConfirmCancel(true);
      return;
    }
    onCancel();
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className={cardClasses({ padding: 'lg', className: 'max-w-[560px] space-y-5' })}
    >
      <Field label='Project name' required error={errors.name}>
        {(control) => (
          <Input
            {...control}
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
          />
        )}
      </Field>

      <Field label='Description' optional>
        {(control) => (
          <Textarea
            {...control}
            rows={3}
            value={values.description}
            onChange={(event) => update('description', event.target.value)}
          />
        )}
      </Field>

      <Field label='Business objective' optional>
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            value={values.business_objective}
            onChange={(event) =>
              update('business_objective', event.target.value)
            }
          />
        )}
      </Field>

      <Field label='Priority' className='sm:max-w-xs'>
        {(control) => (
          <Select
            {...control}
            value={values.priority}
            onChange={(event) =>
              update('priority', event.target.value as ProjectPriority)
            }
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {capitalize(priority)}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <div className='flex items-center justify-end gap-2 border-t border-border pt-5'>
        {onCancel ? (
          <Button variant='secondary' onClick={handleCancel} disabled={isPending}>
            Cancel
          </Button>
        ) : null}
        <Button type='submit' variant='primary' loading={isPending}>
          {isPending ? 'Creating…' : 'Create project'}
        </Button>
      </div>

      {onCancel ? (
        <ConfirmDialog
          open={confirmCancel}
          title='Discard this project?'
          description='Your entered details will be lost and no project will be created.'
          confirmLabel='Discard'
          cancelLabel='Keep editing'
          tone='danger'
          onConfirm={() => {
            setConfirmCancel(false);
            onCancel();
          }}
          onCancel={() => setConfirmCancel(false)}
        />
      ) : null}
    </form>
  );
}

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Field, Select, Textarea } from '@/components/ui/Field';
import { useFocusFirstInvalid } from '@/features/projects';
import type {
  FeedbackCategory,
  FeedbackVisibility,
} from '@/features/feedback/types';
import { FEEDBACK_CATEGORY_LABELS, FEEDBACK_VISIBILITY_LABELS } from '../utils';

export interface FeedbackEmployeeOption {
  id: string;
  display_name: string;
}

export interface FeedbackFormValues {
  employeeId: string;
  category: FeedbackCategory;
  visibility: FeedbackVisibility;
  body: string;
}

interface FeedbackFormProps {
  /** When provided, the employee picker is shown (create mode). */
  employees?: readonly FeedbackEmployeeOption[];
  initialValues?: Partial<FeedbackFormValues>;
  submitLabel: string;
  isPending?: boolean;
  onSubmit: (values: FeedbackFormValues) => void;
  onCancel: () => void;
}

const CATEGORIES: FeedbackCategory[] = [
  'recognition',
  'strength',
  'improvement_area',
  'coaching',
  'project_contribution',
  'follow_up',
];

const VISIBILITIES: FeedbackVisibility[] = [
  'manager_only',
  'manager_and_employee',
  'project_leadership',
  'hr_partner',
];

/**
 * Inline feedback form (create or edit). Validates on submit, then moves focus
 * to the first invalid field; Submit is never disabled for validity.
 */
export function FeedbackForm({
  employees,
  initialValues,
  submitLabel,
  isPending = false,
  onSubmit,
  onCancel,
}: FeedbackFormProps) {
  const [employeeId, setEmployeeId] = useState(
    initialValues?.employeeId ?? employees?.[0]?.id ?? '',
  );
  const [category, setCategory] = useState<FeedbackCategory>(
    initialValues?.category ?? 'recognition',
  );
  const [visibility, setVisibility] = useState<FeedbackVisibility>(
    initialValues?.visibility ?? 'manager_only',
  );
  const [body, setBody] = useState(initialValues?.body ?? '');
  const [errors, setErrors] = useState<{ employee?: string; body?: string }>(
    {},
  );
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid({
    focusOnMount: true,
  });

  const showEmployeePicker = employees !== undefined;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (showEmployeePicker && employeeId === '') {
      next.employee = 'Choose who this feedback is for.';
    }
    if (body.trim() === '') next.body = 'Feedback is required.';
    if (next.employee || next.body) {
      setErrors(next);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    onSubmit({ employeeId, category, visibility, body: body.trim() });
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className='max-w-[720px] space-y-5'
    >
      {showEmployeePicker ? (
        <Field label='Employee' required error={errors.employee}>
          {(control) => (
            <Select
              {...control}
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
            >
              {employees.length === 0 ? (
                <option value=''>No employees</option>
              ) : null}
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.display_name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : null}

      <div className='grid gap-5 sm:grid-cols-2'>
        <Field label='Category'>
          {(control) => (
            <Select
              {...control}
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as FeedbackCategory)
              }
            >
              {CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {FEEDBACK_CATEGORY_LABELS[value]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label='Visibility'>
          {(control) => (
            <Select
              {...control}
              value={visibility}
              onChange={(event) =>
                setVisibility(event.target.value as FeedbackVisibility)
              }
            >
              {VISIBILITIES.map((value) => (
                <option key={value} value={value}>
                  {FEEDBACK_VISIBILITY_LABELS[value]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Field label='Feedback' required error={errors.body}>
        {(control) => (
          <Textarea
            {...control}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            maxLength={8000}
          />
        )}
      </Field>

      <div className='flex items-center justify-end gap-2 border-t border-border pt-5'>
        <Button variant='secondary' onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type='submit' variant='primary' loading={isPending}>
          {isPending ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

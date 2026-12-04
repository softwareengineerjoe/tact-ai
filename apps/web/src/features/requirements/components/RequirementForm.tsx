import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { useFocusFirstInvalid } from '@/features/projects';
import {
  RequirementFormSchema,
  type RequirementFormValues,
} from '@/features/requirements/schemas';
import { SkillChipsInput } from './SkillChipsInput';

interface RequirementFormProps {
  initialValues?: RequirementFormValues;
  submitLabel: string;
  isPending?: boolean;
  onSubmit: (values: RequirementFormValues) => void;
  onCancel?: () => void;
}

const EMPTY: RequirementFormValues = {
  roleName: '',
  headcount: 1,
  allocationPercent: 100,
  description: '',
  requiredSkills: [],
  preferredSkills: [],
};

type FieldErrors = Partial<Record<keyof RequirementFormValues, string>>;

/**
 * Create or edit a role requirement. Number fields keep their raw text so a
 * cleared field is reported instead of silently becoming 0. Validates on
 * submit and focuses the first invalid field.
 */
export function RequirementForm({
  initialValues,
  submitLabel,
  isPending = false,
  onSubmit,
  onCancel,
}: RequirementFormProps) {
  const start = initialValues ?? EMPTY;
  const [roleName, setRoleName] = useState(start.roleName);
  const [headcount, setHeadcount] = useState(String(start.headcount));
  const [allocation, setAllocation] = useState(String(start.allocationPercent));
  const [description, setDescription] = useState(start.description ?? '');
  const [requiredSkills, setRequiredSkills] = useState(start.requiredSkills);
  const [preferredSkills, setPreferredSkills] = useState(start.preferredSkills);
  const [errors, setErrors] = useState<FieldErrors>({});
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid({
    focusOnMount: true,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = RequirementFormSchema.safeParse({
      roleName,
      // An empty box must not coerce to 0.
      headcount: headcount.trim() === '' ? Number.NaN : Number(headcount),
      allocationPercent:
        allocation.trim() === '' ? Number.NaN : Number(allocation),
      description,
      requiredSkills,
      preferredSkills,
    });
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof RequirementFormValues;
        nextErrors[key] ??= issue.message;
      }
      setErrors(nextErrors);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    onSubmit(result.data);
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className='max-w-[720px] space-y-5'
    >
      <Field label='Role name' required error={errors.roleName}>
        {(control) => (
          <Input
            {...control}
            value={roleName}
            onChange={(event) => setRoleName(event.target.value)}
          />
        )}
      </Field>

      <div className='grid gap-5 sm:grid-cols-2'>
        <Field label='Headcount' required error={errors.headcount}>
          {(control) => (
            <Input
              {...control}
              type='number'
              inputMode='numeric'
              value={headcount}
              onChange={(event) => setHeadcount(event.target.value)}
            />
          )}
        </Field>
        <Field
          label='Allocation (%)'
          required
          error={errors.allocationPercent}
          hint='Share of each person’s time this role needs.'
        >
          {(control) => (
            <Input
              {...control}
              type='number'
              inputMode='numeric'
              value={allocation}
              onChange={(event) => setAllocation(event.target.value)}
            />
          )}
        </Field>
      </div>

      <SkillChipsInput
        label='Required skills'
        skills={requiredSkills}
        onChange={setRequiredSkills}
      />

      <SkillChipsInput
        label='Preferred skills'
        skills={preferredSkills}
        onChange={setPreferredSkills}
      />

      <Field label='Description' optional error={errors.description}>
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </Field>

      <div className='flex items-center justify-end gap-2 border-t border-border pt-5'>
        {onCancel ? (
          <Button variant='secondary' onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
        ) : null}
        <Button type='submit' variant='primary' loading={isPending}>
          {isPending ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

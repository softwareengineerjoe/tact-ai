import { useId, useRef, useState } from 'react';

import { PlusIcon, XIcon } from '@/components/icons';
import { toast } from '@/components/shared/toastStore';
import { Button, Dialog, Field, Input, Select } from '@/components/ui';
import { useFocusFirstInvalid } from '@/features/projects/hooks/useFocusFirstInvalid';
import { useSetPersonSkills } from '@/features/people/api/usePersonMutations';
import { ProficiencyLevelSchema } from '@/features/people/schemas';
import { PROFICIENCY_LABEL } from '@/features/people/labels';
import { validateSkillRows, type RowErrors, type SkillRow as Row } from '@/features/people/validation';
import type {
  EmployeeSkill,
  ProficiencyLevel,
  SkillWrite,
} from '@/features/people/types';

let rowSeq = 0;
const newKey = () => `skill-${(rowSeq += 1)}`;

function toRows(skills: readonly EmployeeSkill[]): Row[] {
  return skills.map((s) => ({
    key: newKey(),
    name: s.skill_name,
    category: s.category,
    level: s.proficiency_level,
    years: s.years_of_experience == null ? '' : String(s.years_of_experience),
  }));
}

interface SkillsEditorDialogProps {
  open: boolean;
  onClose: () => void;
  employeeId: string;
  personName: string;
  skills: readonly EmployeeSkill[];
}

/** Full-list skills editor. Save replaces the person's skills (PUT). */
export function SkillsEditorDialog({
  open,
  onClose,
  employeeId,
  personName,
  skills,
}: SkillsEditorDialogProps) {
  const formId = useId();
  const save = useSetPersonSkills(employeeId);
  const close = () => {
    save.reset();
    onClose();
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      title='Manage skills'
      description={`Skills for ${personName}. Saving replaces the full list.`}
      dismissible={!save.isPending}
      className='sm:max-w-2xl'
      footer={
        <div className='flex justify-end gap-2'>
          <Button variant='secondary' onClick={close} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type='submit' form={formId} variant='primary' loading={save.isPending}>
            Save skills
          </Button>
        </div>
      }
    >
      <SkillsForm
        formId={formId}
        initial={skills}
        isPending={save.isPending}
        errorMessage={save.isError ? save.error.message : null}
        onSave={(payload) =>
          save.mutate(payload, {
            onSuccess: () => {
              toast.success(`Saved skills for ${personName}`);
              onClose();
            },
          })
        }
      />
    </Dialog>
  );
}

function SkillsForm({
  formId,
  initial,
  errorMessage,
  onSave,
}: {
  formId: string;
  initial: readonly EmployeeSkill[];
  isPending: boolean;
  errorMessage: string | null;
  onSave: (skills: SkillWrite[]) => void;
}) {
  const [rows, setRows] = useState<Row[]>(() => toRows(initial));
  const [errors, setErrors] = useState<Record<string, RowErrors>>({});
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid();
  const addRef = useRef<HTMLButtonElement>(null);

  const patch = (key: string, change: Partial<Row>) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...change } : r)));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: {} }));
  };

  const addRow = () => {
    const key = newKey();
    setRows((prev) => [
      ...prev,
      { key, name: '', category: null, level: 'intermediate', years: '' },
    ]);
    // Focus the new name field once it has rendered.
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
    const found = validateSkillRows(rows);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    onSave(
      rows.map((r) => ({
        skill_name: r.name.trim(),
        category: r.category,
        proficiency_level: r.level,
        years_of_experience: r.years.trim() === '' ? null : Number(r.years),
      })),
    );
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
          No skills yet. Add the first one.
        </p>
      ) : (
        <ul className='space-y-3'>
          {rows.map((row, index) => (
            <li
              key={row.key}
              data-row={row.key}
              className='rounded-lg border border-border bg-surface p-3'
            >
              <div className='grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3 sm:grid-cols-[1fr_9.5rem_5.5rem_auto] sm:items-start'>
                <Field label='Skill' error={errors[row.key]?.name} className='min-w-0'>
                  {(control) => (
                    <Input
                      {...control}
                      value={row.name}
                      maxLength={120}
                      autoComplete='off'
                      onChange={(event) => patch(row.key, { name: event.target.value })}
                    />
                  )}
                </Field>
                <Field label='Proficiency' className='min-w-0'>
                  {(control) => (
                    <Select
                      {...control}
                      value={row.level}
                      onChange={(event) =>
                        patch(row.key, { level: event.target.value as ProficiencyLevel })
                      }
                    >
                      {ProficiencyLevelSchema.options.map((level) => (
                        <option key={level} value={level}>
                          {PROFICIENCY_LABEL[level]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label='Years' error={errors[row.key]?.years} className='min-w-0'>
                  {(control) => (
                    <Input
                      {...control}
                      inputMode='numeric'
                      value={row.years}
                      onChange={(event) => patch(row.key, { years: event.target.value })}
                    />
                  )}
                </Field>
                {/* Phones: remove sits beside the skill name, saving a row. */}
                <div className='col-start-2 row-start-1 flex justify-end pt-[1.625rem] sm:col-start-auto sm:row-start-auto'>
                  <Button
                    variant='ghost'
                    iconOnly
                    icon={<XIcon aria-hidden className='h-4 w-4' />}
                    aria-label={`Remove ${row.name.trim() || `skill ${index + 1}`}`}
                    onClick={() => removeRow(row.key)}
                  />
                </div>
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
        Add skill
      </Button>
    </form>
  );
}

import { useEffect, useId, useState } from 'react';

import { AlertTriangleIcon } from '@/components/icons';
import { toast } from '@/components/shared/toastStore';
import { Button, Dialog, Field, Input, Select } from '@/components/ui';
import { useFocusFirstInvalid } from '@/features/projects/hooks/useFocusFirstInvalid';
import { usePeople } from '@/features/people/api/usePeople';
import {
  useCreatePerson,
  useUpdatePerson,
} from '@/features/people/api/usePersonMutations';
import { EmploymentStatusSchema, PersonFormSchema } from '@/features/people/schemas';
import type {
  Employee,
  EmploymentStatus,
  PersonFormValues,
} from '@/features/people/types';
import { STATUS_LABEL } from '@/features/people/labels';
import type { ApiError } from '@/services/httpClient';
import {
  nextEmployeeCode,
  timeZoneOptions,
  browserTimeZone,
} from './personFormUtils';

type FieldKey = keyof PersonFormValues;
type FieldErrors = Partial<Record<FieldKey, string>>;

interface PersonFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** Add a person, or edit `employee`. */
  mode: 'create' | 'edit';
  employee?: Employee;
  /** Called with the new person after a successful create. */
  onCreated?: (employee: Employee) => void;
  /** Edit mode: refetch the latest version after a 409. */
  onReload?: () => Promise<unknown> | void;
}

/**
 * Add / edit a person in a centred modal. Validates on submit, maps server
 * conflicts to the offending field, and sends the optimistic `version` on edit.
 */
export function PersonFormDialog(props: PersonFormDialogProps) {
  const { open, onClose, mode, employee, onCreated, onReload } = props;
  const formId = useId();
  const create = useCreatePerson();
  const update = useUpdatePerson(employee?.id ?? '');
  const pending = create.isPending || update.isPending;
  const [conflict, setConflict] = useState(false);
  const [reloading, setReloading] = useState(false);
  // A reload bumps the key so the form re-initialises from the fresh record.
  const [reloadCount, setReloadCount] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});

  const people = usePeople({ pageSize: 100 }, { enabled: open });
  const known = people.data?.items ?? [];

  const handleSave = (values: PersonFormValues) => {
    setFormError(null);
    setServerErrors({});
    const body = {
      display_name: values.display_name,
      job_title: values.job_title || null,
      department: values.department || null,
      primary_role: values.primary_role || null,
      time_zone: values.time_zone || null,
      employment_status: values.employment_status,
    };
    if (mode === 'create') {
      create.mutate(
        { ...body, email: values.email, employee_code: values.employee_code },
        {
          onSuccess: (created) => {
            toast.success(`Added ${created.display_name}`);
            onClose();
            onCreated?.(created);
          },
          onError: (error) => {
            if (error.status === 409 || error.status === 422) {
              const message = error.message;
              if (/email/i.test(message)) {
                setServerErrors({
                  email: 'A person with this email already exists.',
                });
                return;
              }
              if (/employee id|employee_code/i.test(message)) {
                setServerErrors({
                  employee_code: 'A person with this employee ID already exists.',
                });
                return;
              }
            }
            setFormError(errorMessage(error));
          },
        },
      );
      return;
    }
    if (!employee) return;
    update.mutate(
      { ...body, version: employee.version },
      {
        onSuccess: (saved) => {
          toast.success(`Saved changes to ${saved.display_name}`);
          onClose();
        },
        onError: (error) => {
          if (error.status === 409) {
            setConflict(true);
            return;
          }
          setFormError(errorMessage(error));
        },
      },
    );
  };

  const handleReload = async () => {
    setReloading(true);
    try {
      await onReload?.();
      setConflict(false);
      setFormError(null);
      setReloadCount((n) => n + 1);
    } finally {
      setReloading(false);
    }
  };

  const close = () => {
    create.reset();
    update.reset();
    setConflict(false);
    setFormError(null);
    setServerErrors({});
    onClose();
  };

  const title = mode === 'create' ? 'Add person' : 'Edit details';
  return (
    <Dialog
      open={open}
      onClose={close}
      title={title}
      description={
        mode === 'create'
          ? 'Add someone to the directory so they can be staffed on projects.'
          : undefined
      }
      dismissible={!pending}
      className='max-w-xl'
      footer={
        <div className='flex justify-end gap-2'>
          <Button variant='secondary' onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button type='submit' form={formId} variant='primary' loading={pending}>
            {mode === 'create' ? 'Add person' : 'Save changes'}
          </Button>
        </div>
      }
    >
      <PersonForm
        key={`${employee?.version ?? 'new'}-${reloadCount}`}
        formId={formId}
        mode={mode}
        employee={employee}
        roles={uniqueSorted(known.map((p) => p.primary_role))}
        suggestedCode={
          mode === 'create' ? nextEmployeeCode(known.map((p) => p.employee_code)) : ''
        }
        serverErrors={serverErrors}
        onClearServerError={(key) =>
          setServerErrors((prev) => ({ ...prev, [key]: undefined }))
        }
        onSubmit={handleSave}
        banner={
          conflict ? (
            <div
              role='alert'
              className='flex flex-wrap items-center justify-between gap-3 rounded-md border border-danger/30 bg-danger-subtle p-3 text-body text-fg'
            >
              <span className='flex items-start gap-2'>
                <AlertTriangleIcon aria-hidden className='mt-0.5 h-4 w-4 shrink-0 text-danger' />
                Someone else changed this person. Reload to see the latest.
              </span>
              <Button size='sm' variant='secondary' loading={reloading} onClick={() => void handleReload()}>
                Reload
              </Button>
            </div>
          ) : formError ? (
            <div
              role='alert'
              className='flex items-start gap-2 rounded-md border border-danger/30 bg-danger-subtle p-3 text-body text-fg'
            >
              <AlertTriangleIcon aria-hidden className='mt-0.5 h-4 w-4 shrink-0 text-danger' />
              {formError}
            </div>
          ) : null
        }
      />
    </Dialog>
  );
}

function errorMessage(error: ApiError): string {
  return error.status === 403
    ? "You don't have access to manage people."
    : error.message || 'Something went wrong. Try again.';
}

function uniqueSorted(values: (string | null)[]): string[] {
  return [...new Set(values.filter((v): v is string => !!v))].sort((a, b) =>
    a.localeCompare(b),
  );
}

interface PersonFormProps {
  formId: string;
  mode: 'create' | 'edit';
  employee?: Employee;
  roles: string[];
  suggestedCode: string;
  serverErrors: FieldErrors;
  onClearServerError: (key: FieldKey) => void;
  onSubmit: (values: PersonFormValues) => void;
  banner: React.ReactNode;
}

function PersonForm({
  formId,
  mode,
  employee,
  roles,
  suggestedCode,
  serverErrors,
  onClearServerError,
  onSubmit,
  banner,
}: PersonFormProps) {
  const [values, setValues] = useState<PersonFormValues>({
    display_name: employee?.display_name ?? '',
    email: employee?.email ?? '',
    employee_code: employee?.employee_code ?? '',
    job_title: employee?.job_title ?? '',
    department: employee?.department ?? '',
    primary_role: employee?.primary_role ?? '',
    time_zone: employee?.time_zone ?? browserTimeZone(),
    employment_status: employee?.employment_status ?? 'active',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  // The suggestion arrives after the people list loads; it applies until the user types an ID.
  const [codeEdited, setCodeEdited] = useState(false);
  const { formRef, focusFirstInvalid } = useFocusFirstInvalid();
  const rolesListId = useId();
  const editing = mode === 'edit';
  const code = codeEdited || editing ? values.employee_code : suggestedCode;

  // A server-side conflict counts as an invalid field: focus it.
  const shown: FieldErrors = { ...errors, ...stripUndefined(serverErrors) };
  const serverKey = Object.keys(stripUndefined(serverErrors)).join();
  useEffect(() => {
    // A server-side conflict counts as an invalid field: focus it.
    if (serverKey) focusFirstInvalid();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverKey]);

  const update = <K extends FieldKey>(key: K, value: PersonFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (serverErrors[key]) onClearServerError(key);
    if (key === 'employee_code') setCodeEdited(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const submitted = { ...values, employee_code: code };
    const result = PersonFormSchema.safeParse(submitted);
    if (!result.success) {
      const next: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as FieldKey;
        next[key] ??= issue.message;
      }
      // Fixed fields in edit mode are not editable, so never block on them.
      if (editing) {
        delete next.email;
        delete next.employee_code;
      }
      if (Object.keys(next).length > 0) {
        setErrors(next);
        focusFirstInvalid();
        return;
      }
    }
    setErrors({});
    onSubmit(result.success ? result.data : submitted);
  };

  const zones = timeZoneOptions(values.time_zone);

  return (
    <form
      id={formId}
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className='space-y-4'
    >
      {banner}
      <Field label='Full name' required error={shown.display_name}>
        {(control) => (
          <Input
            {...control}
            value={values.display_name}
            maxLength={200}
            autoComplete='off'
            onChange={(event) => update('display_name', event.target.value)}
          />
        )}
      </Field>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field
          label='Work email'
          required={!editing}
          error={shown.email}
          hint={editing ? 'The email cannot be changed here.' : undefined}
        >
          {(control) => (
            <Input
              {...control}
              type='email'
              autoComplete='off'
              value={values.email}
              readOnly={editing}
              onChange={(event) => update('email', event.target.value)}
            />
          )}
        </Field>
        <Field
          label='Employee ID'
          required={!editing}
          error={shown.employee_code}
          hint={editing ? 'The ID cannot be changed here.' : 'For example EMP-1042.'}
        >
          {(control) => (
            <Input
              {...control}
              autoComplete='off'
              value={code}
              readOnly={editing}
              maxLength={40}
              onChange={(event) => update('employee_code', event.target.value)}
            />
          )}
        </Field>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field label='Job title' optional>
          {(control) => (
            <Input
              {...control}
              value={values.job_title}
              onChange={(event) => update('job_title', event.target.value)}
            />
          )}
        </Field>
        <Field label='Department' optional>
          {(control) => (
            <Input
              {...control}
              value={values.department}
              onChange={(event) => update('department', event.target.value)}
            />
          )}
        </Field>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field label='Primary role' optional>
          {(control) => (
            <>
              <Input
                {...control}
                list={rolesListId}
                value={values.primary_role}
                onChange={(event) => update('primary_role', event.target.value)}
              />
              <datalist id={rolesListId}>
                {roles.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field label='Time zone'>
          {(control) => (
            <Select
              {...control}
              value={values.time_zone}
              onChange={(event) => update('time_zone', event.target.value)}
            >
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replace(/_/g, ' ')}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Field
        label='Status'
        hint='To take someone off staffing, set them to Inactive. People are not deleted.'
        className='sm:max-w-xs'
      >
        {(control) => (
          <Select
            {...control}
            value={values.employment_status}
            onChange={(event) =>
              update('employment_status', event.target.value as EmploymentStatus)
            }
          >
            {EmploymentStatusSchema.options.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </form>
  );
}

function stripUndefined(errors: FieldErrors): FieldErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([, v]) => v),
  ) as FieldErrors;
}

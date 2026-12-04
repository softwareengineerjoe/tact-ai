import {
  useId,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

import {
  AlertTriangleIcon,
  ChevronDownIcon,
  SearchIcon,
} from '@/components/icons';
import { cn } from '@/utils/cn';

const CONTROL =
  'w-full rounded-md border bg-surface text-body text-fg placeholder:text-fg-subtle shadow-xs transition-colors hover:border-fg-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-subtle disabled:shadow-none disabled:hover:border-border-strong';

function controlClasses(invalid: boolean | undefined, extra?: string): string {
  return cn(
    CONTROL,
    invalid ? 'border-danger hover:border-danger' : 'border-border-strong',
    extra,
  );
}

/** Visible label. `required` adds a visible asterisk plus sr-only text. */
export function Label({
  required,
  optional,
  className,
  children,
  ...rest
}: LabelHTMLAttributes<HTMLLabelElement> & {
  required?: boolean;
  /** Shows a muted "(optional)" marker. */
  optional?: boolean;
}) {
  return (
    <label {...rest} className={cn('mb-1.5 block text-label text-fg', className)}>
      {children}
      {required ? (
        <>
          <span aria-hidden className='ml-0.5 text-danger'>
            *
          </span>
          <span className='sr-only'> (required)</span>
        </>
      ) : null}
      {optional ? (
        <span className='ml-1 font-normal text-fg-muted'>(optional)</span>
      ) : null}
    </label>
  );
}

/** Error helper text with an icon (never colour alone). Pair via aria-describedby. */
export function FieldError({
  id,
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      id={id}
      className={cn('mt-1.5 flex items-start gap-1.5 text-caption text-danger', className)}
    >
      <AlertTriangleIcon aria-hidden className='mt-px h-4 w-4' />
      <span>{children}</span>
    </p>
  );
}

interface ControlA11y {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  required?: boolean;
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
  /** Pass the received props to Input / Textarea / Select. */
  children: (control: ControlA11y) => ReactNode;
}

/**
 * Label + control + hint + error with all ids wired through `useId`:
 *
 *   <Field label='Name' required error={errors.name}>
 *     {(control) => <Input {...control} value={...} onChange={...} />}
 *   </Field>
 */
export function Field({
  label,
  error,
  hint,
  required,
  optional,
  className,
  children,
}: FieldProps) {
  const uid = useId();
  const id = `${uid}-control`;
  const hintId = hint ? `${uid}-hint` : undefined;
  const errorId = error ? `${uid}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <Label htmlFor={id} required={required} optional={optional && !required}>
        {label}
      </Label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required: required || undefined,
      })}
      {hint ? (
        <p id={hintId} className='mt-1.5 text-caption text-fg-muted'>
          {hint}
        </p>
      ) : null}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  /** Leading magnifier icon (search variant). */
  search?: boolean;
  ref?: Ref<HTMLInputElement>;
};

/** Text input, 40px tall. Give it an id via `Field` or a `<Label htmlFor>`. */
export function Input({ invalid, search, className, ...rest }: InputProps) {
  const input = (
    <input
      {...rest}
      aria-invalid={invalid || rest['aria-invalid'] || undefined}
      className={controlClasses(invalid, cn('h-10 px-3', search && 'pl-9', className))}
    />
  );
  if (!search) return input;
  return (
    <div className='relative'>
      <SearchIcon
        aria-hidden
        className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted'
      />
      {input}
    </div>
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
};

/** Multi-line input, min height 96px. */
export function Textarea({ invalid, className, ...rest }: TextareaProps) {
  return (
    <textarea
      {...rest}
      aria-invalid={invalid || rest['aria-invalid'] || undefined}
      className={controlClasses(invalid, cn('min-h-24 px-3 py-2', className))}
    />
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
  /** Class for the wrapper (width etc.). */
  wrapperClassName?: string;
  ref?: Ref<HTMLSelectElement>;
};

/** Native select with a custom chevron. Pass `<option>` children. */
export function Select({
  invalid,
  className,
  wrapperClassName,
  children,
  ...rest
}: SelectProps) {
  return (
    <div className={cn('relative', wrapperClassName)}>
      <select
        {...rest}
        aria-invalid={invalid || rest['aria-invalid'] || undefined}
        className={controlClasses(invalid, cn('h-10 appearance-none pl-3 pr-9', className))}
      >
        {children}
      </select>
      <ChevronDownIcon
        aria-hidden
        className='pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted'
      />
    </div>
  );
}

import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

import { Spinner } from './Spinner';
import {
  buttonClasses,
  type ButtonSize,
  type ButtonVariant,
} from './buttonClasses';

type CommonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner in place of the leading icon and disables the button. */
  loading?: boolean;
  /** Leading 16px icon (decorative). */
  icon?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

export type ButtonProps = CommonProps &
  (
    | { iconOnly?: false; children: ReactNode }
    | {
        /** Square button showing only `icon`. Requires an accessible name. */
        iconOnly: true;
        'aria-label': string;
        children?: never;
      }
  );

/**
 * The only button primitive. At most one `primary` per view; card-level actions
 * are `secondary` or `ghost`. Defaults to `type='button'`.
 */
export function Button(props: ButtonProps) {
  const {
    variant = 'secondary',
    size = 'md',
    loading = false,
    icon,
    iconOnly = false,
    className,
    disabled,
    type = 'button',
    children,
    ...rest
  } = props;
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, iconOnly, className })}
    >
      {loading ? <Spinner /> : icon}
      {iconOnly ? null : children}
    </button>
  );
}

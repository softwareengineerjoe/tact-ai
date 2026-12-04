import { useEffect, useRef, useState } from 'react';

/**
 * Validate-on-submit helper: call `focusFirstInvalid()` right after setting
 * errors and the first control marked `aria-invalid="true"` receives focus once
 * the errors have rendered. With `focusOnMount` the first field is focused when
 * the form appears (inline forms).
 */
export function useFocusFirstInvalid(options: { focusOnMount?: boolean } = {}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [attempt, setAttempt] = useState(0);
  const { focusOnMount = false } = options;

  // Inline forms open in place of their trigger: put focus on the first field.
  useEffect(() => {
    if (!focusOnMount) return;
    formRef.current
      ?.querySelector<HTMLElement>('input, select, textarea')
      ?.focus();
  }, [focusOnMount]);

  useEffect(() => {
    if (attempt === 0) return;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [attempt]);

  return { formRef, focusFirstInvalid: () => setAttempt((n) => n + 1) };
}

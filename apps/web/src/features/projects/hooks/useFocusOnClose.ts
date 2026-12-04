import { useEffect, useRef } from 'react';

/**
 * Returns a ref for the element that opened an inline form. When `open` flips
 * from true to false, focus goes back to that element.
 */
export function useFocusOnClose<T extends HTMLElement>(open: boolean) {
  const triggerRef = useRef<T>(null);
  const wasOpen = useRef(open);

  useEffect(() => {
    if (wasOpen.current && !open) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return triggerRef;
}

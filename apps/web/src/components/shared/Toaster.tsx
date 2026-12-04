import { useEffect, useRef, useSyncExternalStore } from 'react';

import { AlertTriangleIcon, CheckIcon, XIcon } from '@/components/icons';
import { cn } from '@/utils/cn';
import { dismissToast, getToasts, subscribeToasts, type ToastTone } from './toastStore';

const ICON_TONE: Record<ToastTone, string> = {
  success: 'text-accent-mint',
  warning: 'text-warning-solid',
  error: 'text-danger-subtle',
};

/**
 * Global toast viewport. Mount once in the app shell. The container is not a
 * live region: each toast carries its own role (alert for errors, status
 * otherwise) so it is announced once.
 */
export function Toaster() {
  const items = useSyncExternalStore(subscribeToasts, getToasts);
  const ref = useRef<HTMLDivElement>(null);

  // A manual popover lives in the top layer, so toasts stay visible above an
  // open Dialog/drawer. Re-showing it on change keeps it above newer dialogs.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.showPopover !== 'function') return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (items.length > 0) el.showPopover();
  }, [items]);

  return (
    <div
      ref={ref}
      popover='manual'
      className='pointer-events-none fixed inset-x-4 bottom-4 top-auto m-0 flex h-auto w-auto flex-col items-center gap-2 overflow-visible border-0 bg-transparent p-0 sm:left-auto sm:w-96 sm:items-end'
    >
      {items.map((item) => (
        <div
          key={item.id}
          role={item.tone === 'error' ? 'alert' : 'status'}
          className='pointer-events-auto flex w-full items-start gap-3 rounded-lg bg-fg px-4 py-3 text-body text-white shadow-lg'
        >
          {item.tone === 'success' ? (
            <CheckIcon className={cn('mt-0.5 h-4 w-4', ICON_TONE.success)} />
          ) : (
            <AlertTriangleIcon className={cn('mt-0.5 h-4 w-4', ICON_TONE[item.tone])} />
          )}
          <span className='min-w-0 flex-1 break-words'>{item.message}</span>
          {item.tone === 'error' ? (
            <button
              type='button'
              aria-label='Dismiss notification'
              onClick={() => dismissToast(item.id)}
              className='-mr-1 -mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white'
            >
              <XIcon className='h-4 w-4' />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

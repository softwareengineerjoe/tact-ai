import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { XIcon } from '@/components/icons';
import { cn } from '@/utils/cn';

import { Button } from './Button';

export interface DialogProps {
  open: boolean;
  /** Called on Escape, backdrop click or the close button (unless `dismissible` is false). */
  onClose: () => void;
  /** Accessible name and visible heading. */
  title: ReactNode;
  /** Optional supporting text, wired to aria-describedby. */
  description?: ReactNode;
  /** `modal` is centred; `drawer` slides in from the right (full screen below sm). */
  variant?: 'modal' | 'drawer';
  /** Extra controls in the header, left of the close button (drawer/modal). */
  headerActions?: ReactNode;
  /** Sticky footer (actions). */
  footer?: ReactNode;
  /** Element to focus on open instead of the browser default (first focusable). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Set false while a request is pending to block Escape/backdrop/close. Default true. */
  dismissible?: boolean;
  /** Extra classes for the scrolling body. */
  bodyClassName?: string;
  /** Extra classes for the <dialog> element (width overrides). */
  className?: string;
  children?: ReactNode;
}

let scrollLocks = 0;

function lockScroll(): () => void {
  if (scrollLocks === 0) document.body.style.overflow = 'hidden';
  scrollLocks += 1;
  return () => {
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) document.body.style.overflow = '';
  };
}

/**
 * Modal dialog / right drawer on the native `<dialog>` + `showModal()`: top
 * layer (no z-index fights), page inert, Escape, focus restored to the opener.
 * Render it always and toggle `open`; content mounts only while open.
 *
 *   <Dialog open={open} onClose={close} title='Archive project?' footer={...}>
 *     ...
 *   </Dialog>
 */
export function Dialog(props: DialogProps) {
  return props.open ? <DialogShell {...props} /> : null;
}

function DialogShell({
  onClose,
  title,
  description,
  variant = 'modal',
  headerActions,
  footer,
  initialFocusRef,
  dismissible = true,
  bodyClassName,
  className,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const drawer = variant === 'drawer';

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    initialFocusRef?.current?.focus();
    const unlock = lockScroll();
    return () => {
      unlock();
      if (dialog.open) dialog.close();
      if (opener && opener.isConnected) opener.focus();
    };
    // Focus handling runs once per open; ref identity is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestClose = () => {
    if (dismissible) onClose();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      requestClose();
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        // The dialog has no padding, so a click whose target is the dialog
        // itself landed on the backdrop.
        if (event.target === event.currentTarget) requestClose();
      }}
      className={cn(
        'overflow-hidden border-0 bg-surface p-0 text-fg-body shadow-lg backdrop:bg-overlay/50 open:flex open:flex-col',
        // Margins are `!important`: the dialog often renders inside a `space-y-*` parent,
        // whose `> * + *` margin-top would otherwise pin the modal to the top of the screen.
        // `cn` does not dedupe classes, so the variants never share conflicting utilities.
        drawer
          ? 'tact-drawer fixed inset-y-0 left-auto right-0 !m-0 h-full max-h-full w-full max-w-none sm:max-w-[30rem]'
          : 'tact-dialog fixed inset-0 !m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md rounded-xl',
        className,
      )}
    >
      <header
        className={cn(
          'flex items-start justify-between gap-4 border-border',
          drawer
            ? cn('min-h-16 shrink-0 border-b px-6 py-3', !description && 'items-center')
            : 'px-6 pt-6',
        )}
      >
        <div className='min-w-0'>
          <h2 id={titleId} className={drawer ? 'text-h3 text-fg' : 'text-h2 text-fg'}>
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className='mt-1 text-body text-fg-muted'>
              {description}
            </p>
          ) : null}
        </div>
        {headerActions || drawer || dismissible ? (
          <div className='-mr-2 flex shrink-0 items-center gap-1'>
            {headerActions}
            {drawer || dismissible ? (
              <Button
                iconOnly
                variant='ghost'
                aria-label='Close'
                icon={<XIcon className='h-5 w-5' />}
                onClick={requestClose}
                disabled={!dismissible}
                className='shrink-0'
              />
            ) : null}
          </div>
        ) : null}
      </header>
      <div
        className={cn(
          'min-h-0 flex-1 overflow-y-auto px-6',
          drawer ? 'py-6' : 'py-4',
          bodyClassName,
        )}
      >
        {children}
      </div>
      {footer ? (
        <footer
          className={cn(
            'flex shrink-0 flex-wrap justify-end gap-2 border-t border-border px-6 py-4',
          )}
        >
          {footer}
        </footer>
      ) : null}
    </dialog>
  );
}

import { useRef } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  isPending?: boolean;
  /** Which button receives focus on open. Default `confirm`; use `cancel` for low-stakes exits. */
  initialFocus?: 'confirm' | 'cancel';
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmation dialog for destructive / high-impact actions (MASTER 8.4,
 * FRONTEND_STANDARDS §13A). Built on the shared native-`<dialog>` primitive:
 * Escape closes (blocked while pending), focus starts on the confirm button
 * (or cancel, via `initialFocus`) and returns to the opener on close.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  isPending = false,
  initialFocus = 'confirm',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      dismissible={!isPending}
      initialFocusRef={initialFocus === 'cancel' ? cancelRef : confirmRef}
      bodyClassName='py-0'
      footer={
        <>
          <Button
            ref={cancelRef}
            variant='secondary'
            onClick={onCancel}
            disabled={isPending}
          >
            {cancelLabel}
          </Button>
          <Button
            ref={confirmRef}
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={isPending}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

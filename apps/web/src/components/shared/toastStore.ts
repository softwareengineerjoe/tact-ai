export type ToastTone = 'success' | 'error' | 'warning';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

type Listener = () => void;

const listeners = new Set<Listener>();
let toasts: ToastItem[] = [];

/** Success and warning toasts clear themselves; errors stay until dismissed. */
const AUTO_DISMISS_MS: Record<ToastTone, number | null> = {
  success: 4000,
  warning: 8000,
  error: null,
};

function emit(): void {
  for (const listener of listeners) listener();
}

export function dismissToast(id: string): void {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

function push(message: string, tone: ToastTone): void {
  const id = crypto.randomUUID();
  toasts = [...toasts, { id, message, tone }];
  emit();
  const ms = AUTO_DISMISS_MS[tone];
  if (ms !== null) window.setTimeout(() => dismissToast(id), ms);
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToasts(): ToastItem[] {
  return toasts;
}

/** Fire-and-forget toast API used by mutations (FRONTEND_STANDARDS 13A). */
export const toast = {
  success: (message: string) => push(message, 'success'),
  error: (message: string) => push(message, 'error'),
  warning: (message: string) => push(message, 'warning'),
};

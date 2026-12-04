import { cn } from '@/utils/cn';

export type CardAccentTone = 'danger' | 'warning' | 'success' | 'info' | 'primary';

const ACCENT: Record<CardAccentTone, string> = {
  danger: 'border-l-[3px] border-l-danger',
  warning: 'border-l-[3px] border-l-warning-solid',
  success: 'border-l-[3px] border-l-success',
  info: 'border-l-[3px] border-l-info',
  primary: 'border-l-[3px] border-l-primary',
};

/**
 * Left-edge accent for cards that need attention (blocked, overdue, urgent).
 * Pass the result in `cardClasses({ className })`. Always pair with text or an
 * icon that states the reason; the edge alone is not enough.
 */
export function cardAccent(tone: CardAccentTone | null | undefined): string {
  return cn(tone && ACCENT[tone]);
}

/** Ring for the card currently shown elsewhere (e.g. open in a drawer). */
export const CARD_OPEN_RING = 'ring-2 ring-primary';

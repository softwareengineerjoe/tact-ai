import { AlertTriangleIcon, CalendarIcon } from '@/components/icons';
import { formatDateShort } from '@/utils/formatDate';

import { MetaItem } from './MetaRow';

const DAY_MS = 86_400_000;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** "Due today" / "Due tomorrow" / "Due Dec 1" / "Overdue · Dec 1". */
function dueDateWords(date: string | Date, overdue: boolean, now: Date = new Date()): string {
  const target = new Date(date);
  const short = formatDateShort(target, now);
  if (overdue) return `Overdue · ${short}`;
  const days = Math.round((startOfDay(target) - startOfDay(now)) / DAY_MS);
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due ${short}`;
}

/**
 * Due-date chip for a `MetaRow`: calendar icon + "Nov 1"; when `overdue` it
 * turns danger with a warning icon and announces "Overdue, due".
 * With `words` the visible text spells it out ("Due Dec 1", "Overdue · Dec 1",
 * "Due today"). Renders nothing without a date. The caller decides what overdue means.
 */
export function DueDate({
  date,
  overdue = false,
  words = false,
}: {
  date: string | Date | null | undefined;
  overdue?: boolean;
  words?: boolean;
}) {
  if (!date) return null;
  return (
    <MetaItem
      danger={overdue}
      label={words ? undefined : overdue ? 'Overdue, due' : 'Due'}
      icon={overdue ? <AlertTriangleIcon /> : <CalendarIcon />}
    >
      {words ? dueDateWords(date, overdue) : formatDateShort(date)}
    </MetaItem>
  );
}

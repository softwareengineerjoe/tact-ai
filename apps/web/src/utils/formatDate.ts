/**
 * One date format family for the whole app (B-23). Always en-US so output is
 * identical on every machine and in tests.
 *
 *  - formatDateShort : "Nov 1" (dense cards; adds the year when not current)
 *  - formatDate      : "Nov 1, 2026"
 *  - formatDateTime  : "Nov 1, 2026 · 2:43 PM"
 *  - formatDateRange : "Oct 1 – Dec 31, 2026"
 *
 * Date-only strings ("2026-11-01") are treated as local calendar dates so they
 * never shift a day across time zones. Invalid input returns "".
 */
export type DateInput = string | Date | null | undefined;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function toDate(input: DateInput): Date | null {
  if (input == null || input === '') return null;
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input;
  const match = DATE_ONLY.exec(input);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(input);
  return Number.isNaN(date.getTime()) ? null : date;
}

function monthDay(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

/** "Nov 1"; the year is appended when it is not `now`'s year. */
export function formatDateShort(input: DateInput, now: Date = new Date()): string {
  const date = toDate(input);
  if (!date) return '';
  return date.getFullYear() === now.getFullYear()
    ? monthDay(date)
    : `${monthDay(date)}, ${date.getFullYear()}`;
}

/** "Nov 1, 2026". */
export function formatDate(input: DateInput): string {
  const date = toDate(input);
  return date ? `${monthDay(date)}, ${date.getFullYear()}` : '';
}

/** "Nov 1, 2026 · 2:43 PM" (local time). */
export function formatDateTime(input: DateInput): string {
  const date = toDate(input);
  if (!date) return '';
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${formatDate(date)} · ${hour12}:${minutes} ${suffix}`;
}

/** "Oct 1 – Dec 31, 2026"; repeats the year only when the years differ. */
export function formatDateRange(start: DateInput, end: DateInput): string {
  const from = toDate(start);
  const to = toDate(end);
  if (!from || !to) return formatDate(from ?? to);
  if (from.getFullYear() === to.getFullYear()) {
    return `${monthDay(from)} – ${monthDay(to)}, ${to.getFullYear()}`;
  }
  return `${formatDate(from)} – ${formatDate(to)}`;
}

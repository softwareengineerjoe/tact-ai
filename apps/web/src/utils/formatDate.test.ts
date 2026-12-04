import { describe, expect, it } from 'vitest';

import {
  formatDate,
  formatDateRange,
  formatDateShort,
  formatDateTime,
} from './formatDate';

const NOW = new Date(2026, 11, 4);

describe('formatDate helpers', () => {
  it('formats full dates', () => {
    expect(formatDate('2026-11-01')).toBe('Nov 1, 2026');
  });

  it('does not shift date-only strings across time zones', () => {
    expect(formatDate('2026-01-01')).toBe('Jan 1, 2026');
  });

  it('omits the year in short form for the current year only', () => {
    expect(formatDateShort('2026-11-01', NOW)).toBe('Nov 1');
    expect(formatDateShort('2025-11-01', NOW)).toBe('Nov 1, 2025');
  });

  it('formats timestamps with a 12-hour clock', () => {
    expect(formatDateTime(new Date(2026, 10, 1, 14, 43))).toBe(
      'Nov 1, 2026 · 2:43 PM',
    );
    expect(formatDateTime(new Date(2026, 10, 1, 0, 5))).toBe(
      'Nov 1, 2026 · 12:05 AM',
    );
  });

  it('formats ranges, repeating the year only when needed', () => {
    expect(formatDateRange('2026-10-01', '2026-12-31')).toBe(
      'Oct 1 – Dec 31, 2026',
    );
    expect(formatDateRange('2026-10-01', '2027-01-31')).toBe(
      'Oct 1, 2026 – Jan 31, 2027',
    );
  });

  it('returns an empty string for missing or invalid input', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate('nope')).toBe('');
    expect(formatDateTime(undefined)).toBe('');
  });
});

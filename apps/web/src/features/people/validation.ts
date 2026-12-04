import type { AvailabilityStatus, ProficiencyLevel } from './types';
import { formatDate } from '@/utils/formatDate';

export interface SkillRow {
  key: string;
  name: string;
  category: string | null;
  level: ProficiencyLevel;
  years: string;
}

export interface RowErrors {
  name?: string;
  years?: string;
}

/** Validates the list; returns errors keyed by row key. Pure and exported for tests. */
export function validateSkillRows(rows: readonly SkillRow[]): Record<string, RowErrors> {
  const errors: Record<string, RowErrors> = {};
  const seen = new Set<string>();
  for (const row of rows) {
    const name = row.name.trim();
    if (!name) {
      errors[row.key] = { name: 'Enter a skill name, or remove this row.' };
    } else if (seen.has(name.toLowerCase())) {
      errors[row.key] = { name: `${name} is already listed. Remove the duplicate.` };
    }
    seen.add(name.toLowerCase());
    if (row.years.trim() !== '' && !/^\d{1,2}$/.test(row.years.trim())) {
      errors[row.key] = {
        ...errors[row.key],
        years: 'Enter whole years, 0 to 99.',
      };
    }
  }
  return errors;
}

export interface PeriodRow {
  key: string;
  start: string;
  end: string;
  status: AvailabilityStatus;
  capacity: string;
  note: string;
  dataSource: string | null;
  // Original timestamps, reused when the day is unchanged so untouched rows round-trip.
  origStart?: string;
  origEnd?: string;
}

export interface PeriodErrors {
  start?: string;
  end?: string;
  capacity?: string;
}

/** Validates dates, capacity and overlaps. Pure and exported for tests. */
export function validatePeriodRows(rows: readonly PeriodRow[]): Record<string, PeriodErrors> {
  const errors: Record<string, PeriodErrors> = {};
  const set = (key: string, change: PeriodErrors) => {
    errors[key] = { ...errors[key], ...change };
  };
  for (const row of rows) {
    if (!row.start) set(row.key, { start: 'Choose a start date.' });
    if (!row.end) set(row.key, { end: 'Choose an end date.' });
    if (row.start && row.end && row.end < row.start) {
      set(row.key, { end: 'End date must be on or after the start date.' });
    }
    const cap = row.capacity.trim();
    if (!/^\d{1,3}$/.test(cap) || Number(cap) > 100) {
      set(row.key, { capacity: 'Enter a whole number from 0 to 100.' });
    }
  }
  const valid = rows
    .filter((r) => r.start && r.end && r.end >= r.start)
    .sort((a, b) => a.start.localeCompare(b.start));
  for (let i = 1; i < valid.length; i += 1) {
    const prev = valid[i - 1];
    const cur = valid[i];
    if (!prev || !cur) continue;
    if (cur.start <= prev.end) {
      set(cur.key, {
        start: `Overlaps the period ending ${formatDate(prev.end)}. Change the dates so periods do not overlap.`,
      });
    }
  }
  return errors;
}


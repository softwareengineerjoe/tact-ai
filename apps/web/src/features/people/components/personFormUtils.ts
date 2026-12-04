const COMMON_ZONES = [
  'UTC',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Manila',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** Short list of common zones, plus the selected value when it is not listed. */
export function timeZoneOptions(selected: string): string[] {
  return selected && !COMMON_ZONES.includes(selected)
    ? [selected, ...COMMON_ZONES]
    : COMMON_ZONES;
}

/** Next "EMP-n" after the highest existing code, or '' when none follow that pattern. */
export function nextEmployeeCode(codes: readonly string[]): string {
  let highest = -1;
  for (const code of codes) {
    const match = /^EMP-(\d+)$/i.exec(code.trim());
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return highest < 0 ? '' : `EMP-${highest + 1}`;
}

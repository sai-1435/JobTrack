const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_TIMESTAMP_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|([+-])(\d{2}):(\d{2}))$/i;
const UTC_MIDNIGHT_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T00:00:00(?:\.0+)?(?:Z|[+-]00:00)$/i;

const isValidCalendarParts = (year, month, day) => {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
};

const parseStrictDateString = (raw) => {
  const trimmed = raw.trim();
  const dateOnlyMatch = trimmed.match(DATE_ONLY_REGEX);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    if (!isValidCalendarParts(year, month, day)) return null;
    return {
      kind: 'date-only',
      dateOnly: trimmed,
      date: new Date(Date.UTC(year, month - 1, day)),
      isUtcMidnight: true,
    };
  }

  const isoMatch = trimmed.match(ISO_TIMESTAMP_REGEX);
  if (!isoMatch) return null;

  const year = Number(isoMatch[1]);
  const month = Number(isoMatch[2]);
  const day = Number(isoMatch[3]);
  const hour = Number(isoMatch[4]);
  const minute = Number(isoMatch[5]);
  const second = Number(isoMatch[6]);

  if (!isValidCalendarParts(year, month, day)) return null;
  if (hour > 23 || minute > 59 || second > 59) return null;

  if (isoMatch[8].toUpperCase() !== 'Z') {
    const tzHour = Number(isoMatch[10]);
    const tzMinute = Number(isoMatch[11]);
    if (tzHour > 23 || tzMinute > 59) return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;

  return {
    kind: 'iso-timestamp',
    date: parsed,
    isUtcMidnight: UTC_MIDNIGHT_REGEX.test(trimmed),
  };
};

/**
 * Formats a stored date or timestamp for display without shifting calendar dates.
 * Date-only values (YYYY-MM-DD), UTC-midnight ISO strings, or calls with { utc: true }
 * are formatted in UTC. Non-midnight timestamps format in local time by default.
 */
export const formatDate = (value, { utc } = {}) => {
  if (value === null || value === undefined || value === '') return '—';

  if (typeof value === 'string') {
    const parsed = parseStrictDateString(value);
    if (!parsed) return '—';
    const useUtc = parsed.kind === 'date-only' ? true : (utc ?? parsed.isUtcMidnight);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...(useUtc ? { timeZone: 'UTC' } : {}),
    }).format(parsed.date);
  }

  if (value instanceof Date || (typeof value === 'number' && Number.isFinite(value))) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...(utc ? { timeZone: 'UTC' } : {}),
    }).format(date);
  }

  return '—';
};

/**
 * Returns today's calendar date in the user's local timezone as YYYY-MM-DD
 * for HTML <input type="date"> defaults.
 */
export const getTodayDateInputValue = (now = new Date()) => {
  if (!(now instanceof Date) && typeof now !== 'number' && typeof now !== 'string') {
    return '';
  }
  const date = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Converts a stored API date string or Date into YYYY-MM-DD for <input type="date">
 * consistently with the application's UTC date-only storage convention.
 */
export const toDateInputValue = (value) => {
  if (value === null || value === undefined || value === '') return '';

  if (typeof value === 'string') {
    const parsed = parseStrictDateString(value);
    if (!parsed) return '';
    if (parsed.kind === 'date-only') return parsed.dateOnly;
    return parsed.date.toISOString().slice(0, 10);
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    return value.toISOString().slice(0, 10);
  }

  return '';
};

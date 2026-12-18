import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDate,
  getTodayDateInputValue,
  toDateInputValue,
} from './formatters.js';
import { validateJobForm } from './validators.js';

test('toDateInputValue handles YYYY-MM-DD, Z timestamps, offsets, and Date objects consistently', () => {
  // Date-only strings preserved without timezone shift
  assert.equal(toDateInputValue('2026-12-17'), '2026-12-17');
  assert.equal(toDateInputValue(' 2026-01-05 '), '2026-01-05');

  // UTC Z timestamps converted to UTC date-only
  assert.equal(toDateInputValue('2026-12-17T00:00:00.000Z'), '2026-12-17');
  assert.equal(toDateInputValue('2026-12-18T02:30:00.000Z'), '2026-12-18');
  assert.equal(toDateInputValue('2026-01-01T18:45:00Z'), '2026-01-01');

  // Positive and negative timezone offsets converted consistently to UTC date
  // 2026-12-17T22:00:00-05:00 === 2026-12-18T03:00:00.000Z -> 2026-12-18
  assert.equal(toDateInputValue('2026-12-17T22:00:00-05:00'), '2026-12-18');
  // 2026-12-18T01:00:00+05:30 === 2026-12-17T19:30:00.000Z -> 2026-12-17
  assert.equal(toDateInputValue('2026-12-18T01:00:00+05:30'), '2026-12-17');

  // Valid Date objects
  assert.equal(toDateInputValue(new Date('2026-12-17T00:00:00.000Z')), '2026-12-17');
  assert.equal(toDateInputValue(new Date('2026-12-18T02:30:00.000Z')), '2026-12-18');
});

test('toDateInputValue rejects invalid Date objects, malformed suffixes, and impossible calendar dates', () => {
  assert.equal(toDateInputValue(null), '');
  assert.equal(toDateInputValue(undefined), '');
  assert.equal(toDateInputValue(''), '');
  assert.equal(toDateInputValue(new Date('invalid')), '');
  assert.equal(toDateInputValue('not-a-date'), '');

  // Impossible calendar dates (date-only and ISO)
  assert.equal(toDateInputValue('2026-02-31'), '');
  assert.equal(toDateInputValue('2026-02-31T00:00:00.000Z'), '');
  assert.equal(toDateInputValue('2025-02-29T12:00:00Z'), '');
  assert.equal(toDateInputValue('2026-04-31'), '');

  // Invalid timestamp suffixes with valid date prefix
  assert.equal(toDateInputValue('2026-12-17T99:99:99Z'), '');
  assert.equal(toDateInputValue('2026-12-17T12:00:00+25:00'), '');
  assert.equal(toDateInputValue('2026-12-17T12:00:00'), '');
  assert.equal(toDateInputValue('2026-12-17 not-a-time'), '');
});

test('formatDate handles date-only, UTC-midnight, offsets, non-midnight timestamps, and Date objects', () => {
  // Date-only & UTC-midnight ISO
  assert.equal(formatDate('2026-12-17'), 'Dec 17, 2026');
  assert.equal(formatDate('2026-12-17T00:00:00.000Z'), 'Dec 17, 2026');
  assert.equal(formatDate('2026-12-17T00:00:00+00:00'), 'Dec 17, 2026');

  // Explicit { utc: true } for applicationDate / interviewDate consistency
  assert.equal(formatDate('2026-12-17T22:00:00-05:00', { utc: true }), 'Dec 18, 2026');
  assert.equal(formatDate(new Date('2026-12-18T02:30:00.000Z'), { utc: true }), 'Dec 18, 2026');

  // Non-midnight timestamp defaults to local timezone
  if (process.env.TZ === 'America/New_York') {
    assert.equal(formatDate('2026-12-18T02:30:00.000Z'), 'Dec 17, 2026');
    assert.equal(formatDate('2026-12-17T22:00:00-05:00'), 'Dec 17, 2026');
  }
  if (process.env.TZ === 'Asia/Kolkata') {
    assert.equal(formatDate('2026-12-18T02:30:00.000Z'), 'Dec 18, 2026');
    assert.equal(formatDate('2026-12-17T22:00:00-05:00'), 'Dec 18, 2026');
  }
});

test('formatDate rejects impossible rollover dates and invalid Date objects', () => {
  assert.equal(formatDate(null), '—');
  assert.equal(formatDate(''), '—');
  assert.equal(formatDate('2026-02-31'), '—');
  assert.equal(formatDate('2026-02-31T00:00:00.000Z'), '—');
  assert.equal(formatDate('2026-12-17T99:99:99Z'), '—');
  assert.equal(formatDate('not-a-date'), '—');
  assert.equal(formatDate(new Date('invalid')), '—');
});

test('getTodayDateInputValue handles no arguments, explicit Date, and invalid inputs', () => {
  const todayDefault = getTodayDateInputValue();
  assert.match(todayDefault, /^\d{4}-\d{2}-\d{2}$/);

  const now = new Date();
  const expectedNow = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
  assert.equal(todayDefault, expectedNow);

  const lateEveningUtc = new Date('2026-12-18T02:30:00.000Z');
  if (process.env.TZ === 'America/New_York') {
    assert.equal(getTodayDateInputValue(lateEveningUtc), '2026-12-17');
  }
  if (process.env.TZ === 'Asia/Kolkata') {
    assert.equal(getTodayDateInputValue(lateEveningUtc), '2026-12-18');
  }

  assert.equal(getTodayDateInputValue('not-a-date'), '');
  assert.equal(getTodayDateInputValue(new Date('invalid')), '');
  assert.equal(getTodayDateInputValue({}), '');
});

test('frontend validateJobForm rejects impossible calendar dates and malformed timestamps', () => {
  const valid = validateJobForm({
    companyName: 'Frigga Cloud Labs',
    jobTitle: 'Intern',
    applicationDate: '2026-12-17',
    interviewDate: '2026-12-20',
  });
  assert.deepEqual(valid, {});

  const invalidDates = validateJobForm({
    companyName: 'Frigga Cloud Labs',
    jobTitle: 'Intern',
    applicationDate: '2026-02-31',
    interviewDate: '2026-12-17T99:99:99Z',
  });
  assert.ok(invalidDates.applicationDate);
  assert.ok(invalidDates.interviewDate);

  const invalidIsoRollover = validateJobForm({
    companyName: 'Frigga Cloud Labs',
    jobTitle: 'Intern',
    applicationDate: '2026-02-31T00:00:00.000Z',
  });
  assert.ok(invalidIsoRollover.applicationDate);
});

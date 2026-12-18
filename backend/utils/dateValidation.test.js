import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';
import { validateJobApplicationInput } from './validators.js';
import { validateJobForm } from '../../frontend/src/utils/validators.js';

test('backend validateJobApplicationInput rejects impossible calendar dates and malformed timestamps', () => {
  const invalidCases = [
    '2026-02-31',
    '2026-02-31T00:00:00.000Z',
    '2025-02-29',
    '2026-04-31',
    '2026-12-17T99:99:99Z',
    '2026-12-17T12:00:00+25:00',
    '2026-12-17 not-a-time',
    'not-a-date',
  ];

  for (const badDate of invalidCases) {
    const backendRes = validateJobApplicationInput({
      companyName: 'Frigga Cloud Labs',
      jobTitle: 'Software Intern',
      applicationDate: badDate,
    });
    const frontendErrors = validateJobForm({
      companyName: 'Frigga Cloud Labs',
      jobTitle: 'Software Intern',
      applicationDate: badDate,
    });

    assert.equal(backendRes.isValid, false, `backend should reject ${badDate}`);
    assert.ok(backendRes.errors.applicationDate);
    assert.ok(frontendErrors.applicationDate, `frontend should reject ${badDate}`);
  }
});

test('backend and frontend validators agree on valid date formats', () => {
  const validCases = [
    '2026-12-17',
    '2026-12-17T00:00:00.000Z',
    '2026-12-17T22:00:00-05:00',
    '2026-12-18T01:00:00+05:30',
  ];

  for (const goodDate of validCases) {
    const backendRes = validateJobApplicationInput({
      companyName: 'Frigga Cloud Labs',
      jobTitle: 'Software Intern',
      applicationDate: goodDate,
    });
    const frontendErrors = validateJobForm({
      companyName: 'Frigga Cloud Labs',
      jobTitle: 'Software Intern',
      applicationDate: goodDate,
    });

    assert.equal(backendRes.isValid, true, `backend should accept ${goodDate}`);
    assert.ok(backendRes.sanitized.applicationDate instanceof Date);
    assert.deepEqual(frontendErrors, {}, `frontend should accept ${goodDate}`);
  }
});

test('JobApplication defaults omitted applicationDate to UTC midnight date-only value', () => {
  const doc = new JobApplication({
    user: new mongoose.Types.ObjectId(),
    companyName: 'Frigga Cloud Labs',
    jobTitle: 'Software Developer Intern',
  });

  assert.ok(doc.applicationDate instanceof Date);
  assert.equal(doc.applicationDate.getUTCHours(), 0);
  assert.equal(doc.applicationDate.getUTCMinutes(), 0);
  assert.equal(doc.applicationDate.getUTCSeconds(), 0);
  assert.equal(doc.applicationDate.getUTCMilliseconds(), 0);

  const explicitDoc = new JobApplication({
    user: new mongoose.Types.ObjectId(),
    companyName: 'Frigga Cloud Labs',
    jobTitle: 'Software Developer Intern',
    applicationDate: new Date('2026-11-15T00:00:00.000Z'),
  });
  assert.equal(explicitDoc.applicationDate.toISOString(), '2026-11-15T00:00:00.000Z');
});

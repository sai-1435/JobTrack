import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import JobApplication from './models/JobApplication.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const BASE_URL = `http://localhost:${process.env.PORT || 5001}`;

test('sample test case: register user, create and fetch a job application, then clean up', async () => {
  const email = `sample.case.${Date.now()}@example.com`;
  let userId = null;
  let jobId = null;

  try {
    // 1. Register a sample user
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sample Test User',
        email,
        password: 'SamplePassword123!',
      }),
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.equal(regData.success, true);
    assert.ok(regData.token);
    userId = regData.user._id;

    // 2. Create one sample job application
    const createRes = await fetch(`${BASE_URL}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regData.token}`,
      },
      body: JSON.stringify({
        companyName: 'Frigga Cloud Labs',
        jobTitle: 'Software Developer Intern',
        location: 'Remote',
        jobType: 'Internship',
        status: 'Applied',
        applicationDate: '2026-12-17',
      }),
    });
    assert.equal(createRes.status, 201);
    const createData = await createRes.json();
    assert.equal(createData.data.companyName, 'Frigga Cloud Labs');
    jobId = createData.data._id;

    // 3. Retrieve the created job application
    const getRes = await fetch(`${BASE_URL}/api/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${regData.token}` },
    });
    assert.equal(getRes.status, 200);
    const getData = await getRes.json();
    assert.equal(getData.data._id, jobId);
    assert.equal(getData.data.status, 'Applied');
  } finally {
    await connectDB();
    if (jobId) {
      await JobApplication.deleteOne({ _id: jobId });
    }
    if (userId) {
      await User.deleteOne({ _id: userId });
    }
    await mongoose.disconnect();
  }
});

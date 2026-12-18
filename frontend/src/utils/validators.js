import { APPLICATION_STATUSES, JOB_TYPES } from './constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/.+/i;
const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_TIMESTAMP_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|([+-])(\d{2}):(\d{2}))$/i;

const isValidCalendarParts = (year, month, day) => {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
};

export const isValidDateInput = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();

  const dateOnlyMatch = trimmed.match(DATE_ONLY_REGEX);
  if (dateOnlyMatch) {
    return isValidCalendarParts(
      Number(dateOnlyMatch[1]),
      Number(dateOnlyMatch[2]),
      Number(dateOnlyMatch[3])
    );
  }

  const isoMatch = trimmed.match(ISO_TIMESTAMP_REGEX);
  if (!isoMatch) return false;

  const year = Number(isoMatch[1]);
  const month = Number(isoMatch[2]);
  const day = Number(isoMatch[3]);
  const hour = Number(isoMatch[4]);
  const minute = Number(isoMatch[5]);
  const second = Number(isoMatch[6]);

  if (!isValidCalendarParts(year, month, day)) return false;
  if (hour > 23 || minute > 59 || second > 59) return false;

  if (isoMatch[8].toUpperCase() !== 'Z') {
    const tzHour = Number(isoMatch[10]);
    const tzMinute = Number(isoMatch[11]);
    if (tzHour > 23 || tzMinute > 59) return false;
  }

  return !Number.isNaN(new Date(trimmed).getTime());
};

export const validateRegisterForm = ({ name, email, password, confirmPassword }) => {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (name.trim().length > 100) {
    errors.name = 'Full name cannot exceed 100 characters.';
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
};

export const validateJobForm = (values) => {
  const errors = {};

  if (!values.companyName || !values.companyName.trim()) {
    errors.companyName = 'Company name is required.';
  } else if (values.companyName.trim().length > 150) {
    errors.companyName = 'Company name cannot exceed 150 characters.';
  }

  if (!values.jobTitle || !values.jobTitle.trim()) {
    errors.jobTitle = 'Job title is required.';
  } else if (values.jobTitle.trim().length > 150) {
    errors.jobTitle = 'Job title cannot exceed 150 characters.';
  }

  if (!values.applicationDate) {
    errors.applicationDate = 'Application date is required.';
  } else if (!isValidDateInput(values.applicationDate)) {
    errors.applicationDate = 'Please provide a valid application date.';
  }

  if (values.status && !APPLICATION_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid application status.';
  }

  if (values.jobType && !JOB_TYPES.includes(values.jobType)) {
    errors.jobType = 'Please select a valid job type.';
  }

  if (values.jobUrl && values.jobUrl.trim() && !URL_REGEX.test(values.jobUrl.trim())) {
    errors.jobUrl = 'Job URL must start with http:// or https://';
  }

  if (values.interviewDate && !isValidDateInput(values.interviewDate)) {
    errors.interviewDate = 'Please provide a valid interview date.';
  }

  return errors;
};

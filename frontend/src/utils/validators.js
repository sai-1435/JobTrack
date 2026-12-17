import { APPLICATION_STATUSES, JOB_TYPES } from './constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/.+/i;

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
  } else if (Number.isNaN(new Date(values.applicationDate).getTime())) {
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

  if (values.interviewDate && Number.isNaN(new Date(values.interviewDate).getTime())) {
    errors.interviewDate = 'Please provide a valid interview date.';
  }

  return errors;
};

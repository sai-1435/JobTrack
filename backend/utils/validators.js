import { APPLICATION_STATUSES, JOB_TYPES } from '../models/JobApplication.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/.+/i;

export const isValidEmail = (email) =>
  typeof email === 'string' && EMAIL_REGEX.test(email.trim());

export const validateRegisterInput = ({ name, email, password, confirmPassword }) => {
  const errors = {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters';
  } else if (name.trim().length > 100) {
    errors.name = 'Full name cannot exceed 100 characters';
  }

  if (!isValidEmail(email)) {
    errors.email = 'Please provide a valid email address';
  }

  if (typeof password !== 'string' || password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  } else if (password.length > 128) {
    errors.password = 'Password cannot exceed 128 characters';
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateLoginInput = ({ email, password }) => {
  const errors = {};

  if (!isValidEmail(email)) {
    errors.email = 'Please provide a valid email address';
  }

  if (typeof password !== 'string' || password.length === 0) {
    errors.password = 'Password is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

const isValidDateInput = (value) => {
  if (value === null || value === undefined || value === '') return true;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
};

/**
 * Validates and sanitizes job application payloads for create or update.
 */
export const validateJobApplicationInput = (payload = {}, { isUpdate = false } = {}) => {
  const errors = {};
  const sanitized = {};

  if (!isUpdate || payload.companyName !== undefined) {
    if (typeof payload.companyName !== 'string' || payload.companyName.trim().length === 0) {
      errors.companyName = 'Company name is required';
    } else if (payload.companyName.trim().length > 150) {
      errors.companyName = 'Company name cannot exceed 150 characters';
    } else {
      sanitized.companyName = payload.companyName.trim();
    }
  }

  if (!isUpdate || payload.jobTitle !== undefined) {
    if (typeof payload.jobTitle !== 'string' || payload.jobTitle.trim().length === 0) {
      errors.jobTitle = 'Job title is required';
    } else if (payload.jobTitle.trim().length > 150) {
      errors.jobTitle = 'Job title cannot exceed 150 characters';
    } else {
      sanitized.jobTitle = payload.jobTitle.trim();
    }
  }

  if (payload.description !== undefined) {
    if (typeof payload.description !== 'string') {
      errors.description = 'Job description must be text';
    } else if (payload.description.trim().length > 5000) {
      errors.description = 'Job description cannot exceed 5000 characters';
    } else {
      sanitized.description = payload.description.trim();
    }
  }

  if (payload.applicationDate !== undefined) {
    if (payload.applicationDate === '' || payload.applicationDate === null || !isValidDateInput(payload.applicationDate)) {
      errors.applicationDate = 'Please provide a valid application date';
    } else {
      sanitized.applicationDate = new Date(payload.applicationDate);
    }
  }

  if (payload.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(payload.status)) {
      errors.status = `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`;
    } else {
      sanitized.status = payload.status;
    }
  }

  if (payload.location !== undefined) {
    if (typeof payload.location !== 'string') {
      errors.location = 'Job location must be text';
    } else if (payload.location.trim().length > 150) {
      errors.location = 'Job location cannot exceed 150 characters';
    } else {
      sanitized.location = payload.location.trim();
    }
  }

  if (payload.jobType !== undefined) {
    if (!JOB_TYPES.includes(payload.jobType)) {
      errors.jobType = `Job type must be one of: ${JOB_TYPES.join(', ')}`;
    } else {
      sanitized.jobType = payload.jobType;
    }
  }

  const rawUrl = payload.jobUrl !== undefined ? payload.jobUrl : payload.companyWebsite;
  if (rawUrl !== undefined) {
    if (typeof rawUrl !== 'string') {
      errors.jobUrl = 'Job URL must be a string';
    } else {
      const trimmedUrl = rawUrl.trim();
      if (trimmedUrl && !URL_REGEX.test(trimmedUrl)) {
        errors.jobUrl = 'Job URL must start with http:// or https://';
      } else if (trimmedUrl.length > 500) {
        errors.jobUrl = 'Job URL cannot exceed 500 characters';
      } else {
        sanitized.jobUrl = trimmedUrl;
      }
    }
  }

  if (payload.salaryRange !== undefined) {
    if (typeof payload.salaryRange !== 'string') {
      errors.salaryRange = 'Salary range must be text';
    } else if (payload.salaryRange.trim().length > 100) {
      errors.salaryRange = 'Salary range cannot exceed 100 characters';
    } else {
      sanitized.salaryRange = payload.salaryRange.trim();
    }
  }

  if (payload.interviewDate !== undefined) {
    if (payload.interviewDate === '' || payload.interviewDate === null) {
      sanitized.interviewDate = null;
    } else if (!isValidDateInput(payload.interviewDate)) {
      errors.interviewDate = 'Please provide a valid interview date';
    } else {
      sanitized.interviewDate = new Date(payload.interviewDate);
    }
  }

  if (payload.notes !== undefined) {
    if (typeof payload.notes !== 'string') {
      errors.notes = 'Notes must be text';
    } else if (payload.notes.trim().length > 3000) {
      errors.notes = 'Notes cannot exceed 3000 characters';
    } else {
      sanitized.notes = payload.notes.trim();
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
};

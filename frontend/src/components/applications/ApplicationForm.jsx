import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Save } from 'lucide-react';
import FormInput from '../common/FormInput';
import ErrorMessage from '../common/ErrorMessage';
import { APPLICATION_STATUSES, JOB_TYPES } from '../../utils/constants';
import { getTodayDateInputValue, toDateInputValue } from '../../utils/formatters';
import { validateJobForm } from '../../utils/validators';

export default function ApplicationForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Save Application',
  submitting = false,
  apiError = '',
}) {
  const [values, setValues] = useState({
    companyName: initialValues.companyName || '',
    jobTitle: initialValues.jobTitle || '',
    location: initialValues.location || '',
    jobType: initialValues.jobType || 'Full-time',
    applicationDate:
      toDateInputValue(initialValues.applicationDate) ||
      getTodayDateInputValue(),
    status: initialValues.status || 'Applied',
    jobUrl: initialValues.jobUrl || '',
    salaryRange: initialValues.salaryRange || '',
    interviewDate: toDateInputValue(initialValues.interviewDate) || '',
    description: initialValues.description || '',
    notes: initialValues.notes || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errors = validateJobForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    await onSubmit({
      ...values,
      interviewDate: values.interviewDate || null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
    >
      <ErrorMessage message={apiError} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormInput
          id="companyName"
          name="companyName"
          label="Company Name"
          value={values.companyName}
          onChange={handleChange}
          placeholder="e.g. Frigga Cloud Labs"
          error={fieldErrors.companyName}
          disabled={submitting}
          required
        />

        <FormInput
          id="jobTitle"
          name="jobTitle"
          label="Job Title"
          value={values.jobTitle}
          onChange={handleChange}
          placeholder="e.g. Software Developer Intern"
          error={fieldErrors.jobTitle}
          disabled={submitting}
          required
        />

        <FormInput
          id="location"
          name="location"
          label="Job Location"
          value={values.location}
          onChange={handleChange}
          placeholder="e.g. Remote or Bengaluru, IN"
          error={fieldErrors.location}
          disabled={submitting}
        />

        <div>
          <label
            htmlFor="jobType"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Job Type
          </label>
          <select
            id="jobType"
            name="jobType"
            value={values.jobType}
            onChange={handleChange}
            disabled={submitting}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {fieldErrors.jobType ? (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.jobType}</p>
          ) : null}
        </div>

        <FormInput
          id="applicationDate"
          name="applicationDate"
          label="Application Date"
          type="date"
          value={values.applicationDate}
          onChange={handleChange}
          error={fieldErrors.applicationDate}
          disabled={submitting}
          required
        />

        <div>
          <label
            htmlFor="status"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Application Status
          </label>
          <select
            id="status"
            name="status"
            value={values.status}
            onChange={handleChange}
            disabled={submitting}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {fieldErrors.status ? (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.status}</p>
          ) : null}
        </div>

        <FormInput
          id="jobUrl"
          name="jobUrl"
          label="Job URL"
          type="url"
          value={values.jobUrl}
          onChange={handleChange}
          placeholder="https://company.com/careers/role"
          error={fieldErrors.jobUrl}
          disabled={submitting}
        />

        <FormInput
          id="salaryRange"
          name="salaryRange"
          label="Salary Range (optional)"
          value={values.salaryRange}
          onChange={handleChange}
          placeholder="e.g. $80,000 - $100,000"
          error={fieldErrors.salaryRange}
          disabled={submitting}
        />

        <FormInput
          id="interviewDate"
          name="interviewDate"
          label="Interview Date (optional)"
          type="date"
          value={values.interviewDate}
          onChange={handleChange}
          error={fieldErrors.interviewDate}
          disabled={submitting}
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Job Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={values.description}
          onChange={handleChange}
          disabled={submitting}
          placeholder="Key responsibilities, tech stack, or role highlights..."
          className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
        />
      </div>

      <div>
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Personal Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          value={values.notes}
          onChange={handleChange}
          disabled={submitting}
          placeholder="Referral contact, interview prep topics, or follow-up reminders..."
          className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
        />
      </div>

      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <Link
          to="/applications"
          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

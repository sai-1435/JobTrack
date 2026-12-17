import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createJob } from '../services/jobService';
import { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ApplicationForm from '../components/applications/ApplicationForm';

export default function AddApplicationPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setApiError('');
    try {
      await createJob(payload);
      showToast('Job application added successfully');
      navigate('/applications', { replace: true });
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Failed to create job application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to applications</span>
        </Link>
        <h2 className="mt-3 text-xl font-semibold text-slate-900">
          Add Job Application
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Record the company, role, status, and notes for your new application.
        </p>
      </div>

      <ApplicationForm
        onSubmit={handleCreate}
        submitLabel="Create Application"
        submitting={submitting}
        apiError={apiError}
      />
    </div>
  );
}

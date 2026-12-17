import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getJobById, updateJob } from '../services/jobService';
import { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ApplicationForm from '../components/applications/ApplicationForm';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;

    const loadJob = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const response = await getJobById(id);
        if (active) {
          setJob(response.data);
        }
      } catch (err) {
        if (active) {
          setLoadError(
            getApiErrorMessage(err, 'Unable to load the requested job application.')
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadJob();

    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await updateJob(id, payload);
      showToast('Job application updated successfully');
      navigate('/applications', { replace: true });
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Failed to update job application.'));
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
          Edit Job Application
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Update the application stage, interview date, or notes.
        </p>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" label="Loading application details..." />
        </div>
      ) : loadError ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <ErrorMessage message={loadError} />
          <Link
            to="/applications"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Return to applications
          </Link>
        </div>
      ) : (
        <ApplicationForm
          initialValues={job}
          onSubmit={handleUpdate}
          submitLabel="Update Application"
          submitting={submitting}
          apiError={submitError}
        />
      )}
    </div>
  );
}

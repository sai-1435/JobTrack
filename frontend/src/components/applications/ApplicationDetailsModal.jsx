import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  DollarSign,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function ApplicationDetailsModal({
  job,
  onClose,
  onDelete,
}) {
  useEffect(() => {
    if (!job) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [job, onClose]);

  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-details-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                id="job-details-title"
                className="text-lg font-semibold text-slate-900"
              >
                {job.jobTitle}
              </h2>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-sm font-medium text-indigo-600 mt-0.5">
              {job.companyName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Briefcase className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                <span className="text-slate-500">Type:</span> {job.jobType}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                <span className="text-slate-500">Location:</span>{' '}
                {job.location || 'Not specified'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                <span className="text-slate-500">Applied:</span>{' '}
                {formatDate(job.applicationDate, { utc: true })}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                <span className="text-slate-500">Interview:</span>{' '}
                {job.interviewDate ? formatDate(job.interviewDate, { utc: true }) : 'Not scheduled'}
              </span>
            </div>
            {job.salaryRange ? (
              <div className="flex items-center gap-2.5 text-slate-700 sm:col-span-2">
                <DollarSign className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>
                  <span className="text-slate-500">Salary Range:</span> {job.salaryRange}
                </span>
              </div>
            ) : null}
          </div>

          {job.jobUrl ? (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Job Posting URL
              </h3>
              <a
                href={job.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline break-all"
              >
                <span>{job.jobUrl}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          ) : null}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Job Description
            </h3>
            <p className="mt-1.5 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {job.description || 'No job description added.'}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Personal Notes
            </h3>
            <p className="mt-1.5 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {job.notes || 'No personal notes added.'}
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-between gap-3 bg-slate-50">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(job);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Close
            </button>
            <Link
              to={`/applications/${job._id}/edit`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
              <span>Edit Application</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

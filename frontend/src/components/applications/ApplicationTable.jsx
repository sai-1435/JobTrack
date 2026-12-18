import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function ApplicationTable({
  applications = [],
  onView,
  onDelete,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Desktop & Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Company & Role
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Type & Location
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Applied Date
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((job) => (
              <tr
                key={job._id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {job.companyName}
                    </span>
                    {job.jobUrl ? (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open job posting for ${job.companyName}`}
                        className="text-slate-400 hover:text-indigo-600"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{job.jobTitle}</p>
                </td>
                <td className="px-5 py-4 text-sm text-slate-600">
                  <p className="font-medium text-slate-700">{job.jobType}</p>
                  {job.location ? (
                    <p className="text-xs text-slate-500 mt-0.5 inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      {job.location}
                    </p>
                  ) : null}
                </td>
                <td className="px-5 py-4 text-sm text-slate-600 whitespace-nowrap">
                  {formatDate(job.applicationDate, { utc: true })}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <StatusBadge status={job.status} />
                </td>
                <td className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onView(job)}
                      aria-label={`View ${job.jobTitle} at ${job.companyName}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <Link
                      to={`/applications/${job._id}/edit`}
                      aria-label={`Edit ${job.jobTitle} at ${job.companyName}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(job)}
                      aria-label={`Delete ${job.jobTitle} at ${job.companyName}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-slate-100">
        {applications.map((job) => (
          <div key={job._id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {job.companyName}
                </p>
                <p className="text-sm text-slate-600 truncate">{job.jobTitle}</p>
              </div>
              <StatusBadge status={job.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>{job.jobType}</span>
              {job.location ? <span>{job.location}</span> : null}
              <span>Applied {formatDate(job.applicationDate, { utc: true })}</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => onView(job)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View</span>
              </button>
              <Link
                to={`/applications/${job._id}/edit`}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit</span>
              </Link>
              <button
                type="button"
                onClick={() => onDelete(job)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

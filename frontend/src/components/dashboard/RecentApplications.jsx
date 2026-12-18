import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function RecentApplications({ applications = [] }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Applications
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Your latest tracked job submissions
          </p>
        </div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <span>View all</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {applications.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-500">
          No recent applications found. Click{' '}
          <Link to="/applications/new" className="text-indigo-600 font-medium hover:underline">
            Add Application
          </Link>{' '}
          to track your first role.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {applications.map((app) => (
            <div
              key={app._id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50/70 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {app.jobTitle}
                  </p>
                  <span className="text-xs text-slate-400">at</span>
                  <p className="text-sm font-medium text-slate-700 truncate">
                    {app.companyName}
                  </p>
                </div>
                <div className="mt-1 flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                  <span>{app.jobType}</span>
                  {app.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      {app.location}
                    </span>
                  ) : null}
                  <span>Applied {formatDate(app.applicationDate, { utc: true })}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge status={app.status} />
                <Link
                  to={`/applications/${app._id}/edit`}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

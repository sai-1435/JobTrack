import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2.5 mx-auto w-full group focus:outline-none"
        >
          <span className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm group-hover:bg-indigo-700 transition-colors">
            <Briefcase className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-slate-900">
            JobTrack
          </span>
        </Link>
        <h1 className="mt-6 text-center text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 text-center text-sm text-slate-600">{subtitle}</p>
        ) : null}
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-200 rounded-2xl sm:px-8">
          {children}
        </div>
        {footer ? <div className="mt-6 text-center text-sm text-slate-600">{footer}</div> : null}
      </div>
    </div>
  );
}

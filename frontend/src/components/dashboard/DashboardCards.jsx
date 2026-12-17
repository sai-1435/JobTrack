import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  CalendarClock,
  Send,
  XCircle,
} from 'lucide-react';

const CARD_DEFINITIONS = [
  {
    key: 'total',
    label: 'Total Applications',
    icon: Briefcase,
    iconBg: 'bg-slate-100 text-slate-700',
    to: '/applications',
  },
  {
    key: 'applied',
    label: 'Applied',
    icon: Send,
    iconBg: 'bg-indigo-50 text-indigo-600',
    to: '/applications?status=Applied',
  },
  {
    key: 'interview',
    label: 'Interviews',
    icon: CalendarClock,
    iconBg: 'bg-amber-50 text-amber-600',
    to: '/applications?status=Interview',
  },
  {
    key: 'offered',
    label: 'Offered',
    icon: Award,
    iconBg: 'bg-emerald-50 text-emerald-600',
    to: '/applications?status=Offered',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    icon: XCircle,
    iconBg: 'bg-red-50 text-red-600',
    to: '/applications?status=Rejected',
  },
];

export default function DashboardCards({ summary = {} }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {CARD_DEFINITIONS.map(({ key, label, icon: Icon, iconBg, to }) => (
        <Link
          key={key}
          to={to}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:border-indigo-200 hover:shadow transition-all flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {label}
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {summary[key] ?? 0}
            </p>
          </div>
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
        </Link>
      ))}
    </div>
  );
}

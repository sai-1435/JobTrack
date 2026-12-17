import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { getDashboardStats } from '../services/dashboardService';
import { formatDate } from '../utils/formatters';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((res) => {
        if (active) setSummary(res.data?.summary || null);
      })
      .catch(() => {
        // Profile info still displays cleanly even if stats request fails
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully');
    navigate('/login', { replace: true });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl font-semibold shadow-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{user?.name}</h2>
              <p className="text-sm text-slate-600">{user?.email}</p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Account {user?.accountStatus || 'active'}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Full Name</span>
            </dt>
            <dd className="mt-1.5 font-medium text-slate-900">{user?.name}</dd>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Email Address</span>
            </dt>
            <dd className="mt-1.5 font-medium text-slate-900 break-all">{user?.email}</dd>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Member Since</span>
            </dt>
            <dd className="mt-1.5 font-medium text-slate-900">
              {formatDate(user?.createdAt)}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tracked Applications</span>
            </dt>
            <dd className="mt-1.5 font-medium text-slate-900">
              {summary ? `${summary.total} total (${summary.interview} interviews)` : '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-6 pt-6 border-t border-slate-200 flex flex-wrap gap-3">
          <Link
            to="/dashboard"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
          <Link
            to="/applications"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Manage Applications
          </Link>
        </div>
      </div>
    </div>
  );
}

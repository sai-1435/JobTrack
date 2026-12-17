import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import { getDashboardStats } from '../services/dashboardService';
import { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import DashboardCards from '../components/dashboard/DashboardCards';
import StatusDistributionChart from '../components/dashboard/StatusDistributionChart';
import MonthlyActivityChart from '../components/dashboard/MonthlyActivityChart';
import RecentApplications from '../components/dashboard/RecentApplications';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getDashboardStats();
      setStats(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner size="lg" label="Loading dashboard statistics..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Here is a live summary of your job search pipeline.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadStats}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <Link
            to="/applications/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Quick Add Application</span>
          </Link>
        </div>
      </div>

      {error ? (
        <div className="space-y-3">
          <ErrorMessage message={error} />
          <button
            type="button"
            onClick={loadStats}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <DashboardCards summary={stats?.summary} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <StatusDistributionChart data={stats?.statusDistribution || []} />
            <MonthlyActivityChart data={stats?.monthlyActivity || []} />
          </div>

          <RecentApplications applications={stats?.recentApplications || []} />
        </>
      )}
    </div>
  );
}

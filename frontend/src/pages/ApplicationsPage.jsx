import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { deleteJob, getJobs } from '../services/jobService';
import { getApiErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import ConfirmationModal from '../components/common/ConfirmationModal';
import SearchBar from '../components/applications/SearchBar';
import FilterDropdown from '../components/applications/FilterDropdown';
import ApplicationTable from '../components/applications/ApplicationTable';
import ApplicationDetailsModal from '../components/applications/ApplicationDetailsModal';

const SORT_OPTIONS = [
  { value: 'desc', label: 'Newest First' },
  { value: 'asc', label: 'Oldest First' },
];

export default function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [jobTypeFilter, setJobTypeFilter] = useState(searchParams.get('jobType') || '');
  const [order, setOrder] = useState(searchParams.get('order') || 'desc');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const debouncedSearch = useDebounce(search, 300);

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedJob, setSelectedJob] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const nextParams = {};
    if (debouncedSearch) nextParams.search = debouncedSearch;
    if (statusFilter) nextParams.status = statusFilter;
    if (jobTypeFilter) nextParams.jobType = jobTypeFilter;
    if (order !== 'desc') nextParams.order = order;
    if (page > 1) nextParams.page = String(page);
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, statusFilter, jobTypeFilter, order, page, setSearchParams]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getJobs({
        search: debouncedSearch,
        status: statusFilter,
        jobType: jobTypeFilter,
        sortBy: 'applicationDate',
        order,
        page,
        limit: 8,
      });
      setApplications(response.data || []);
      setPagination(
        response.pagination || {
          total: 0,
          page: 1,
          limit: 8,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        }
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load job applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, order, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleJobTypeChange = (value) => {
    setJobTypeFilter(value);
    setPage(1);
  };

  const handleOrderChange = (value) => {
    setOrder(value);
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search || statusFilter || jobTypeFilter || order !== 'desc'
  );

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setJobTypeFilter('');
    setOrder('desc');
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    setDeleting(true);
    try {
      await deleteJob(jobToDelete._id);
      showToast(`Deleted "${jobToDelete.jobTitle}" at ${jobToDelete.companyName}`);
      setJobToDelete(null);

      if (applications.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchApplications();
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete application'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">All Applications</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Search, filter, update, and track every role you have applied for.
          </p>
        </div>

        <Link
          to="/applications/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Application</span>
        </Link>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <SearchBar value={search} onChange={handleSearchChange} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FilterDropdown
              id="status-filter"
              label="Filter by status"
              value={statusFilter}
              onChange={handleStatusChange}
              options={APPLICATION_STATUSES}
              allLabel="All Statuses"
            />
            <FilterDropdown
              id="job-type-filter"
              label="Filter by job type"
              value={jobTypeFilter}
              onChange={handleJobTypeChange}
              options={JOB_TYPES}
              allLabel="All Job Types"
            />
            <FilterDropdown
              id="sort-order"
              label="Sort by application date"
              value={order}
              onChange={handleOrderChange}
              options={SORT_OPTIONS}
              allLabel=""
            />
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="space-y-3">
          <ErrorMessage message={error} />
          <button
            type="button"
            onClick={fetchApplications}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" label="Loading applications..." />
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            hasActiveFilters
              ? 'No matching applications found'
              : 'No job applications tracked yet'
          }
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query and filters.'
              : 'Start building your pipeline by adding your first job application.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            ) : (
              <Link
                to="/applications/new"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add your first application</span>
              </Link>
            )
          }
        />
      ) : (
        <>
          <ApplicationTable
            applications={applications}
            onView={(job) => setSelectedJob(job)}
            onDelete={(job) => setJobToDelete(job)}
          />

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 px-5 py-3.5 text-sm">
            <p className="text-slate-600">
              Showing page <span className="font-semibold text-slate-900">{pagination.page}</span>{' '}
              of <span className="font-semibold text-slate-900">{pagination.totalPages}</span> (
              {pagination.total} total)
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((prev) => prev + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}

      <ApplicationDetailsModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onDelete={(job) => setJobToDelete(job)}
      />

      <ConfirmationModal
        isOpen={Boolean(jobToDelete)}
        title="Delete application"
        message={
          jobToDelete
            ? `Are you sure you want to delete "${jobToDelete.jobTitle}" at ${jobToDelete.companyName}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setJobToDelete(null)}
      />
    </div>
  );
}

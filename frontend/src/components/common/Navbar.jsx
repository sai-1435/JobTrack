import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/applications': 'Job Applications',
  '/applications/new': 'Add Application',
  '/profile': 'Profile & Account',
};

export default function Navbar({ onOpenSidebar }) {
  const location = useLocation();
  const { user } = useAuth();

  let pageTitle = PAGE_TITLES[location.pathname];
  if (!pageTitle && location.pathname.includes('/edit')) {
    pageTitle = 'Edit Application';
  }
  if (!pageTitle) {
    pageTitle = 'JobTrack';
  }

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900 truncate">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/applications/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Add Application</span>
          <span className="sm:hidden">Add</span>
        </Link>

        <Link
          to="/profile"
          aria-label="View profile"
          className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-semibold">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </span>
          <span className="max-w-[140px] truncate">{user?.name}</span>
        </Link>
      </div>
    </header>
  );
}

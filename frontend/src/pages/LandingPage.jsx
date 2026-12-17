import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  {
    icon: ClipboardList,
    title: 'Centralized Application Log',
    description:
      'Store company details, job URLs, locations, interview dates, and personal prep notes in one organized workspace.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Progress Analytics',
    description:
      'Track conversion across Applied, Interview, Offered, and Rejected stages with live database-backed metrics.',
  },
  {
    icon: ShieldCheck,
    title: 'Private & Secure by Design',
    description:
      'JWT-authenticated workspace with bcrypt-hashed credentials and strict per-user record isolation.',
  },
];

const SAMPLE_STATUS_ROWS = [
  { company: 'Frigga Cloud Labs', role: 'Software Developer Intern', status: 'Interview', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { company: 'Stripe', role: 'Backend Engineer, New Grad', status: 'Applied', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { company: 'Linear', role: 'Full-Stack Product Engineer', status: 'Offered', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Briefcase className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              JobTrack
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
              >
                <span>Dashboard{user?.name ? ` (${user.name.split(' ')[0]})` : ''}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
                >
                  <span>Get started</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Built for students, graduates, and active job seekers</span>
              </div>
              <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                Track every job application with clarity and confidence.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Stop losing track of roles across spreadsheets and email threads. JobTrack gives
                you a clean command center for applications, interview schedules, company links,
                and search progress analytics.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                  >
                    <span>Open your dashboard</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                    >
                      <span>Create free account</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <span>Sign in to workspace</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      Pipeline Preview
                    </p>
                    <p className="text-base font-semibold text-slate-900 mt-0.5">
                      Active Applications
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Live Sync
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {SAMPLE_STATUS_ROWS.map((item) => (
                    <div
                      key={item.company}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {item.company}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{item.role}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${item.badge}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Everything needed for an organized job search
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Designed to keep your applications searchable, measurable, and stress-free.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 hover:border-indigo-200 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>JobTrack — Job Application Tracking System</span>
          <span>MERN Full-Stack Application</span>
        </div>
      </footer>
    </div>
  );
}

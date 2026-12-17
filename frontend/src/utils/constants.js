export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Offered', 'Rejected'];

export const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Remote',
  'Contract',
];

export const STATUS_META = {
  Applied: {
    label: 'Applied',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
    color: '#4f46e5',
  },
  Interview: {
    label: 'Interview',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    color: '#f59e0b',
  },
  Offered: {
    label: 'Offered',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    color: '#10b981',
  },
  Rejected: {
    label: 'Rejected',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
    color: '#ef4444',
  },
};

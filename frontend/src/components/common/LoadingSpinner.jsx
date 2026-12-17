import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({
  label = 'Loading...',
  fullScreen = false,
  size = 'md',
}) {
  const sizeClass =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';

  const content = (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex flex-col items-center justify-center gap-3 text-slate-600"
    >
      <Loader2 className={`${sizeClass} animate-spin text-indigo-600`} aria-hidden="true" />
      {label ? <span className="text-sm font-medium">{label}</span> : null}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        {content}
      </div>
    );
  }

  return content;
}

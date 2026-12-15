import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { FeedbackMessage } from '../types/skillswap';

interface FeedbackBannerProps {
  feedback: FeedbackMessage | null;
  onDismiss: () => void;
}

export function FeedbackBanner({ feedback, onDismiss }: FeedbackBannerProps) {
  if (!feedback) return null;

  const styles = {
    success: {
      container:
        'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100',
      icon: CheckCircle2,
      iconColor: 'text-emerald-700 dark:text-emerald-300',
    },
    error: {
      container:
        'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100',
      icon: AlertCircle,
      iconColor: 'text-rose-700 dark:text-rose-300',
    },
    warning: {
      container:
        'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100',
      icon: AlertTriangle,
      iconColor: 'text-amber-700 dark:text-amber-300',
    },
  }[feedback.kind];

  const Icon = styles.icon;

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`mb-5 flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-xs ${styles.container}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${styles.iconColor}`} aria-hidden="true" />
        <p className="font-medium">{feedback.message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded p-1 text-slate-600 transition hover:bg-black/5 hover:text-slate-900 focus:outline-none dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

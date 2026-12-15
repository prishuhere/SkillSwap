import { ArrowRight, Lightbulb, RotateCcw } from 'lucide-react';
import { AppTab } from '../types/skillswap';
import { TimeCreditIcon } from './TimeCreditBadge';

interface EarnCreditsCalloutProps {
  balance: number;
  requiredCredits?: number;
  onNavigate?: (tab: AppTab) => void;
  compact?: boolean;
}

export function EarnCreditsCallout({
  balance,
  requiredCredits,
  onNavigate,
  compact = false,
}: EarnCreditsCalloutProps) {
  const isLow = balance < 5 || (requiredCredits !== undefined && balance < requiredCredits);

  return (
    <aside
      aria-label="How to Earn Credits"
      className={`rounded-xl border p-4 shadow-xs ${
        isLow
          ? 'border-amber-300 bg-amber-50/80 text-amber-950 dark:border-amber-700/80 dark:bg-amber-950/35 dark:text-amber-100'
          : 'border-indigo-200 bg-indigo-50/70 text-slate-900 dark:border-indigo-800/80 dark:bg-indigo-950/35 dark:text-slate-100'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              isLow
                ? 'border-amber-300 bg-white text-amber-700 dark:border-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
                : 'border-indigo-200 bg-white text-indigo-600 dark:border-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300'
            }`}
            aria-hidden="true"
          >
            {isLow ? <TimeCreditIcon className="h-5 w-5" /> : <Lightbulb className="h-4 w-4" />}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-bold">
              {requiredCredits !== undefined && balance < requiredCredits
                ? `Need ${requiredCredits - balance} more credit${requiredCredits - balance === 1 ? '' : 's'}? Here is how to earn credits back:`
                : isLow
                  ? `Low Credit Balance (${balance} Cr) — How to Earn Credits Back`
                  : 'How to Earn & Recover Credits'}
            </h3>

            <ul className="space-y-1.5 text-xs leading-relaxed opacity-95">
              <li>
                <strong>1. Teach &amp; Complete a Session (Primary Way):</strong> Create an offer
                in <strong>Mentor Desk</strong>, have another demo member book a slot, wait until
                after the session&apos;s start time, and click <strong>Mark Completed</strong> in{' '}
                <strong>Mentor Desk</strong> to earn credits (<code>Earning</code> ledger entry).
              </li>
              <li>
                <strong>2. Cancel an Active Booking:</strong> Cancelling a <code>Booked</code>{' '}
                session refunds credits (<code>100%</code> if at least <code>2</code> hours before
                start time; <code>50%</code> rounded down if less than <code>2</code> hours before
                start time) and reopens the slot.
              </li>
            </ul>
          </div>
        </div>

        {onNavigate && !compact && (
          <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              Mentor Desk
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              My Sessions
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

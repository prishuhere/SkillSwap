import { useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  Star,
  XCircle,
} from 'lucide-react';
import { MAX_ACTIVE_BOOKINGS, Session } from '../types/skillswap';
import {
  GOOGLE_CALENDAR_HOME_URL,
  buildGoogleCalendarEventUrl,
  formatDateTimeRange,
} from '../utils/format';

interface MySessionsViewProps {
  sessions: Session[];
  activeMemberId: string;
  activeMemberName: string;
  onCancelSession: (sessionId: string) => void;
  onRateSession: (sessionId: string, rating: number) => void;
}

export function MySessionsView({
  sessions,
  activeMemberId,
  activeMemberName,
  onCancelSession,
  onRateSession,
}: MySessionsViewProps) {
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});

  const learnerSessions = sessions
    .filter((s) => s.learnerId === activeMemberId)
    .sort((a, b) => {
      const rank = (status: Session['status']) =>
        status === 'Booked' ? 0 : status === 'Completed' ? 1 : 2;
      const diff = rank(a.status) - rank(b.status);
      if (diff !== 0) return diff;
      if (a.status === 'Booked') return a.startTimeMs - b.startTimeMs;
      return b.startTimeMs - a.startTimeMs;
    });

  const activeCount = learnerSessions.filter((s) => s.status === 'Booked').length;
  const nowMs = Date.now();

  const statusBadge = (status: Session['status']) => {
    switch (status) {
      case 'Booked':
        return 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200';
      case 'Completed':
        return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200';
      case 'Cancelled':
        return 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return (
    <section aria-label="My Learner Sessions" className="animate-fade-slide-in">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">My Sessions</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Track learner bookings, cancel under the 2-hour refund rule, and rate completed
            sessions for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {activeMemberName}
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={GOOGLE_CALENDAR_HOME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 dark:hover:bg-cyan-900/60"
          >
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Open Google Calendar
            <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
          </a>

          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            <span>Active Bookings:</span>
            <span
              className={`font-bold ${
                activeCount >= MAX_ACTIVE_BOOKINGS
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-indigo-700 dark:text-indigo-300'
              }`}
            >
              {activeCount} / {MAX_ACTIVE_BOOKINGS}
            </span>
          </div>
        </div>
      </div>

      {learnerSessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {activeMemberName} has no learner sessions yet.
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Head to the Skill Marketplace tab to book an available time slot.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {learnerSessions.map((session) => {
            const hoursUntilStart = (session.startTimeMs - nowMs) / (1000 * 60 * 60);
            const expectedRefund =
              hoursUntilStart >= 2
                ? session.creditsCost
                : Math.floor(session.creditsCost * 0.5);
            const selectedRating = draftRatings[session.id] ?? 5;

            return (
              <article
                key={session.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {session.bookingId}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${statusBadge(
                          session.status
                        )}`}
                      >
                        {session.status}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {session.category}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {session.offerTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <span>
                        Mentor:{' '}
                        <strong className="font-semibold text-slate-800 dark:text-slate-100">
                          {session.mentorName}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {formatDateTimeRange(session.startTimeMs, session.endTimeMs)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                        <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {session.creditsCost} Credit{session.creditsCost === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  {/* Actions / Status Details */}
                  <div className="flex flex-col items-start gap-2.5 lg:items-end">
                    {session.status === 'Booked' && (
                      <>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {hoursUntilStart >= 2 ? (
                            <span>
                              &ge; 2h before start: cancelling refunds{' '}
                              <strong className="text-emerald-700 dark:text-emerald-400">
                                {expectedRefund} Cr (100%)
                              </strong>
                            </span>
                          ) : (
                            <span>
                              &lt; 2h before start: cancelling refunds{' '}
                              <strong className="text-amber-700 dark:text-amber-300">
                                {expectedRefund} Cr (50% rounded down)
                              </strong>
                            </span>
                          )}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={buildGoogleCalendarEventUrl(session)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 dark:hover:bg-cyan-900/60"
                          >
                            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                            Add to Google Calendar
                          </a>
                          <button
                            type="button"
                            onClick={() => onCancelSession(session.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 focus:ring-2 focus:ring-rose-500/20 focus:outline-none dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200 dark:hover:bg-rose-900/60"
                          >
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Cancel Session
                          </button>
                        </div>
                      </>
                    )}

                    {session.status === 'Cancelled' && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Cancelled · Refunded{' '}
                        <strong className="text-slate-900 dark:text-white">
                          {session.refundedCredits} Credit
                          {session.refundedCredits === 1 ? '' : 's'}
                        </strong>
                      </div>
                    )}

                    {session.status === 'Completed' && session.rating === null && (
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={`rate-select-${session.id}`}
                          className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Rate Session
                        </label>
                        <select
                          id={`rate-select-${session.id}`}
                          value={selectedRating}
                          onChange={(e) =>
                            setDraftRatings((prev) => ({
                              ...prev,
                              [session.id]: Number(e.target.value),
                            }))
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        >
                          <option value={5}>5 Stars — Excellent</option>
                          <option value={4}>4 Stars — Great</option>
                          <option value={3}>3 Stars — Good</option>
                          <option value={2}>2 Stars — Fair</option>
                          <option value={1}>1 Star — Needs Work</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => onRateSession(session.id, selectedRating)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-600/30 focus:outline-none dark:bg-indigo-500 dark:hover:bg-indigo-600"
                        >
                          <Star className="h-3.5 w-3.5" aria-hidden="true" />
                          Submit Rating
                        </button>
                      </div>
                    )}

                    {session.status === 'Completed' && session.rating !== null && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Rated {session.rating}/5
                        </span>
                        <button
                          type="button"
                          onClick={() => onRateSession(session.id, session.rating ?? 5)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          Rate Again
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

import { FormEvent, useState } from 'react';
import { CalendarDays, CalendarPlus, CheckCircle, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  CreateOfferInput,
  Session,
  SessionDuration,
  SkillLevel,
} from '../types/skillswap';
import {
  GOOGLE_CALENDAR_HOME_URL,
  buildGoogleCalendarEventUrl,
  formatDateTimeRange,
  toLocalDateTimeInputValue,
} from '../utils/format';

interface MentorDeskViewProps {
  sessions: Session[];
  activeMemberId: string;
  activeMemberName: string;
  onCreateOffer: (input: CreateOfferInput) => boolean;
  onCompleteSession: (sessionId: string) => void;
}

const DEFAULT_SLOT_OFFSET_MS = 24 * 60 * 60 * 1000;

export function MentorDeskView({
  sessions,
  activeMemberId,
  activeMemberName,
  onCreateOffer,
  onCompleteSession,
}: MentorDeskViewProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Coding');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<string>('2');
  const [slotInputs, setSlotInputs] = useState<string[]>(() => [
    toLocalDateTimeInputValue(Date.now() + DEFAULT_SLOT_OFFSET_MS),
  ]);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const incomingBookings = sessions
    .filter((s) => s.mentorId === activeMemberId)
    .sort((a, b) => a.startTimeMs - b.startTimeMs);

  const handleAddSlot = () => {
    const baseMs = Date.now() + (slotInputs.length + 1) * DEFAULT_SLOT_OFFSET_MS;
    setSlotInputs((prev) => [...prev, toLocalDateTimeInputValue(baseMs)]);
  };

  const handleRemoveSlot = (index: number) => {
    setSlotInputs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSlotChange = (index: number, value: string) => {
    setSlotInputs((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setInlineError(null);

    const parsedCost = Number(creditCost);
    const parsedSlots = slotInputs.map((val) => (val ? new Date(val).getTime() : NaN));

    if (!title.trim()) {
      setInlineError('Please enter an offer title.');
    } else if (!category.trim()) {
      setInlineError('Please enter or select a category.');
    } else if (!Number.isInteger(parsedCost) || parsedCost < 1 || parsedCost > 5) {
      setInlineError('Credit cost must be an integer between 1 and 5.');
    } else if (parsedSlots.length === 0) {
      setInlineError('Add at least one future time slot.');
    } else if (parsedSlots.some((ms) => !Number.isFinite(ms) || ms <= Date.now())) {
      setInlineError('Every slot must be a valid date/time in the future.');
    }

    const ok = onCreateOffer({
      title,
      category,
      level,
      durationMinutes,
      creditCost: parsedCost,
      slotStartTimesMs: parsedSlots,
    });

    if (ok) {
      setTitle('');
      setCategory('Coding');
      setLevel('Beginner');
      setDurationMinutes(60);
      setCreditCost('2');
      setSlotInputs([toLocalDateTimeInputValue(Date.now() + DEFAULT_SLOT_OFFSET_MS)]);
      setInlineError(null);
    }
  };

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
    <section aria-label="Mentor Desk">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Mentor Desk</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Publish new skill offers and confirm completed bookings to earn credits as{' '}
          <span className="font-semibold text-slate-900 dark:text-white">
            {activeMemberName}
          </span>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Create Offer Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <CalendarPlus
                className="h-5 w-5 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Create Skill Offer
              </h3>
            </div>

            {inlineError && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
              >
                {inlineError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="offer-title"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Offer Title
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Docker Compose for Student Projects"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="offer-category"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Category
                  </label>
                  <input
                    id="offer-category"
                    type="text"
                    list="skillswap-categories"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Coding, Design..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                  <datalist id="skillswap-categories">
                    <option value="Coding" />
                    <option value="Design" />
                    <option value="Music" />
                    <option value="Academics" />
                    <option value="Languages" />
                    <option value="Productivity" />
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="offer-level"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Level
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SkillLevel)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="offer-duration"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Duration
                  </label>
                  <select
                    id="offer-duration"
                    value={durationMinutes}
                    onChange={(e) =>
                      setDurationMinutes(Number(e.target.value) as SessionDuration)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-cost"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Credit Cost (1–5)
                  </label>
                  <input
                    id="offer-cost"
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    value={creditCost}
                    onChange={(e) => setCreditCost(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Dynamic Future Slots */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Future Time Slots ({slotInputs.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-200 dark:hover:bg-indigo-900"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Slot
                  </button>
                </div>

                {slotInputs.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-center text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
                    No slots added. Add at least one future time slot to publish.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {slotInputs.map((slotVal, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <label htmlFor={`offer-slot-${index}`} className="sr-only">
                          Slot {index + 1} start date and time
                        </label>
                        <input
                          id={`offer-slot-${index}`}
                          type="datetime-local"
                          value={slotVal}
                          onChange={(e) => handleSlotChange(index, e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(index)}
                          aria-label={`Remove slot ${index + 1}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-400 dark:hover:border-rose-800 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-600/30 focus:outline-none dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                Publish Skill Offer
              </button>
            </div>
          </form>
        </div>

        {/* Incoming Bookings on Mentor's Offers */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Incoming Bookings ({incomingBookings.length})
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Sorted chronologically by start time. Sessions can be marked completed once their
                  scheduled start time has passed.
                </p>
              </div>
              <a
                href={GOOGLE_CALENDAR_HOME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 dark:hover:bg-cyan-900/60"
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                Google Calendar
                <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
              </a>
            </div>

            {incomingBookings.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  No incoming bookings for {activeMemberName} yet.
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  When learners book slots on your offers, they will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {incomingBookings.map((session) => {
                  const hasStarted = Date.now() >= session.startTimeMs;
                  return (
                    <div
                      key={session.id}
                      className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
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
                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            +{session.creditsCost} Cr on completion
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {session.offerTitle}
                        </h4>

                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Learner:{' '}
                          <strong className="font-semibold text-slate-800 dark:text-slate-100">
                            {session.learnerName}
                          </strong>{' '}
                          · {formatDateTimeRange(session.startTimeMs, session.endTimeMs)}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {session.status === 'Booked' && (
                          <>
                            <a
                              href={buildGoogleCalendarEventUrl(session)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-2 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 dark:hover:bg-cyan-900/60"
                            >
                              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                              Calendar
                            </a>
                            <button
                              type="button"
                              onClick={() => onCompleteSession(session.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition focus:ring-2 focus:ring-indigo-600/20 focus:outline-none ${
                                hasStarted
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                              }`}
                            >
                              <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Mark Completed
                            </button>
                          </>
                        )}
                        {session.status === 'Completed' && (
                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            +{session.creditsCost} Cr Earned
                          </span>
                        )}
                        {session.status === 'Cancelled' && (
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Cancelled by learner
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

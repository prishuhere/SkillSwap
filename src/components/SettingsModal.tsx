import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Info,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { STUDENT_ROLL_NUMBER } from '../config';
import {
  computeMemberBalance,
  getMemberActiveBookingCount,
} from '../state/skillSwapService';
import { MAX_ACTIVE_BOOKINGS, SkillSwapState, ThemeMode } from '../types/skillswap';

interface SettingsModalProps {
  isOpen: boolean;
  state: SkillSwapState;
  theme: ThemeMode;
  onClose: () => void;
  onSwitchMember: (memberId: string) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onResetDemo: () => void;
  onExportCsv: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function SettingsModal({
  isOpen,
  state,
  theme,
  onClose,
  onSwitchMember,
  onChangeTheme,
  onResetDemo,
  onExportCsv,
}: SettingsModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmingReset(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 id="settings-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Settings &amp; Account Switcher
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Switch demo members, toggle theme, export ledger CSV, or reset demo data.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="space-y-6 overflow-y-auto p-5">
          {/* 1. Instagram-style Account Switcher */}
          <section aria-labelledby="settings-accounts-heading">
            <div className="mb-2.5 flex items-center justify-between">
              <h3
                id="settings-accounts-heading"
                className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400"
              >
                Switch Demo Account
              </h3>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {state.members.length} student accounts
              </span>
            </div>

            <div className="space-y-2">
              {state.members.map((member) => {
                const isActive = member.id === activeMember.id;
                const balance = computeMemberBalance(state, member.id);
                const activeBookings = getMemberActiveBookingCount(state, member.id);

                return (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                      isActive
                        ? 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/50'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                        aria-hidden="true"
                      >
                        {getInitials(member.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {member.name}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                              <Check className="h-3 w-3" aria-hidden="true" />
                              Active
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                          {member.roleHint} ·{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {balance} Cr
                          </strong>{' '}
                          · {activeBookings}/{MAX_ACTIVE_BOOKINGS} bookings
                        </p>
                      </div>
                    </div>

                    {isActive ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        <UserCheck className="h-4 w-4" aria-hidden="true" />
                        Selected
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchMember(member.id);
                          onClose();
                        }}
                        className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-indigo-500 dark:hover:bg-indigo-950"
                      >
                        Switch
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. Appearance (Light / Dark Mode) */}
          <section aria-labelledby="settings-appearance-heading">
            <h3
              id="settings-appearance-heading"
              className="mb-2.5 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400"
            >
              Appearance
            </h3>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-800/60">
              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={() => onChangeTheme('light')}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
                Light Mode
              </button>
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={() => onChangeTheme('dark')}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-white shadow-xs ring-1 ring-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Moon className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                Dark Mode
              </button>
            </div>
          </section>

          {/* 3. Data Utilities: Export CSV & Reset Demo */}
          <section aria-labelledby="settings-utilities-heading">
            <h3
              id="settings-utilities-heading"
              className="mb-2.5 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400"
            >
              Ledger &amp; Demo Data
            </h3>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Export Ledger (CSV)
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Download {activeMember.name}&apos;s credit transactions as a CSV file.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Export CSV
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-3 dark:border-rose-900/60 dark:bg-rose-950/30">
                <div>
                  <p className="text-sm font-semibold text-rose-950 dark:text-rose-200">
                    Reset Demo Data
                  </p>
                  <p className="text-xs text-rose-800 dark:text-rose-300">
                    Restore initial seeded members, offers, slots, sessions, and ledgers.
                  </p>
                </div>

                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset Demo Data
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDemo();
                        setConfirmingReset(false);
                        onClose();
                      }}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 4. Rules & Roll Number Info */}
          <section
            aria-labelledby="settings-rules-heading"
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <h3
                  id="settings-rules-heading"
                  className="text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200"
                >
                  Rules &amp; Student Info
                </h3>
              </div>
              <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                Roll No: {STUDENT_ROLL_NUMBER}
              </span>
            </div>

            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
                <span>
                  <strong>10 Starting Credits:</strong> Every member begins with 10 credits;
                  current balance always equals <code>10 + sum(ledger)</code>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
                <span>
                  <strong>Max 3 Active Bookings:</strong> A learner can hold at most 3{' '}
                  <code>Booked</code> sessions at once, with no overlapping time windows.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
                <span>
                  <strong>2-Hour Cancellation Rule:</strong> Cancelling &ge; 2 hours before start
                  refunds 100%; under 2 hours refunds 50% rounded down.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
                <span>
                  <strong>Earning Credits:</strong> Mentors earn credits by clicking{' '}
                  <strong>Mark Completed</strong> in Mentor Desk after the scheduled start time.
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

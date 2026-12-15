import { ArrowDownLeft, ArrowUpRight, RotateCcw, Wallet } from 'lucide-react';
import { computeMemberBalance } from '../state/skillSwapService';
import { AppTab, LedgerEntry, STARTING_CREDITS, SkillSwapState } from '../types/skillswap';
import { formatTimestamp } from '../utils/format';
import { EarnCreditsCallout } from './EarnCreditsCallout';

interface WalletViewProps {
  state: SkillSwapState;
  onNavigate: (tab: AppTab) => void;
}

export function WalletView({ state, onNavigate }: WalletViewProps) {
  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];
  const currentBalance = computeMemberBalance(state, activeMember.id);

  const memberEntries: LedgerEntry[] = state.ledger
    .filter((entry) => entry.memberId === activeMember.id)
    .sort((a, b) => b.timestamp - a.timestamp);

  const netLedger = memberEntries.reduce((sum, entry) => sum + entry.amountDelta, 0);
  const totalEarned = memberEntries
    .filter((e) => e.type === 'EARNING')
    .reduce((sum, e) => sum + e.amountDelta, 0);
  const totalRefunded = memberEntries
    .filter((e) => e.type === 'REFUND')
    .reduce((sum, e) => sum + e.amountDelta, 0);
  const totalSpent = memberEntries
    .filter((e) => e.type === 'BOOKING')
    .reduce((sum, e) => sum + Math.abs(e.amountDelta), 0);

  const typeBadge = (type: LedgerEntry['type']) => {
    switch (type) {
      case 'BOOKING':
        return {
          label: 'Booking',
          classes:
            'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200',
          Icon: ArrowUpRight,
        };
      case 'REFUND':
        return {
          label: 'Refund',
          classes:
            'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
          Icon: RotateCcw,
        };
      case 'EARNING':
        return {
          label: 'Earning',
          classes:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
          Icon: ArrowDownLeft,
        };
    }
  };

  return (
    <section aria-label="Credit Wallet and Ledger" className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Credit Wallet &amp; Ledger
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Every credit change is reconciled directly from starting balance plus ledger entries for{' '}
          <span className="font-semibold text-slate-900 dark:text-white">
            {activeMember.name}
          </span>
          .
        </p>
      </div>

      {/* Balance & Reconciliation Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-800/70 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Available Balance
            </span>
            <Wallet className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {currentBalance}{' '}
            <span className="text-base font-semibold text-slate-600 dark:text-slate-300">
              Credit{currentBalance === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mt-2 text-xs font-medium text-indigo-700 dark:text-indigo-300">
            {STARTING_CREDITS} starting{' '}
            {netLedger >= 0 ? `+ ${netLedger}` : `- ${Math.abs(netLedger)}`} net ledger ={' '}
            {currentBalance} credits
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Ledger Reconciliation Breakdown
          </h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/70">
              <dt className="text-xs text-slate-600 dark:text-slate-300">Starter Grant</dt>
              <dd className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                +{STARTING_CREDITS} Cr
              </dd>
            </div>
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/40">
              <dt className="text-xs text-emerald-800 dark:text-emerald-200">Mentor Earnings</dt>
              <dd className="mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-300">
                +{totalEarned} Cr
              </dd>
            </div>
            <div className="rounded-lg border border-amber-100 bg-amber-50/70 p-3 dark:border-amber-900/60 dark:bg-amber-950/40">
              <dt className="text-xs text-amber-800 dark:text-amber-200">Refunds</dt>
              <dd className="mt-1 text-lg font-bold text-amber-700 dark:text-amber-300">
                +{totalRefunded} Cr
              </dd>
            </div>
            <div className="rounded-lg border border-rose-100 bg-rose-50/70 p-3 dark:border-rose-900/60 dark:bg-rose-950/40">
              <dt className="text-xs text-rose-800 dark:text-rose-200">Bookings Spent</dt>
              <dd className="mt-1 text-lg font-bold text-rose-700 dark:text-rose-300">
                -{totalSpent} Cr
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* How to Earn Credits Guidance */}
      <EarnCreditsCallout balance={currentBalance} onNavigate={onNavigate} />

      {/* Transaction History */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Transaction History ({memberEntries.length})
          </h3>
        </div>

        {memberEntries.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No transactions yet.
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Book a skill session or complete a mentoring session to see ledger activity here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Date &amp; Time
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Type
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Offer &amp; Details
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Credit Change
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {memberEntries.map((entry) => {
                  const badge = typeBadge(entry.type);
                  const BadgeIcon = badge.Icon;
                  const signedDelta =
                    entry.amountDelta > 0 ? `+${entry.amountDelta}` : `${entry.amountDelta}`;

                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5 text-xs whitespace-nowrap text-slate-600 dark:text-slate-400">
                        {formatTimestamp(entry.timestamp)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${badge.classes}`}
                        >
                          <BadgeIcon className="h-3 w-3" aria-hidden="true" />
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {entry.offerTitle}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {entry.note}
                        </div>
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-mono text-sm font-bold whitespace-nowrap ${
                          entry.amountDelta > 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {signedDelta} Cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

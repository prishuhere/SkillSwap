import { ArrowDownLeft, ArrowUpRight, RotateCcw, Wallet } from 'lucide-react';
import { computeMemberBalance } from '../state/skillSwapService';
import { LedgerEntry, STARTING_CREDITS, SkillSwapState } from '../types/skillswap';
import { formatTimestamp } from '../utils/format';

interface WalletViewProps {
  state: SkillSwapState;
}

export function WalletView({ state }: WalletViewProps) {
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
          classes: 'border-rose-200 bg-rose-50 text-rose-700',
          Icon: ArrowUpRight,
        };
      case 'REFUND':
        return {
          label: 'Refund',
          classes: 'border-amber-200 bg-amber-50 text-amber-800',
          Icon: RotateCcw,
        };
      case 'EARNING':
        return {
          label: 'Earning',
          classes: 'border-emerald-200 bg-emerald-50 text-emerald-700',
          Icon: ArrowDownLeft,
        };
    }
  };

  return (
    <section aria-label="Credit Wallet and Ledger">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">Credit Wallet &amp; Ledger</h2>
        <p className="text-sm text-slate-600">
          Every credit change is reconciled directly from starting balance plus ledger entries for{' '}
          <span className="font-semibold text-slate-900">{activeMember.name}</span>.
        </p>
      </div>

      {/* Balance & Reconciliation Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Available Balance
            </span>
            <Wallet className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {currentBalance}{' '}
            <span className="text-base font-semibold text-slate-600">
              Credit{currentBalance === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mt-2 text-xs font-medium text-indigo-700">
            {STARTING_CREDITS} starting {netLedger >= 0 ? `+ ${netLedger}` : `- ${Math.abs(netLedger)}`}{' '}
            net ledger = {currentBalance} credits
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            Ledger Reconciliation Breakdown
          </h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <dt className="text-xs text-slate-600">Starter Grant</dt>
              <dd className="mt-1 text-lg font-bold text-slate-900">+{STARTING_CREDITS} Cr</dd>
            </div>
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-3">
              <dt className="text-xs text-emerald-800">Mentor Earnings</dt>
              <dd className="mt-1 text-lg font-bold text-emerald-700">+{totalEarned} Cr</dd>
            </div>
            <div className="rounded-lg border border-amber-100 bg-amber-50/70 p-3">
              <dt className="text-xs text-amber-800">Refunds</dt>
              <dd className="mt-1 text-lg font-bold text-amber-700">+{totalRefunded} Cr</dd>
            </div>
            <div className="rounded-lg border border-rose-100 bg-rose-50/70 p-3">
              <dt className="text-xs text-rose-800">Bookings Spent</dt>
              <dd className="mt-1 text-lg font-bold text-rose-700">-{totalSpent} Cr</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Transaction History */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">
            Transaction History ({memberEntries.length})
          </h3>
        </div>

        {memberEntries.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-slate-900">No transactions yet.</p>
            <p className="mt-1 text-xs text-slate-600">
              Book a skill session or complete a mentoring session to see ledger activity here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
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
              <tbody className="divide-y divide-slate-100">
                {memberEntries.map((entry) => {
                  const badge = typeBadge(entry.type);
                  const BadgeIcon = badge.Icon;
                  const signedDelta =
                    entry.amountDelta > 0 ? `+${entry.amountDelta}` : `${entry.amountDelta}`;

                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 text-xs whitespace-nowrap text-slate-600">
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
                        <div className="font-semibold text-slate-900">{entry.offerTitle}</div>
                        <div className="text-xs text-slate-600">{entry.note}</div>
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-mono text-sm font-bold whitespace-nowrap ${
                          entry.amountDelta > 0 ? 'text-emerald-700' : 'text-rose-700'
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

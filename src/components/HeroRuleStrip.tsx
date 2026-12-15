import { Clock, Coins, ShieldCheck, Users } from 'lucide-react';
import { STUDENT_ROLL_NUMBER } from '../config';

const RULES = [
  {
    title: '10 Credits Starter',
    description: 'Every new member starts with 10 credits.',
    icon: Coins,
  },
  {
    title: 'Max 3 Active Bookings',
    description: 'Up to 3 active (Booked) sessions per learner.',
    icon: Users,
  },
  {
    title: '2-Hour Refund Rule',
    description: '100% refund at/above 2 hours; 50% rounded down under 2 hours.',
    icon: ShieldCheck,
  },
  {
    title: '1 Hour = 1 Time Credit',
    description: 'Peer exchange using time credits instead of money.',
    icon: Clock,
  },
];

export function HeroRuleStrip() {
  return (
    <section
      aria-label="Platform Overview and Rules"
      className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <span>Peer-to-Peer Campus Time Bank</span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                |
              </span>
              <span className="text-indigo-700 dark:text-indigo-300">
                Roll No: {STUDENT_ROLL_NUMBER}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Teach what you know. Learn what you need.
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Exchange hands-on student mentoring sessions using fair time credits instead of
              money—every credit earned teaching unlocks learning from another peer.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RULES.map((rule) => {
            const Icon = rule.icon;
            return (
              <div
                key={rule.title}
                className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-indigo-700"
              >
                <div
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-xs font-bold tracking-wide text-slate-900 uppercase dark:text-slate-100">
                    {rule.title}
                  </h2>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-300">
                    {rule.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

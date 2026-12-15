import { ArrowDown, Briefcase, Clock, ShieldCheck, Users } from 'lucide-react';
import { STUDENT_ROLL_NUMBER } from '../config';
import { AppTab } from '../types/skillswap';
import { TimeCreditIcon } from './TimeCreditBadge';

interface HeroRuleStripProps {
  onNavigate?: (tab: AppTab) => void;
}

const RULES = [
  {
    title: '10 Credits Starter',
    description: 'Every new member starts with 10 credits.',
    type: 'credit' as const,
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

export function HeroRuleStrip({ onNavigate }: HeroRuleStripProps) {
  return (
    <section
      aria-label="Platform Overview and Rules"
      className="border-b border-slate-200/80 bg-gradient-to-b from-transparent to-white/60 dark:to-slate-950/50"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Spacious 2-Column Hero */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <span>Peer-to-Peer Campus Time Bank</span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                |
              </span>
              <span className="text-indigo-700 dark:text-indigo-300">
                Roll No: {STUDENT_ROLL_NUMBER}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
              <span className="sr-only">Teach what you know. Learn what you need.</span>
              <span aria-hidden="true">
                {'Teach what you know. Learn what you need.'.split(' ').map((w, i) => (
                  <span key={i} className="animate-word" style={{ ['--i' as string]: i }}>
                    {w}&nbsp;
                  </span>
                ))}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Exchange hands-on student mentoring sessions using fair time credits instead of
              money—every credit earned teaching unlocks learning from another peer.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#workspace-main"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                Explore Marketplace
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('mentor');
                    document
                      .getElementById('workspace-main')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <Briefcase className="h-4 w-4 text-indigo-600 dark:text-cyan-400" aria-hidden="true" />
                  Teach &amp; Earn Credits
                </button>
              )}
            </div>
          </div>

          {/* Interactive 3D Time-Credit Prism Diorama */}
          <div className="lg:col-span-5">
            <div aria-hidden="true" className="h-72 sm:h-80" />
          </div>
        </div>

        {/* Breathing Room Rule Strip */}
        <div className="mt-14 grid grid-cols-1 gap-4 border-t border-slate-100 pt-10 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          {RULES.map((rule) => {
            const Icon = 'icon' in rule ? rule.icon : null;
            return (
              <div
                key={rule.title}
                data-fx
                className="flex items-start gap-3.5 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4.5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-indigo-700"
              >
                <div
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400"
                  aria-hidden="true"
                >
                  {rule.type === 'credit' ? (
                    <TimeCreditIcon className="h-5 w-5" />
                  ) : (
                    Icon && <Icon className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h2 className="text-xs font-bold tracking-wide text-slate-900 uppercase dark:text-slate-100">
                    {rule.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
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

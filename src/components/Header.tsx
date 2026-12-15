import {
  BookOpen,
  Briefcase,
  CalendarDays,
  ExternalLink,
  Moon,
  RotateCcw,
  Settings,
  Store,
  Sun,
  Wallet,
} from 'lucide-react';
import { STUDENT_ROLL_NUMBER } from '../config';
import { AppTab, Member, SkillSwapState, ThemeMode } from '../types/skillswap';
import { computeMemberBalance } from '../state/skillSwapService';
import { GOOGLE_CALENDAR_HOME_URL } from '../utils/format';
import { LiveClock } from './LiveClock';
import { SkillSwapLogo } from './SkillSwapLogo';

interface HeaderProps {
  state: SkillSwapState;
  activeTab: AppTab;
  activeBookingCount: number;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  onTabChange: (tab: AppTab) => void;
  onSwitchMember: (memberId: string) => void;
  onResetDemo: () => void;
  onOpenSettings: () => void;
}

export function Header({
  state,
  activeTab,
  activeBookingCount,
  theme,
  onChangeTheme,
  onTabChange,
  onSwitchMember,
  onResetDemo,
  onOpenSettings,
}: HeaderProps) {
  const activeMember: Member =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];

  const navItems: {
    id: AppTab;
    label: string;
    icon: typeof Store;
  }[] = [
    { id: 'marketplace', label: 'Marketplace', icon: Store },
    { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
    { id: 'sessions', label: `My Sessions (${activeBookingCount}/3)`, icon: BookOpen },
    { id: 'mentor', label: 'Mentor Desk', icon: Briefcase },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-900/95">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Logo on Left, Real-Time Clock + Light/Dark Toggle on Top Right */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5">
          <div className="group flex items-center gap-3">
            <div className="flex shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white px-2 py-1 shadow-2xs dark:border-slate-700 dark:bg-slate-950">
              <SkillSwapLogo className="h-9 w-auto" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Skill<span className="text-cyan-600 dark:text-cyan-400">Swap</span>
                </span>
                <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                  Roll No: {STUDENT_ROLL_NUMBER}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Peer Skill Exchange &amp; Time-Credit Platform
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <LiveClock />

            <div
              role="group"
              aria-label="Color theme toggle"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/90 p-0.5 dark:border-slate-700 dark:bg-slate-800/90"
            >
              <button
                type="button"
                aria-label="Light theme"
                aria-pressed={theme === 'light'}
                onClick={() => onChangeTheme('light')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Sun className="h-3 w-3 text-amber-500" aria-hidden="true" />
                Light
              </button>
              <button
                type="button"
                aria-label="Dark theme"
                aria-pressed={theme === 'dark'}
                onClick={() => onChangeTheme('dark')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-white shadow-2xs ring-1 ring-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Moon className="h-3 w-3 text-indigo-400" aria-hidden="true" />
                Dark
              </button>
            </div>
          </div>
        </div>

        {/* Second Row: Nav Tabs Left, Compact Actions Right */}
        <div className="flex flex-col gap-2 border-t border-slate-100 py-2 xl:flex-row xl:items-center xl:justify-between dark:border-slate-800">
          <nav aria-label="Primary Navigation" className="flex flex-wrap items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition focus:outline-none ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-800">
              <label
                htmlFor="demo-member-switcher"
                className="text-xs font-semibold whitespace-nowrap text-slate-700 dark:text-slate-200"
              >
                Active Member:
              </label>
              <select
                id="demo-member-switcher"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
              >
                {state.members.map((member) => {
                  const balance = computeMemberBalance(state, member.id);
                  return (
                    <option key={member.id} value={member.id}>
                      {member.name} ({balance} Cr)
                    </option>
                  );
                })}
              </select>
            </div>

            <a
              href={GOOGLE_CALENDAR_HOME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-cyan-800 transition hover:bg-cyan-100 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 dark:hover:bg-cyan-900/60"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Google Calendar
              <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-indigo-800 transition hover:bg-indigo-100 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200 dark:hover:bg-indigo-900"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Settings
            </button>

            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Demo
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

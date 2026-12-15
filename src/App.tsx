import { useEffect, useState } from 'react';
import { Background3DScene, pulseScene } from './components/Background3DScene';
import { FeedbackBanner } from './components/FeedbackBanner';
import { Header } from './components/Header';
import { HeroRuleStrip } from './components/HeroRuleStrip';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { SettingsModal } from './components/SettingsModal';
import { WalletView } from './components/WalletView';
import {
  bookSlot,
  buildLedgerCsv,
  cancelSession,
  completeSession,
  computeMemberBalance,
  createOffer,
  getActiveMember,
  getMemberActiveBookingCount,
  loadState,
  loadTheme,
  rateSession,
  resetDemo,
  saveTheme,
  switchMember,
} from './state/skillSwapService';
import {
  AppTab,
  CreateOfferInput,
  FeedbackMessage,
  MutationResult,
  SkillSwapState,
  ThemeMode,
} from './types/skillswap';

export function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<AppTab>('marketplace');
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    let current: HTMLElement | null = null;
    let rafMove = 0;
    let rafScroll = 0;
    let lastEvent: PointerEvent | null = null;

    const reset = (el: HTMLElement | null) => {
      if (!el) return;
      el.removeAttribute('data-hovering');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };

    const applyMove = () => {
      rafMove = 0;
      const e = lastEvent;
      if (!e) return;
      const el = (e.target as HTMLElement | null)?.closest?.('[data-fx]') as HTMLElement | null;
      if (el !== current) {
        reset(current);
        current = el;
      }
      if (!el) return;
      el.setAttribute('data-hovering', 'true');
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
      el.style.setProperty('--rx', `${(0.5 - y) * 4.5}deg`);
      el.style.setProperty('--ry', `${(x - 0.5) * 5.5}deg`);
    };

    const onMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!rafMove) {
        rafMove = window.requestAnimationFrame(applyMove);
      }
    };

    const onScroll = () => {
      if (rafScroll) return;
      rafScroll = window.requestAnimationFrame(() => {
        rafScroll = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        document.documentElement.style.setProperty(
          '--progress',
          String(max > 0 ? window.scrollY / max : 0)
        );
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafMove) window.cancelAnimationFrame(rafMove);
      if (rafScroll) window.cancelAnimationFrame(rafScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    pulseScene(0.4);
  };

  const activeMember = getActiveMember(state);
  const activeBalance = computeMemberBalance(state, activeMember.id);
  const activeBookingCount = getMemberActiveBookingCount(state, activeMember.id);

  const applyMutation = (result: MutationResult): boolean => {
    setState(result.state);
    setFeedback(result.feedback);
    if (result.ok && result.feedback.kind === 'success') pulseScene(1);
    return result.ok;
  };

  const handleSwitchMember = (memberId: string) => {
    applyMutation(switchMember(state, memberId));
  };

  const handleResetDemo = () => {
    applyMutation(resetDemo());
  };

  const handleBookSlot = (offerId: string, slotId: string) => {
    applyMutation(bookSlot(state, offerId, slotId));
  };

  const handleCancelSession = (sessionId: string) => {
    applyMutation(cancelSession(state, sessionId));
  };

  const handleRateSession = (sessionId: string, rating: number) => {
    applyMutation(rateSession(state, sessionId, rating));
  };

  const handleCreateOffer = (input: CreateOfferInput): boolean => {
    return applyMutation(createOffer(state, input));
  };

  const handleCompleteSession = (sessionId: string) => {
    applyMutation(completeSession(state, sessionId));
  };

  const handleChangeTheme = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    setFeedback({
      id: `fb-theme-${Date.now()}`,
      kind: 'success',
      message: `Switched appearance to ${nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}.`,
    });
  };

  const handleExportCsv = () => {
    const csv = buildLedgerCsv(state, activeMember.id);
    const entryCount = state.ledger.filter((e) => e.memberId === activeMember.id).length;
    const slug = activeMember.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `skillswap-ledger-${slug}.csv`;

    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback for non-browser test environments
    }

    setFeedback({
      id: `fb-csv-${Date.now()}`,
      kind: 'success',
      message: `Exported ${entryCount} ledger entr${entryCount === 1 ? 'y' : 'ies'} for ${activeMember.name} (${filename}).`,
    });
  };

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div
        aria-hidden="true"
        className="scroll-progress fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400"
      />
      <Background3DScene />

      <div className="relative z-10">
        <Header
          state={state}
          activeTab={activeTab}
          activeBookingCount={activeBookingCount}
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onTabChange={handleTabChange}
          onSwitchMember={handleSwitchMember}
          onResetDemo={handleResetDemo}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <HeroRuleStrip onNavigate={setActiveTab} />

        <main
          id="workspace-main"
          className="mx-auto max-w-7xl scroll-mt-28 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

          {activeTab === 'marketplace' && (
            <MarketplaceView
              offers={state.offers}
              activeMemberId={activeMember.id}
              activeBalance={activeBalance}
              onBookSlot={handleBookSlot}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletView state={state} onNavigate={setActiveTab} />
          )}

          {activeTab === 'sessions' && (
            <MySessionsView
              sessions={state.sessions}
              activeMemberId={activeMember.id}
              activeMemberName={activeMember.name}
              onCancelSession={handleCancelSession}
              onRateSession={handleRateSession}
            />
          )}

          {activeTab === 'mentor' && (
            <MentorDeskView
              sessions={state.sessions}
              activeMemberId={activeMember.id}
              activeMemberName={activeMember.name}
              onCreateOffer={handleCreateOffer}
              onCompleteSession={handleCompleteSession}
            />
          )}
        </main>
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        state={state}
        theme={theme}
        onClose={() => setIsSettingsOpen(false)}
        onSwitchMember={handleSwitchMember}
        onChangeTheme={handleChangeTheme}
        onResetDemo={handleResetDemo}
        onExportCsv={handleExportCsv}
      />
    </div>
  );
}

export default App;

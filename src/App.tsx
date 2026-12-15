import { useEffect, useState } from 'react';
import { Background3DScene } from './components/Background3DScene';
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

  const activeMember = getActiveMember(state);
  const activeBalance = computeMemberBalance(state, activeMember.id);
  const activeBookingCount = getMemberActiveBookingCount(state, activeMember.id);

  const applyMutation = (result: MutationResult): boolean => {
    setState(result.state);
    setFeedback(result.feedback);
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
      <Background3DScene />

      <div className="relative z-10">
        <Header
          state={state}
          activeTab={activeTab}
          activeBookingCount={activeBookingCount}
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onTabChange={setActiveTab}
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

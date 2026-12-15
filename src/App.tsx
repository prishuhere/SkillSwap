import { useState } from 'react';
import { FeedbackBanner } from './components/FeedbackBanner';
import { Header } from './components/Header';
import { HeroRuleStrip } from './components/HeroRuleStrip';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { WalletView } from './components/WalletView';
import {
  bookSlot,
  cancelSession,
  completeSession,
  createOffer,
  getActiveMember,
  getMemberActiveBookingCount,
  loadState,
  rateSession,
  resetDemo,
  switchMember,
} from './state/skillSwapService';
import {
  AppTab,
  CreateOfferInput,
  FeedbackMessage,
  MutationResult,
  SkillSwapState,
} from './types/skillswap';

export function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeTab, setActiveTab] = useState<AppTab>('marketplace');
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const activeMember = getActiveMember(state);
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        state={state}
        activeTab={activeTab}
        activeBookingCount={activeBookingCount}
        onTabChange={setActiveTab}
        onSwitchMember={handleSwitchMember}
        onResetDemo={handleResetDemo}
      />

      <HeroRuleStrip />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

        {activeTab === 'marketplace' && (
          <MarketplaceView
            offers={state.offers}
            activeMemberId={activeMember.id}
            onBookSlot={handleBookSlot}
          />
        )}

        {activeTab === 'wallet' && <WalletView state={state} />}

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
  );
}

export default App;

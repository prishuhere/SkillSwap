export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const STORAGE_KEY = 'skillswap_state_v1';
export const THEME_STORAGE_KEY = 'skillswap_theme_v1';

export type ThemeMode = 'light' | 'dark';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type SessionDuration = 30 | 60;
export type SessionStatus = 'Booked' | 'Completed' | 'Cancelled';
export type LedgerEntryType = 'BOOKING' | 'REFUND' | 'EARNING';
export type AppTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor';
export type SortOption = 'rating_desc' | 'cost_asc' | 'cost_desc';

export interface Member {
  id: string;
  name: string;
  roleHint: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amountDelta: number;
  timestamp: number;
  sessionId: string;
  offerTitle: string;
  note: string;
}

export interface OfferSlot {
  id: string;
  startTimeMs: number;
  endTimeMs: number;
  bookedByMemberId: string | null;
  bookingId: string | null;
}

export interface Offer {
  id: string;
  mentorId: string;
  mentorName: string;
  title: string;
  category: string;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  ratingSum: number;
  ratingCount: number;
  averageRating: number;
  slots: OfferSlot[];
}

export interface Session {
  id: string;
  bookingId: string;
  offerId: string;
  offerTitle: string;
  category: string;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  slotId: string;
  startTimeMs: number;
  endTimeMs: number;
  creditsCost: number;
  status: SessionStatus;
  refundedCredits: number;
  rating: number | null;
}

export interface SkillSwapState {
  members: Member[];
  activeMemberId: string;
  offers: Offer[];
  sessions: Session[];
  ledger: LedgerEntry[];
  nextSequence: number;
}

export type FeedbackKind = 'success' | 'error' | 'warning';

export interface FeedbackMessage {
  id: string;
  kind: FeedbackKind;
  message: string;
}

export interface MutationResult {
  ok: boolean;
  state: SkillSwapState;
  feedback: FeedbackMessage;
}

export interface CreateOfferInput {
  title: string;
  category: string;
  level: SkillLevel;
  durationMinutes: number;
  creditCost: number;
  slotStartTimesMs: number[];
}

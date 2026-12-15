import {
  CreateOfferInput,
  FeedbackKind,
  FeedbackMessage,
  LedgerEntry,
  MAX_ACTIVE_BOOKINGS,
  Member,
  MutationResult,
  Offer,
  OfferSlot,
  STARTING_CREDITS,
  STORAGE_KEY,
  Session,
  SkillSwapState,
  THEME_STORAGE_KEY,
  ThemeMode,
} from '../types/skillswap';
import { createSeedState } from './seedData';

const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

function makeFeedback(kind: FeedbackKind, message: string, nowMs: number = Date.now()): FeedbackMessage {
  return {
    id: `fb-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    message,
  };
}

function fail(state: SkillSwapState, message: string, kind: FeedbackKind = 'error', nowMs: number = Date.now()): MutationResult {
  return {
    ok: false,
    state,
    feedback: makeFeedback(kind, message, nowMs),
  };
}

export function computeMemberBalance(state: SkillSwapState, memberId: string): number {
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amountDelta, 0);
  return STARTING_CREDITS + ledgerSum;
}

export function getMemberActiveBookingCount(state: SkillSwapState, memberId: string): number {
  return state.sessions.filter(
    (session) => session.learnerId === memberId && session.status === 'Booked'
  ).length;
}

export function getOpenSlots(offer: Offer, nowMs: number = Date.now()): OfferSlot[] {
  return offer.slots
    .filter((slot) => slot.bookedByMemberId === null && slot.startTimeMs > nowMs)
    .sort((a, b) => a.startTimeMs - b.startTimeMs);
}

export function getActiveMember(state: SkillSwapState): Member {
  return (
    state.members.find((m) => m.id === state.activeMemberId) ??
    state.members[0]
  );
}

export function loadState(nowMs: number = Date.now()): SkillSwapState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedState(nowMs);
      saveState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<SkillSwapState>;
    if (
      !parsed ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.sessions) ||
      !Array.isArray(parsed.ledger) ||
      typeof parsed.activeMemberId !== 'string' ||
      typeof parsed.nextSequence !== 'number'
    ) {
      const seeded = createSeedState(nowMs);
      saveState(seeded);
      return seeded;
    }
    return parsed as SkillSwapState;
  } catch {
    const seeded = createSeedState(nowMs);
    saveState(seeded);
    return seeded;
  }
}

export function saveState(state: SkillSwapState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

function escapeCsvField(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildLedgerCsv(state: SkillSwapState, memberId: string): string {
  const member = state.members.find((m) => m.id === memberId);
  const memberName = member ? member.name : memberId;
  const entries = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => b.timestamp - a.timestamp);

  const header = [
    'Entry ID',
    'Timestamp (ISO)',
    'Member',
    'Type',
    'Signed Credit Change',
    'Session ID',
    'Offer Title',
    'Note',
  ].join(',');

  const rows = entries.map((entry) => {
    const signedDelta =
      entry.amountDelta > 0 ? `+${entry.amountDelta}` : `${entry.amountDelta}`;
    return [
      escapeCsvField(entry.id),
      escapeCsvField(new Date(entry.timestamp).toISOString()),
      escapeCsvField(memberName),
      escapeCsvField(entry.type),
      escapeCsvField(signedDelta),
      escapeCsvField(entry.sessionId),
      escapeCsvField(entry.offerTitle),
      escapeCsvField(entry.note),
    ].join(',');
  });

  return [header, ...rows].join('\n');
}

export function switchMember(
  state: SkillSwapState,
  memberId: string,
  nowMs: number = Date.now()
): MutationResult {
  const target = state.members.find((m) => m.id === memberId);
  if (!target) {
    return fail(state, 'Selected demo member was not found.', 'error', nowMs);
  }
  const nextState: SkillSwapState = {
    ...state,
    activeMemberId: target.id,
  };
  saveState(nextState);
  const balance = computeMemberBalance(nextState, target.id);
  return {
    ok: true,
    state: nextState,
    feedback: makeFeedback(
      'success',
      `Switched active member to ${target.name} (${balance} credits available).`,
      nowMs
    ),
  };
}

export function resetDemo(nowMs: number = Date.now()): MutationResult {
  const seeded = createSeedState(nowMs);
  saveState(seeded);
  return {
    ok: true,
    state: seeded,
    feedback: makeFeedback(
      'success',
      'Demo data reset to the initial seeded state in localStorage.',
      nowMs
    ),
  };
}

export function bookSlot(
  state: SkillSwapState,
  offerId: string,
  slotId: string,
  nowMs: number = Date.now()
): MutationResult {
  const learner = getActiveMember(state);
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return fail(state, 'This skill offer could not be found.', 'error', nowMs);
  }

  // 1. Self-booking block
  if (offer.mentorId === learner.id) {
    return fail(state, 'You cannot book your own skill offer.', 'error', nowMs);
  }

  // 2. Past or already-taken slot block
  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot || slot.bookedByMemberId !== null || slot.startTimeMs <= nowMs) {
    return fail(state, 'This time slot is unavailable or already in the past.', 'error', nowMs);
  }

  // 3. Insufficient credits block
  const learnerBalance = computeMemberBalance(state, learner.id);
  if (learnerBalance < offer.creditCost) {
    return fail(
      state,
      `Insufficient credits: this session costs ${offer.creditCost} credits, and you have ${learnerBalance}.`,
      'error',
      nowMs
    );
  }

  // 4. Active booking limit block
  const activeCount = getMemberActiveBookingCount(state, learner.id);
  if (activeCount >= MAX_ACTIVE_BOOKINGS) {
    return fail(
      state,
      'Booking limit reached: you can hold at most 3 active bookings at a time.',
      'error',
      nowMs
    );
  }

  // 5. Overlapping session block
  const hasOverlap = state.sessions.some(
    (other) =>
      other.learnerId === learner.id &&
      other.status === 'Booked' &&
      slot.startTimeMs < other.endTimeMs &&
      slot.endTimeMs > other.startTimeMs
  );
  if (hasOverlap) {
    return fail(
      state,
      'Time conflict: you already have a booked session during this time window.',
      'error',
      nowMs
    );
  }

  const seq = state.nextSequence;
  const bookingId = `BK-${seq}`;
  const sessionId = `ses-${seq}`;

  const updatedOffers = state.offers.map((o) => {
    if (o.id !== offer.id) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === slot.id
          ? { ...s, bookedByMemberId: learner.id, bookingId }
          : s
      ),
    };
  });

  const newSession: Session = {
    id: sessionId,
    bookingId,
    offerId: offer.id,
    offerTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: learner.id,
    learnerName: learner.name,
    slotId: slot.id,
    startTimeMs: slot.startTimeMs,
    endTimeMs: slot.endTimeMs,
    creditsCost: offer.creditCost,
    status: 'Booked',
    refundedCredits: 0,
    rating: null,
  };

  const newLedgerEntry: LedgerEntry = {
    id: `led-${seq}`,
    memberId: learner.id,
    type: 'BOOKING',
    amountDelta: -offer.creditCost,
    timestamp: nowMs,
    sessionId,
    offerTitle: offer.title,
    note: `Booked session ${bookingId} with ${offer.mentorName}`,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    sessions: [newSession, ...state.sessions],
    ledger: [newLedgerEntry, ...state.ledger],
    nextSequence: seq + 1,
  };

  saveState(nextState);
  return {
    ok: true,
    state: nextState,
    feedback: makeFeedback(
      'success',
      `Booking confirmed! ID ${bookingId} for "${offer.title}" (${offer.creditCost} credit${offer.creditCost === 1 ? '' : 's'} deducted).`,
      nowMs
    ),
  };
}

export function cancelSession(
  state: SkillSwapState,
  sessionId: string,
  nowMs: number = Date.now()
): MutationResult {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return fail(state, 'Session not found.', 'error', nowMs);
  }
  if (session.status !== 'Booked') {
    return fail(
      state,
      `Only active Booked sessions can be cancelled (current status: ${session.status}).`,
      'error',
      nowMs
    );
  }

  const hoursUntilStart = (session.startTimeMs - nowMs) / HOUR_MS;
  const isFullRefund = hoursUntilStart >= 2;
  const refundAmount = isFullRefund
    ? session.creditsCost
    : Math.floor(session.creditsCost * 0.5);

  const seq = state.nextSequence;

  const updatedSessions = state.sessions.map((s) =>
    s.id === session.id
      ? {
          ...s,
          status: 'Cancelled' as const,
          refundedCredits: refundAmount,
        }
      : s
  );

  // Release the slot back to the marketplace
  const updatedOffers = state.offers.map((offer) => {
    if (offer.id !== session.offerId) return offer;
    return {
      ...offer,
      slots: offer.slots.map((slot) =>
        slot.id === session.slotId
          ? { ...slot, bookedByMemberId: null, bookingId: null }
          : slot
      ),
    };
  });

  const nextLedger = [...state.ledger];
  if (refundAmount > 0) {
    nextLedger.unshift({
      id: `led-${seq}`,
      memberId: session.learnerId,
      type: 'REFUND',
      amountDelta: refundAmount,
      timestamp: nowMs,
      sessionId: session.id,
      offerTitle: session.offerTitle,
      note: isFullRefund
        ? `100% refund for ${session.bookingId} (cancelled >= 2h before start)`
        : `50% rounded-down refund for ${session.bookingId} (cancelled < 2h before start)`,
    });
  }

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    sessions: updatedSessions,
    ledger: nextLedger,
    nextSequence: seq + 1,
  };

  saveState(nextState);
  const ruleLabel = isFullRefund
    ? '100% refund (>= 2h notice)'
    : '50% rounded-down refund (< 2h notice)';

  return {
    ok: true,
    state: nextState,
    feedback: makeFeedback(
      'success',
      `Session ${session.bookingId} cancelled. ${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded (${ruleLabel}), and the slot is open again.`,
      nowMs
    ),
  };
}

export function completeSession(
  state: SkillSwapState,
  sessionId: string,
  nowMs: number = Date.now()
): MutationResult {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return fail(state, 'Session not found.', 'error', nowMs);
  }
  if (session.status === 'Cancelled') {
    return fail(state, 'Cancelled sessions cannot be marked as completed.', 'error', nowMs);
  }
  if (session.status === 'Completed') {
    return fail(state, 'This session is already marked as completed.', 'warning', nowMs);
  }
  if (nowMs < session.startTimeMs) {
    return fail(
      state,
      'You can only mark a session as completed after its scheduled start time.',
      'error',
      nowMs
    );
  }

  const seq = state.nextSequence;
  const updatedSessions = state.sessions.map((s) =>
    s.id === session.id ? { ...s, status: 'Completed' as const } : s
  );

  const earningEntry: LedgerEntry = {
    id: `led-${seq}`,
    memberId: session.mentorId,
    type: 'EARNING',
    amountDelta: session.creditsCost,
    timestamp: nowMs,
    sessionId: session.id,
    offerTitle: session.offerTitle,
    note: `Completed mentoring session ${session.bookingId} for ${session.learnerName}`,
  };

  const nextState: SkillSwapState = {
    ...state,
    sessions: updatedSessions,
    ledger: [earningEntry, ...state.ledger],
    nextSequence: seq + 1,
  };

  saveState(nextState);
  return {
    ok: true,
    state: nextState,
    feedback: makeFeedback(
      'success',
      `Session ${session.bookingId} marked completed! ${session.mentorName} earned +${session.creditsCost} credit${session.creditsCost === 1 ? '' : 's'}.`,
      nowMs
    ),
  };
}

export function rateSession(
  state: SkillSwapState,
  sessionId: string,
  rating: number,
  nowMs: number = Date.now()
): MutationResult {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return fail(state, 'Session not found.', 'error', nowMs);
  }
  if (session.status !== 'Completed') {
    return fail(state, 'Only completed sessions can be rated.', 'error', nowMs);
  }
  if (session.rating !== null) {
    return fail(state, 'You have already rated this session.', 'warning', nowMs);
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail(state, 'Rating must be an integer between 1 and 5.', 'error', nowMs);
  }

  const updatedSessions = state.sessions.map((s) =>
    s.id === session.id ? { ...s, rating } : s
  );

  const updatedOffers = state.offers.map((offer) => {
    if (offer.id !== session.offerId) return offer;
    const nextSum = offer.ratingSum + rating;
    const nextCount = offer.ratingCount + 1;
    return {
      ...offer,
      ratingSum: nextSum,
      ratingCount: nextCount,
      averageRating: Number((nextSum / nextCount).toFixed(1)),
    };
  });

  const nextState: SkillSwapState = {
    ...state,
    sessions: updatedSessions,
    offers: updatedOffers,
  };

  saveState(nextState);
  return {
    ok: true,
    state: nextState,
    feedback: makeFeedback(
      'success',
      `Thanks for rating "${session.offerTitle}" ${rating}/5!`,
      nowMs
    ),
  };
}

export function createOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  nowMs: number = Date.now()
): MutationResult {
  const mentor = getActiveMember(state);
  const title = input.title.trim();
  const category = input.category.trim();

  if (!title) {
    return fail(state, 'Offer title is required.', 'error', nowMs);
  }
  if (!category) {
    return fail(state, 'Offer category is required.', 'error', nowMs);
  }
  if (input.durationMinutes !== 30 && input.durationMinutes !== 60) {
    return fail(state, 'Duration must be either 30 or 60 minutes.', 'error', nowMs);
  }
  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return fail(state, 'Credit cost must be a whole number from 1 to 5.', 'error', nowMs);
  }
  if (!Array.isArray(input.slotStartTimesMs) || input.slotStartTimesMs.length === 0) {
    return fail(state, 'Please add at least one future time slot.', 'error', nowMs);
  }

  for (const startMs of input.slotStartTimesMs) {
    if (!Number.isFinite(startMs) || startMs <= nowMs) {
      return fail(state, 'All offer time slots must be valid dates in the future.', 'error', nowMs);
    }
  }

  const uniqueSortedStarts = Array.from(new Set(input.slotStartTimesMs)).sort((a, b) => a - b);
  const seq = state.nextSequence;
  const offerId = `off-${seq}`;
  const duration = input.durationMinutes;

  const slots: OfferSlot[] = uniqueSortedStarts.map((startMs, index) => ({
    id: `slot-${seq}-${index + 1}`,
    startTimeMs: startMs,
    endTimeMs: startMs + duration * MINUTE_MS,
    bookedByMemberId: null,
    bookingId: null,
  }));

  const newOffer: Offer = {
    id: offerId,
    mentorId: mentor.id,
    mentorName: mentor.name,
    title,
    category,
    level: input.level,
    durationMinutes: duration,
    creditCost: input.creditCost,
    ratingSum: 0,
    ratingCount: 0,
    averageRating: 0,
    slots,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextSequence: seq + 1,
  };

  saveState(nextState);
  return {
    ok: true,
    state: nextState,
    feedback: makeFeedback(
      'success',
      `Published "${title}" with ${slots.length} open slot${slots.length === 1 ? '' : 's'}!`,
      nowMs
    ),
  };
}

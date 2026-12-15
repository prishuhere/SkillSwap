import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedState } from './seedData';
import {
  bookSlot,
  buildLedgerCsv,
  cancelSession,
  completeSession,
  computeMemberBalance,
  createOffer,
  getMemberActiveBookingCount,
  getOpenSlots,
  loadState,
  loadTheme,
  rateSession,
  resetDemo,
  saveTheme,
  switchMember,
} from './skillSwapService';
import { STORAGE_KEY, THEME_STORAGE_KEY } from '../types/skillswap';

const BASE_NOW = new Date('2026-12-15T10:00:00Z').getTime();

describe('skillSwapService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds 4 members, 12+ offers, and reconciles all balances strictly from ledger', () => {
    const state = createSeedState(BASE_NOW);
    expect(state.members.length).toBeGreaterThanOrEqual(4);
    expect(state.offers.length).toBeGreaterThanOrEqual(12);

    expect(computeMemberBalance(state, 'mem-aarav')).toBe(2);
    expect(computeMemberBalance(state, 'mem-priya')).toBe(15);
    expect(computeMemberBalance(state, 'mem-vikram')).toBe(5);
    expect(computeMemberBalance(state, 'mem-ananya')).toBe(1);

    expect(getMemberActiveBookingCount(state, 'mem-vikram')).toBe(3);
    const figma = state.offers.find((o) => o.id === 'off-figma')!;
    expect(getOpenSlots(figma, BASE_NOW)).toHaveLength(0);
  });

  it('blocks self-booking with exact message', () => {
    const state = createSeedState(BASE_NOW);
    const res = bookSlot(state, 'off-ts-react', 'slot-ts-1', BASE_NOW);
    expect(res.ok).toBe(false);
    expect(res.feedback.message).toBe('You cannot book your own skill offer.');
    expect(computeMemberBalance(res.state, 'mem-aarav')).toBe(2);
  });

  it('blocks past or already-booked slots', () => {
    const state = createSeedState(BASE_NOW);

    // Already booked slot on Priya's offer (booked by Aarav)
    const bookedRes = bookSlot(state, 'off-figma', 'slot-figma-1', BASE_NOW);
    expect(bookedRes.ok).toBe(false);
    expect(bookedRes.feedback.message).toBe('This time slot is unavailable or already in the past.');

    // Past slot (move now past slot-a11y-2 which is +6h, booked by Aarav on Priya's offer)
    const pastRes = bookSlot(state, 'off-a11y', 'slot-a11y-2', BASE_NOW + 7 * 60 * 60 * 1000);
    expect(pastRes.ok).toBe(false);
    expect(pastRes.feedback.message).toBe('This time slot is unavailable or already in the past.');
  });

  it('blocks booking when learner has insufficient credits', () => {
    const state = switchMember(createSeedState(BASE_NOW), 'mem-ananya', BASE_NOW).state;
    // Ananya has 1 credit; off-ableton costs 4
    const res = bookSlot(state, 'off-ableton', 'slot-ableton-2', BASE_NOW);
    expect(res.ok).toBe(false);
    expect(res.feedback.message).toBe(
      'Insufficient credits: this session costs 4 credits, and you have 1.'
    );
  });

  it('blocks booking when learner holds 3 active bookings', () => {
    const state = switchMember(createSeedState(BASE_NOW), 'mem-vikram', BASE_NOW).state;
    // Vikram has 5 credits and 3 active bookings
    const res = bookSlot(state, 'off-notion', 'slot-notion-1', BASE_NOW);
    expect(res.ok).toBe(false);
    expect(res.feedback.message).toBe(
      'Booking limit reached: you can hold at most 3 active bookings at a time.'
    );
  });

  it('blocks booking on overlapping time window', () => {
    const state = createSeedState(BASE_NOW);
    // Aarav has BK-1001 at +5h..+6h; off-spanish slot-spanish-1 is also +5h..+6h and costs 2 credits (Aarav has 2)
    const res = bookSlot(state, 'off-spanish', 'slot-spanish-1', BASE_NOW);
    expect(res.ok).toBe(false);
    expect(res.feedback.message).toBe(
      'Time conflict: you already have a booked session during this time window.'
    );
  });

  it('books open slot, deducts learner immediately without crediting mentor, and persists', () => {
    const state = switchMember(createSeedState(BASE_NOW), 'mem-priya', BASE_NOW).state;
    const mentorBalanceBefore = computeMemberBalance(state, 'mem-ananya');
    const learnerBalanceBefore = computeMemberBalance(state, 'mem-priya');

    const res = bookSlot(state, 'off-notion', 'slot-notion-1', BASE_NOW);
    expect(res.ok).toBe(true);
    expect(res.feedback.message).toContain('BK-1010');

    expect(computeMemberBalance(res.state, 'mem-priya')).toBe(learnerBalanceBefore - 1);
    expect(computeMemberBalance(res.state, 'mem-ananya')).toBe(mentorBalanceBefore);

    const reloaded = loadState(BASE_NOW);
    expect(computeMemberBalance(reloaded, 'mem-priya')).toBe(learnerBalanceBefore - 1);
    const offer = reloaded.offers.find((o) => o.id === 'off-notion')!;
    expect(offer.slots.find((s) => s.id === 'slot-notion-1')?.bookedByMemberId).toBe('mem-priya');
  });

  it('enforces 2-hour refund rule (>= 2h full refund, < 2h 50% rounded down) and reopens slot', () => {
    const state = createSeedState(BASE_NOW);

    // ses-1 is +5h, cost 3 -> full 3-credit refund
    const resFull = cancelSession(state, 'ses-1', BASE_NOW);
    expect(resFull.ok).toBe(true);
    expect(computeMemberBalance(resFull.state, 'mem-aarav')).toBe(5);
    const figma = resFull.state.offers.find((o) => o.id === 'off-figma')!;
    expect(getOpenSlots(figma, BASE_NOW)).toHaveLength(1);

    // ses-2 is +1h, cost 3 -> floor(3 * 0.5) = 1-credit refund
    const resHalf = cancelSession(resFull.state, 'ses-2', BASE_NOW);
    expect(resHalf.ok).toBe(true);
    expect(computeMemberBalance(resHalf.state, 'mem-aarav')).toBe(6);
    const cancelledSes2 = resHalf.state.sessions.find((s) => s.id === 'ses-2')!;
    expect(cancelledSes2.refundedCredits).toBe(1);
    expect(cancelledSes2.status).toBe('Cancelled');

    // Re-cancelling is blocked
    const reCancel = cancelSession(resHalf.state, 'ses-2', BASE_NOW);
    expect(reCancel.ok).toBe(false);
  });

  it('blocks early or cancelled completion and credits mentor on valid completion', () => {
    const state = createSeedState(BASE_NOW);

    // Early completion blocked (ses-1 is +5h)
    const earlyRes = completeSession(state, 'ses-1', BASE_NOW);
    expect(earlyRes.ok).toBe(false);
    expect(earlyRes.feedback.message).toBe(
      'You can only mark a session as completed after its scheduled start time.'
    );

    // Cancelled completion blocked
    const cancelledState = cancelSession(state, 'ses-1', BASE_NOW).state;
    const cancelledComplete = completeSession(cancelledState, 'ses-1', BASE_NOW + 6 * 60 * 60 * 1000);
    expect(cancelledComplete.ok).toBe(false);
    expect(cancelledComplete.feedback.message).toBe(
      'Cancelled sessions cannot be marked as completed.'
    );

    // Valid completion (ses-4 is -30m, mentor Aarav, cost 2)
    const aaravBefore = computeMemberBalance(state, 'mem-aarav');
    const validRes = completeSession(state, 'ses-4', BASE_NOW);
    expect(validRes.ok).toBe(true);
    expect(computeMemberBalance(validRes.state, 'mem-aarav')).toBe(aaravBefore + 2);
  });

  it('allows single rating on completed session, updates offer average, and blocks duplicate rating', () => {
    const state = createSeedState(BASE_NOW);

    // Duplicate rating on ses-3 blocked
    const dupRes = rateSession(state, 'ses-3', 4, BASE_NOW);
    expect(dupRes.ok).toBe(false);
    expect(dupRes.feedback.message).toBe('You have already rated this session.');

    // Complete ses-4 then rate it
    const completed = completeSession(state, 'ses-4', BASE_NOW).state;
    const dsaBefore = completed.offers.find((o) => o.id === 'off-dsa')!;
    expect(dsaBefore.ratingCount).toBe(2);

    const rated = rateSession(completed, 'ses-4', 5, BASE_NOW);
    expect(rated.ok).toBe(true);
    const dsaAfter = rated.state.offers.find((o) => o.id === 'off-dsa')!;
    expect(dsaAfter.ratingCount).toBe(3);
    expect(dsaAfter.averageRating).toBe(4.8);
  });

  it('validates createOffer strictly and persists valid new offers', () => {
    const state = createSeedState(BASE_NOW);
    const futureSlot = BASE_NOW + 24 * 60 * 60 * 1000;

    expect(
      createOffer(
        state,
        {
          title: '   ',
          category: 'Coding',
          level: 'Beginner',
          durationMinutes: 60,
          creditCost: 2,
          slotStartTimesMs: [futureSlot],
        },
        BASE_NOW
      ).ok
    ).toBe(false);

    expect(
      createOffer(
        state,
        {
          title: 'Docker Basics',
          category: 'Coding',
          level: 'Beginner',
          durationMinutes: 45,
          creditCost: 2,
          slotStartTimesMs: [futureSlot],
        },
        BASE_NOW
      ).ok
    ).toBe(false);

    expect(
      createOffer(
        state,
        {
          title: 'Docker Basics',
          category: 'Coding',
          level: 'Beginner',
          durationMinutes: 60,
          creditCost: 6,
          slotStartTimesMs: [futureSlot],
        },
        BASE_NOW
      ).ok
    ).toBe(false);

    expect(
      createOffer(
        state,
        {
          title: 'Docker Basics',
          category: 'Coding',
          level: 'Beginner',
          durationMinutes: 60,
          creditCost: 2,
          slotStartTimesMs: [BASE_NOW - 1000],
        },
        BASE_NOW
      ).ok
    ).toBe(false);

    const valid = createOffer(
      state,
      {
        title: 'Docker Compose Workshop',
        category: 'Coding',
        level: 'Intermediate',
        durationMinutes: 30,
        creditCost: 2,
        slotStartTimesMs: [futureSlot],
      },
      BASE_NOW
    );
    expect(valid.ok).toBe(true);
    expect(valid.state.offers[0].mentorId).toBe('mem-aarav');
    expect(valid.state.offers[0].slots[0].endTimeMs - valid.state.offers[0].slots[0].startTimeMs).toBe(
      30 * 60 * 1000
    );
  });

  it('resets demo state cleanly in localStorage', () => {
    const state = createSeedState(BASE_NOW);
    const modified = cancelSession(state, 'ses-1', BASE_NOW).state;
    expect(computeMemberBalance(modified, 'mem-aarav')).toBe(5);

    const reset = resetDemo(BASE_NOW);
    expect(reset.ok).toBe(true);
    expect(computeMemberBalance(reset.state, 'mem-aarav')).toBe(2);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });

  it('builds CSV export for active member ledger and persists theme preference', () => {
    const state = createSeedState(BASE_NOW);
    const csv = buildLedgerCsv(state, 'mem-aarav');
    const lines = csv.split('\n');
    expect(lines[0]).toContain('Entry ID,Timestamp (ISO),Member,Type,Signed Credit Change');
    expect(lines.length).toBe(4); // header + 3 entries for Aarav
    expect(csv).toContain('Aarav Sharma,BOOKING,-3');

    expect(loadTheme()).toBe('light');
    saveTheme('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(loadTheme()).toBe('dark');
  });
});

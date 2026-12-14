import { describe, it, expect } from 'vitest';
import { createSeedData } from '../data/seedData';
import {
  bookSession,
  buildLedgerCsv,
  cancelBooking,
  completeSession,
  computeMemberBalance,
  computeMentorLeaderboard,
  computeOfferRating,
  createOffer,
  getMemberLedgerSummary,
  getOpenFutureSlotsCount,
  getRecommendedOffers,
  rateSession,
} from './skillSwapEngine';

describe('SkillSwap Centralized Domain Engine & Seed Invariants', () => {
  const BASE_NOW = 1_800_000_000_000;

  it('seeds >= 12 diverse offers, at least 1 fully booked offer, and exact ledger reconciliation', () => {
    const state = createSeedData(BASE_NOW);
    expect(state.offers.length).toBeGreaterThanOrEqual(12);
    for (const offer of state.offers) {
      expect(offer.coverImage).toContain('https://images.unsplash.com/');
      expect(offer.mentorBio).toBeTruthy();
      expect(offer.mentorAvatar).toContain('https://images.unsplash.com/');
    }

    const fullyBooked = state.offers.filter(
      (o) => getOpenFutureSlotsCount(o, BASE_NOW) === 0
    );
    expect(fullyBooked.length).toBeGreaterThanOrEqual(1);

    for (const member of state.members) {
      expect(member.balance).toBeUndefined(); // No mutable balance stored on member
      const summary = getMemberLedgerSummary(state.ledger, member.id);
      expect(summary.startingCredits).toBe(10);
      expect(summary.isReconciled).toBe(true);
      expect(summary.computedBalance).toBe(10 + summary.ledgerSum);
    }

    // Specific seeded demo member balances
    expect(computeMemberBalance(state.ledger, 'mem-1')).toBe(4); // Maya Lin
    expect(computeMemberBalance(state.ledger, 'mem-2')).toBe(3); // Liam Vance (3 active bookings)
    expect(computeMemberBalance(state.ledger, 'mem-4')).toBe(10); // Sora Takahashi (0 bookings)
  });

  it('Checklist #2: Booking a 3-credit session with 10 credits reduces balance to 7 & adds BOOKING ledger', () => {
    const state = createSeedData(BASE_NOW);
    const res = bookSession({
      state,
      learnerId: 'mem-4', // Sora has 10 credits
      offerId: 'off-1', // cost 3
      slotId: 'off-1-s3', // open future slot
      now: BASE_NOW,
    });
    expect(res.ok).toBe(true);
    expect(res.newBalance).toBe(7);
    expect(computeMemberBalance(res.state.ledger, 'mem-4')).toBe(7);
    expect(res.state.ledger[0]).toMatchObject({
      memberId: 'mem-4',
      type: 'BOOKING',
      amount: -3,
      bookingId: res.booking.id,
    });
    // Mentor NOT credited yet
    expect(computeMemberBalance(res.state.ledger, 'mem-1')).toBe(4);
  });

  it('Checklist #3: Booking a 5-credit session with 4 credits is blocked', () => {
    const state = createSeedData(BASE_NOW);
    const res = bookSession({
      state,
      learnerId: 'mem-1', // Maya has 4 credits
      offerId: 'off-4', // cost 5
      slotId: 'off-4-s1',
      now: BASE_NOW,
    });
    expect(res.ok).toBe(false);
    expect(res.code).toBe('INSUFFICIENT_CREDITS');
  });

  it('Checklist #4: Booking own offer is blocked', () => {
    const state = createSeedData(BASE_NOW);
    const res = bookSession({
      state,
      learnerId: 'mem-1',
      offerId: 'off-1', // Maya's own offer
      slotId: 'off-1-s3',
      now: BASE_NOW,
    });
    expect(res.ok).toBe(false);
    expect(res.code).toBe('SELF_BOOKING');
  });

  it('Checklist #5: Booking an already-taken or past slot is blocked', () => {
    const state = createSeedData(BASE_NOW);
    // Taken slot
    const takenRes = bookSession({
      state,
      learnerId: 'mem-4',
      offerId: 'off-2',
      slotId: 'off-2-s1', // booked by BK-1003
      now: BASE_NOW,
    });
    expect(takenRes.ok).toBe(false);
    expect(takenRes.code).toBe('SLOT_TAKEN');

    // Past open slot (add a past open slot via custom state)
    const stateWithPastSlot = {
      ...state,
      offers: state.offers.map((o) =>
        o.id === 'off-4'
          ? {
              ...o,
              slots: [
                ...o.slots,
                { id: 'past-open', startTime: BASE_NOW - 60000, isBooked: false, bookingId: null },
              ],
            }
          : o
      ),
    };
    const pastRes = bookSession({
      state: stateWithPastSlot,
      learnerId: 'mem-3',
      offerId: 'off-4',
      slotId: 'past-open',
      now: BASE_NOW,
    });
    expect(pastRes.ok).toBe(false);
    expect(pastRes.code).toBe('SLOT_PAST');
  });

  it('Checklist #6: Holding 3 active bookings and trying a 4th is blocked', () => {
    const state = createSeedData(BASE_NOW);
    // Liam (mem-2) has 3 credits and 3 active Booked sessions
    const res = bookSession({
      state,
      learnerId: 'mem-2',
      offerId: 'off-12', // cost 1 (has enough credits)
      slotId: 'off-12-s2',
      now: BASE_NOW,
    });
    expect(res.ok).toBe(false);
    expect(res.code).toBe('ACTIVE_LIMIT');
  });

  it('Checklist #7: Booking two overlapping sessions is blocked', () => {
    const state = createSeedData(BASE_NOW);
    // Maya (mem-1) has BK-1004 at [+5h, +6h); off-12-s1 is at +5h30m (duration 30m)
    const res = bookSession({
      state,
      learnerId: 'mem-1',
      offerId: 'off-12',
      slotId: 'off-12-s1',
      now: BASE_NOW,
    });
    expect(res.ok).toBe(false);
    expect(res.code).toBe('TIME_OVERLAP');
  });

  it('Checklist #8: Cancelling 5 hours before start (cost 3) refunds 3 credits and reopens slot', () => {
    const state = createSeedData(BASE_NOW);
    const res = cancelBooking({
      state,
      actorId: 'mem-1',
      bookingId: 'BK-1004', // starts in +5h, cost 3
      now: BASE_NOW,
    });
    expect(res.ok).toBe(true);
    expect(res.isFullRefund).toBe(true);
    expect(res.refundAmount).toBe(3);
    expect(res.newBalance).toBe(7);

    const reopenedSlot = res.state.offers
      .find((o) => o.id === 'off-3')
      .slots.find((s) => s.id === 'off-3-s1');
    expect(reopenedSlot.isBooked).toBe(false);
    expect(reopenedSlot.bookingId).toBeNull();
  });

  it('Checklist #9: Cancelling 1 hour before start (cost 3) refunds 1 credit (Math.floor(3/2)) and reopens slot', () => {
    const state = createSeedData(BASE_NOW);
    const res = cancelBooking({
      state,
      actorId: 'mem-1',
      bookingId: 'BK-1003', // starts in +1h, cost 3
      now: BASE_NOW,
    });
    expect(res.ok).toBe(true);
    expect(res.isFullRefund).toBe(false);
    expect(res.refundAmount).toBe(1);
    expect(res.newBalance).toBe(5);

    const reopenedSlot = res.state.offers
      .find((o) => o.id === 'off-2')
      .slots.find((s) => s.id === 'off-2-s1');
    expect(reopenedSlot.isBooked).toBe(false);
  });

  it('Checklist #10: Cancelling a Completed session is blocked', () => {
    const state = createSeedData(BASE_NOW);
    const res = cancelBooking({
      state,
      actorId: 'mem-1',
      bookingId: 'BK-1007', // Completed
      now: BASE_NOW,
    });
    expect(res.ok).toBe(false);
    expect(res.code).toBe('ALREADY_COMPLETED');
  });

  it('Checklist #11 & #12: Mentor completion blocked before start time, allowed after start time & credits mentor', () => {
    const state = createSeedData(BASE_NOW);
    // BK-1002 starts in +4h -> blocked
    const earlyRes = completeSession({
      state,
      mentorId: 'mem-1',
      bookingId: 'BK-1002',
      now: BASE_NOW,
    });
    expect(earlyRes.ok).toBe(false);
    expect(earlyRes.code).toBe('BEFORE_START_TIME');

    // BK-1001 started 30m ago -> succeeds and adds +3 EARNING
    const okRes = completeSession({
      state,
      mentorId: 'mem-1',
      bookingId: 'BK-1001',
      now: BASE_NOW,
    });
    expect(okRes.ok).toBe(true);
    expect(okRes.earned).toBe(3);
    expect(okRes.newBalance).toBe(7); // Maya had 4 -> +3 = 7
    expect(okRes.state.ledger[0]).toMatchObject({
      memberId: 'mem-1',
      type: 'EARNING',
      amount: 3,
      bookingId: 'BK-1001',
    });

    // Cannot mark Cancelled session completed
    const cancelFirst = cancelBooking({
      state,
      actorId: 'mem-5',
      bookingId: 'BK-1002',
      now: BASE_NOW,
    });
    const completeCancelled = completeSession({
      state: cancelFirst.state,
      mentorId: 'mem-1',
      bookingId: 'BK-1002',
      now: BASE_NOW + 10 * 3600 * 1000,
    });
    expect(completeCancelled.ok).toBe(false);
    expect(completeCancelled.code).toBe('CANCELLED_CANNOT_COMPLETE');
  });

  it('Checklist #13: Rating a Completed session works once, updates average, and blocks second rating', () => {
    const state = createSeedData(BASE_NOW);
    const first = rateSession({
      state,
      learnerId: 'mem-1',
      bookingId: 'BK-1007', // Completed, unrated
      rating: 5,
      now: BASE_NOW,
    });
    expect(first.ok).toBe(true);
    expect(computeOfferRating('off-8', first.state.bookings)).toEqual({
      averageRating: 5,
      ratingCount: 1,
    });

    const second = rateSession({
      state: first.state,
      learnerId: 'mem-1',
      bookingId: 'BK-1007',
      rating: 2,
      now: BASE_NOW,
    });
    expect(second.ok).toBe(false);
    expect(second.code).toBe('ALREADY_RATED');
  });

  it('Checklist #14: Creating an offer with no time slots is rejected', () => {
    const state = createSeedData(BASE_NOW);
    const res = createOffer({
      state,
      mentorId: 'mem-1',
      title: 'Rust Ownership Workshop',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [],
      now: BASE_NOW,
    });
    expect(res.ok).toBe(false);
    expect(res.code).toBe('NO_SLOTS');

    const validRes = createOffer({
      state,
      mentorId: 'mem-1',
      title: 'Rust Ownership Workshop',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [BASE_NOW + 7200_000],
      now: BASE_NOW,
    });
    expect(validRes.ok).toBe(true);
    expect(validRes.offer.slots.length).toBe(1);
    expect(validRes.offer.coverImage).toContain('https://images.unsplash.com/');
  });

  it('Optional Enhancements: Recommendations, Leaderboard ranking, and CSV export', () => {
    const state = createSeedData(BASE_NOW);

    // Recommendations for mem-1 (has booked Music, Design, Academics)
    const mayaRecs = getRecommendedOffers({
      offers: state.offers,
      bookings: state.bookings,
      activeMemberId: 'mem-1',
      now: BASE_NOW,
    });
    expect(mayaRecs.hasBookedBefore).toBe(true);
    expect(mayaRecs.offers.every((o) => o.mentorId !== 'mem-1')).toBe(true);

    // Recommendations for mem-4 (0 bookings)
    const soraRecs = getRecommendedOffers({
      offers: state.offers,
      bookings: state.bookings,
      activeMemberId: 'mem-4',
      now: BASE_NOW,
    });
    expect(soraRecs.hasBookedBefore).toBe(false);

    // Leaderboard
    const leaderboard = computeMentorLeaderboard(state.members, state.offers, state.bookings);
    expect(leaderboard[0].member.id).toBe('mem-5'); // Kiran Patel has 2 completed sessions

    // CSV export
    const summary = getMemberLedgerSummary(state.ledger, 'mem-1');
    const csv = buildLedgerCsv(summary.entries, 'Maya Lin');
    expect(csv).toContain('Date/Time,Member,Type,Booking ID,Skill Title,Signed Amount,Note');
    expect(csv).toContain('BK-1003');
  });
});

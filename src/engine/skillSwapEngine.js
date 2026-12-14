import { getCategoryCoverImage } from '../utils/categoryMedia';

/**
 * Centralized SkillSwap Domain Engine
 * Pure functions governing credit integrity, booking validation, interval overlap,
 * 2-hour refund tiers, mentor completion checks, rating locks, and ledger reconciliation.
 */

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;
export const ALLOWED_DURATIONS = [30, 60];
export const CATEGORIES = ['Programming', 'Languages', 'Music', 'Design', 'Academics'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

/**
 * Computes a member's balance strictly from starting credits + sum of all ledger entries.
 * Never trusts or stores a mutable balance field on member objects.
 */
export function computeMemberBalance(ledger, memberId) {
  const sum = ledger.reduce((acc, entry) => {
    return entry.memberId === memberId ? acc + Number(entry.amount || 0) : acc;
  }, 0);
  return STARTING_CREDITS + sum;
}

/**
 * Returns full reconciled wallet details for a member, newest ledger entries first.
 */
export function getMemberLedgerSummary(ledger, memberId) {
  const entries = ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => {
      if (b.timestamp !== a.timestamp) return b.timestamp - a.timestamp;
      return String(b.id).localeCompare(String(a.id));
    });

  const ledgerSum = entries.reduce((acc, entry) => acc + Number(entry.amount || 0), 0);
  const computedBalance = computeMemberBalance(ledger, memberId);
  const isReconciled = STARTING_CREDITS + ledgerSum === computedBalance;

  return {
    startingCredits: STARTING_CREDITS,
    ledgerSum,
    computedBalance,
    isReconciled,
    entries,
  };
}

/**
 * Checks whether two half-open intervals [startA, endA) and [startB, endB) overlap.
 */
export function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

/**
 * Computes the end timestamp of a slot given offer duration in minutes.
 */
export function getSlotEndTime(slot, durationMinutes) {
  return typeof slot.endTime === 'number'
    ? slot.endTime
    : slot.startTime + durationMinutes * 60 * 1000;
}

/**
 * Returns whether a slot is open and strictly in the future relative to `now`.
 */
export function isSlotOpenFuture(slot, now = Date.now()) {
  return !slot.isBooked && slot.startTime > now;
}

/**
 * Counts how many open future slots an offer currently has.
 */
export function getOpenFutureSlotsCount(offer, now = Date.now()) {
  if (!offer?.slots) return 0;
  return offer.slots.filter((slot) => isSlotOpenFuture(slot, now)).length;
}

/**
 * Computes average rating and rating count for an offer from completed, rated bookings.
 */
export function computeOfferRating(offerId, bookings) {
  const rated = bookings.filter(
    (b) => b.offerId === offerId && b.status === 'Completed' && typeof b.rating === 'number'
  );
  if (rated.length === 0) {
    return { averageRating: 0, ratingCount: 0 };
  }
  const total = rated.reduce((sum, b) => sum + b.rating, 0);
  return {
    averageRating: Number((total / rated.length).toFixed(2)),
    ratingCount: rated.length,
  };
}

/**
 * Returns personalized open offer recommendations based on categories previously booked by the member.
 */
export function getRecommendedOffers({ offers, bookings, activeMemberId, now = Date.now() }) {
  const memberBookings = bookings.filter((b) => b.learnerId === activeMemberId);
  if (memberBookings.length === 0) {
    return { hasBookedBefore: false, categories: [], offers: [] };
  }

  const offerCategoryById = new Map(offers.map((o) => [o.id, o.category]));
  const bookedCategories = new Set();
  for (const booking of memberBookings) {
    const cat = booking.category || offerCategoryById.get(booking.offerId);
    if (cat) bookedCategories.add(cat);
  }

  const recommended = offers
    .filter((offer) => {
      if (offer.mentorId === activeMemberId) return false;
      if (!bookedCategories.has(offer.category)) return false;
      return getOpenFutureSlotsCount(offer, now) > 0;
    })
    .sort((a, b) => {
      const ratingA = computeOfferRating(a.id, bookings).averageRating;
      const ratingB = computeOfferRating(b.id, bookings).averageRating;
      if (ratingB !== ratingA) return ratingB - ratingA;
      return getOpenFutureSlotsCount(b, now) - getOpenFutureSlotsCount(a, now);
    });

  return {
    hasBookedBefore: true,
    categories: Array.from(bookedCategories),
    offers: recommended,
  };
}

/**
 * Validates and executes a session booking.
 * Enforces all 5 mandatory booking rules:
 * 1. Insufficient credits
 * 2. Slot unavailable or in the past
 * 3. Active booking limit (max 3 Booked sessions)
 * 4. Overlapping time interval [start, end)
 * 5. Self-booking (learnerId === offer.mentorId)
 */
export function bookSession({ state, learnerId, offerId, slotId, now = Date.now() }) {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Active member not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot not found.' };
  }

  // Rule 5: Self-booking block
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      code: 'SELF_BOOKING',
      error: 'You cannot book your own skill offer.',
    };
  }

  // Rule 2: Slot unavailable or in the past
  if (slot.isBooked) {
    return {
      ok: false,
      code: 'SLOT_TAKEN',
      error: 'This time slot has already been booked by another learner.',
    };
  }
  if (slot.startTime <= now) {
    return {
      ok: false,
      code: 'SLOT_PAST',
      error: 'This time slot is in the past and can no longer be booked.',
    };
  }

  // Rule 1: Insufficient credits
  const currentBalance = computeMemberBalance(state.ledger, learnerId);
  if (currentBalance < offer.creditCost) {
    return {
      ok: false,
      code: 'INSUFFICIENT_CREDITS',
      error: `Insufficient credits: this session costs ${offer.creditCost} credit${
        offer.creditCost === 1 ? '' : 's'
      }, but your current balance is ${currentBalance}.`,
    };
  }

  // Rule 3: Active booking limit (max 3)
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      code: 'ACTIVE_LIMIT',
      error: `Active booking limit reached (${MAX_ACTIVE_BOOKINGS}/${MAX_ACTIVE_BOOKINGS}). Complete or cancel an existing session before booking another.`,
    };
  }

  // Rule 4: Overlapping time interval [start, end)
  const newStart = slot.startTime;
  const newEnd = newStart + offer.duration * 60 * 1000;
  const conflicting = activeLearnerBookings.find((b) =>
    intervalsOverlap(newStart, newEnd, b.startTime, b.endTime)
  );
  if (conflicting) {
    return {
      ok: false,
      code: 'TIME_OVERLAP',
      error: `Time overlap detected: this slot conflicts with your booked session "${conflicting.offerTitle}" (${conflicting.id}).`,
    };
  }

  // All checks passed — create booking, mark slot booked, and debit learner ledger
  const bookingId = `BK-${state.nextBookingNumber}`;
  const ledgerId = `LED-${state.nextLedgerNumber}`;

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    offerTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    learnerId,
    slotId: slot.id,
    startTime: newStart,
    endTime: newEnd,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    rating: null,
    ratedAt: null,
    createdAt: now,
  };

  const newLedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'BOOKING',
    amount: -offer.creditCost,
    bookingId,
    offerTitle: offer.title,
    note: `Booked "${offer.title}"`,
    timestamp: now,
  };

  const updatedOffers = state.offers.map((o) => {
    if (o.id !== offer.id) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === slot.id ? { ...s, isBooked: true, bookingId } : s
      ),
    };
  });

  const nextState = {
    ...state,
    offers: updatedOffers,
    bookings: [newBooking, ...state.bookings],
    ledger: [newLedgerEntry, ...state.ledger],
    nextBookingNumber: state.nextBookingNumber + 1,
    nextLedgerNumber: state.nextLedgerNumber + 1,
  };

  return {
    ok: true,
    state: nextState,
    booking: newBooking,
    newBalance: computeMemberBalance(nextState.ledger, learnerId),
  };
}

/**
 * Calculates the refund amount and tier for a booking at `now`.
 */
export function previewCancellationRefund(booking, now = Date.now()) {
  const timeUntilStart = booking.startTime - now;
  const isFullRefund = timeUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost / 2);
  return {
    isFullRefund,
    refundAmount,
    timeUntilStartMs: timeUntilStart,
  };
}

/**
 * Cancels a Booked session, applies 2-hour refund policy, frees the slot,
 * and adds a REFUND ledger entry.
 */
export function cancelBooking({ state, actorId, bookingId, now = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      code: 'ALREADY_COMPLETED',
      error: 'Completed sessions cannot be cancelled.',
    };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      code: 'ALREADY_CANCELLED',
      error: 'This session has already been cancelled.',
    };
  }

  const { isFullRefund, refundAmount } = previewCancellationRefund(booking, now);
  const ledgerId = `LED-${state.nextLedgerNumber}`;

  const refundLedgerEntry = {
    id: ledgerId,
    memberId: booking.learnerId,
    type: 'REFUND',
    amount: refundAmount,
    bookingId: booking.id,
    offerTitle: booking.offerTitle,
    note: isFullRefund
      ? `Full refund (>= 2h notice) for "${booking.offerTitle}"`
      : `50% refund (< 2h notice) for "${booking.offerTitle}"`,
    timestamp: now,
  };

  const updatedOffers = state.offers.map((offer) => {
    if (offer.id !== booking.offerId) return offer;
    return {
      ...offer,
      slots: offer.slots.map((slot) =>
        slot.id === booking.slotId
          ? { ...slot, isBooked: false, bookingId: null }
          : slot
      ),
    };
  });

  const updatedBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? {
          ...b,
          status: 'Cancelled',
          cancelledAt: now,
          refundAmount,
        }
      : b
  );

  const nextState = {
    ...state,
    offers: updatedOffers,
    bookings: updatedBookings,
    ledger: [refundLedgerEntry, ...state.ledger],
    nextLedgerNumber: state.nextLedgerNumber + 1,
  };

  return {
    ok: true,
    state: nextState,
    refundAmount,
    isFullRefund,
    newBalance: computeMemberBalance(nextState.ledger, booking.learnerId),
  };
}

/**
 * Allows the mentor to mark a Booked session as Completed ONLY if Date.now() >= startTime.
 * Credits the mentor's wallet via an EARNING ledger entry.
 */
export function completeSession({ state, mentorId, bookingId, now = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the mentor of this offer can mark it completed.' };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      code: 'CANCELLED_CANNOT_COMPLETE',
      error: 'Cancelled sessions cannot be marked as completed.',
    };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      code: 'ALREADY_COMPLETED',
      error: 'This session has already been marked as completed.',
    };
  }
  if (now < booking.startTime) {
    return {
      ok: false,
      code: 'BEFORE_START_TIME',
      error: 'Cannot mark a session as Completed before its scheduled start time.',
    };
  }

  const ledgerId = `LED-${state.nextLedgerNumber}`;
  const earningEntry = {
    id: ledgerId,
    memberId: booking.mentorId,
    type: 'EARNING',
    amount: booking.creditCost,
    bookingId: booking.id,
    offerTitle: booking.offerTitle,
    note: `Earned from teaching "${booking.offerTitle}"`,
    timestamp: now,
  };

  const updatedBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? { ...b, status: 'Completed', completedAt: now }
      : b
  );

  const nextState = {
    ...state,
    bookings: updatedBookings,
    ledger: [earningEntry, ...state.ledger],
    nextLedgerNumber: state.nextLedgerNumber + 1,
  };

  return {
    ok: true,
    state: nextState,
    earned: booking.creditCost,
    newBalance: computeMemberBalance(nextState.ledger, booking.mentorId),
  };
}

/**
 * Allows the learner to rate a Completed session (1..5 stars) exactly once.
 */
export function rateSession({ state, learnerId, bookingId, rating, now = Date.now() }) {
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, error: 'Rating must be a whole number from 1 to 5 stars.' };
  }

  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner can rate this session.' };
  }
  if (booking.status !== 'Completed') {
    return {
      ok: false,
      code: 'NOT_COMPLETED',
      error: 'You can only rate sessions once they are Completed.',
    };
  }
  if (typeof booking.rating === 'number') {
    return {
      ok: false,
      code: 'ALREADY_RATED',
      error: 'This session has already been rated. Ratings are permanently locked.',
    };
  }

  const updatedBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? { ...b, rating: numericRating, ratedAt: now }
      : b
  );

  const nextState = {
    ...state,
    bookings: updatedBookings,
  };

  return {
    ok: true,
    state: nextState,
    rating: numericRating,
    offerRating: computeOfferRating(booking.offerId, updatedBookings),
  };
}

/**
 * Validates and creates a new skill offer on the Mentor Desk.
 */
export function createOffer({
  state,
  mentorId,
  title,
  description = '',
  category,
  level,
  duration,
  creditCost,
  slotStartTimes,
  coverImage,
  now = Date.now(),
}) {
  const trimmedTitle = String(title || '').trim();
  if (trimmedTitle.length < 3) {
    return { ok: false, error: 'Please enter a skill title (at least 3 characters).' };
  }
  if (!CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid category.' };
  }
  if (!LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }
  const numericDuration = Number(duration);
  if (!ALLOWED_DURATIONS.includes(numericDuration)) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }
  const numericCost = Number(creditCost);
  if (
    !Number.isInteger(numericCost) ||
    numericCost < MIN_CREDIT_COST ||
    numericCost > MAX_CREDIT_COST
  ) {
    return { ok: false, error: 'Credit cost must be a whole number from 1 to 5.' };
  }

  if (!Array.isArray(slotStartTimes) || slotStartTimes.length === 0) {
    return {
      ok: false,
      code: 'NO_SLOTS',
      error: 'Please add at least 1 valid future time slot before publishing.',
    };
  }

  const validTimes = slotStartTimes
    .map((ts) => Number(ts))
    .filter((ts) => Number.isFinite(ts) && ts > now)
    .sort((a, b) => a - b);

  if (validTimes.length !== slotStartTimes.length || validTimes.length === 0) {
    return {
      ok: false,
      code: 'INVALID_SLOTS',
      error: 'All time slots must be valid dates/times in the future.',
    };
  }

  // Prevent duplicate/overlapping slots within the same offer
  const durationMs = numericDuration * 60 * 1000;
  for (let i = 1; i < validTimes.length; i += 1) {
    if (validTimes[i] < validTimes[i - 1] + durationMs) {
      return {
        ok: false,
        code: 'OVERLAPPING_OFFER_SLOTS',
        error: 'Time slots within the same offer cannot overlap.',
      };
    }
  }

  const offerId = `off-${state.nextOfferNumber}`;
  const slots = validTimes.map((startTime, idx) => ({
    id: `${offerId}-slot-${idx + 1}`,
    startTime,
    isBooked: false,
    bookingId: null,
  }));

  const mentor = state.members.find((m) => m.id === mentorId);
  const newOffer = {
    id: offerId,
    mentorId,
    mentorBio: mentor?.bio || mentor?.headline || '',
    mentorAvatar: mentor?.avatarUrl || '',
    title: trimmedTitle,
    description:
      String(description || '').trim() ||
      `Interactive ${numericDuration}-minute ${level.toLowerCase()} peer mentoring session.`,
    category,
    level,
    duration: numericDuration,
    creditCost: numericCost,
    coverImage:
      String(coverImage || '').trim() ||
      getCategoryCoverImage(category, state.nextOfferNumber),
    slots,
    createdAt: now,
  };

  const nextState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextOfferNumber: state.nextOfferNumber + 1,
  };

  return {
    ok: true,
    state: nextState,
    offer: newOffer,
  };
}

/**
 * Ranks mentors by Completed Sessions descending, then Average Rating descending.
 */
export function computeMentorLeaderboard(members, offers, bookings) {
  return members
    .map((member) => {
      const completed = bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      );
      const rated = completed.filter((b) => typeof b.rating === 'number');
      const avgRating =
        rated.length > 0
          ? Number(
              (rated.reduce((sum, b) => sum + b.rating, 0) / rated.length).toFixed(2)
            )
          : 0;
      const totalEarned = completed.reduce((sum, b) => sum + b.creditCost, 0);
      const offersCount = offers.filter((o) => o.mentorId === member.id).length;

      return {
        member,
        completedCount: completed.length,
        ratedCount: rated.length,
        averageRating: avgRating,
        totalEarned,
        offersCount,
      };
    })
    .sort((a, b) => {
      if (b.completedCount !== a.completedCount) {
        return b.completedCount - a.completedCount;
      }
      if (b.averageRating !== a.averageRating) {
        return b.averageRating - a.averageRating;
      }
      if (b.ratedCount !== a.ratedCount) {
        return b.ratedCount - a.ratedCount;
      }
      return a.member.name.localeCompare(b.member.name);
    });
}

/**
 * Escapes a single CSV cell safely per RFC 4180.
 */
function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates clean CSV text for a member's full transaction ledger.
 */
export function buildLedgerCsv(entries, memberName = 'Member') {
  const headers = [
    'Date/Time',
    'Member',
    'Type',
    'Booking ID',
    'Skill Title',
    'Signed Amount',
    'Note',
  ];
  const rows = entries.map((entry) => [
    new Date(entry.timestamp).toISOString(),
    memberName,
    entry.type,
    entry.bookingId || '',
    entry.offerTitle || '',
    entry.amount >= 0 ? `+${entry.amount}` : `${entry.amount}`,
    entry.note || '',
  ]);
  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
}

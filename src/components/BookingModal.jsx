import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Clock,
  Coins,
  Star,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Lock,
  User,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  computeMemberBalance,
  computeOfferRating,
  getOpenFutureSlotsCount,
  MAX_ACTIVE_BOOKINGS,
} from '../engine/skillSwapEngine';
import {
  formatDateTime,
  formatRelativeTime,
  formatTimeOnly,
  getCategoryStyles,
  getLevelStyles,
} from '../utils/formatters';
import { MemberAvatar, SkillCoverImage } from './SkillCoverImage';

export default function BookingModal({ offerId, onClose, onInspectMentor }) {
  const offers = useSkillSwapStore((s) => s.offers);
  const members = useSkillSwapStore((s) => s.members);
  const bookings = useSkillSwapStore((s) => s.bookings);
  const ledger = useSkillSwapStore((s) => s.ledger);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const bookSlot = useSkillSwapStore((s) => s.bookSlot);

  const [inlineError, setInlineError] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    setInlineError(null);
    setConfirmedBooking(null);
  }, [offerId, activeMemberId]);

  useEffect(() => {
    if (!offerId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [offerId, onClose]);

  const offer = offers.find((o) => o.id === offerId);
  const mentor = offer ? members.find((m) => m.id === offer.mentorId) : null;
  const now = Date.now();
  const balance = computeMemberBalance(ledger, activeMemberId);
  const activeCount = bookings.filter(
    (b) => b.learnerId === activeMemberId && b.status === 'Booked'
  ).length;
  const ratingInfo = offer
    ? computeOfferRating(offer.id, bookings)
    : { averageRating: 0, ratingCount: 0 };
  const openCount = offer ? getOpenFutureSlotsCount(offer, now) : 0;
  const isOwnOffer = offer ? offer.mentorId === activeMemberId : false;
  const sortedSlots = offer
    ? offer.slots.slice().sort((a, b) => a.startTime - b.startTime)
    : [];

  const handleBookSlot = (slotId) => {
    if (!offer) return;
    setInlineError(null);
    const res = bookSlot({ offerId: offer.id, slotId });
    if (!res.ok) {
      setInlineError(res.error);
      setConfirmedBooking(null);
      return;
    }
    setConfirmedBooking({
      booking: res.booking,
      newBalance: res.newBalance,
    });
  };

  return (
    <AnimatePresence>
      {offer && (
        <motion.div
          key="booking-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key={offer.id}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="glass-card relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#111116] shadow-2xl"
          >
            {/* Cover Banner */}
            <SkillCoverImage
              src={offer.coverImage}
              category={offer.category}
              alt={offer.title}
              className="h-36 sm:h-44 w-full"
              imgClassName=""
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking modal"
                className="absolute right-3.5 top-3.5 z-10 rounded-xl bg-black/50 p-2 text-white backdrop-blur-md hover:bg-black/75 transition"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="absolute bottom-3.5 left-5 right-5 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${getCategoryStyles(
                    offer.category
                  )}`}
                >
                  {offer.category}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${getLevelStyles(
                    offer.level
                  )}`}
                >
                  {offer.level}
                </span>
                {isOwnOffer && (
                  <span className="rounded-full border border-violet-400/50 bg-violet-600/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Your Offer
                  </span>
                )}
                {openCount === 0 && (
                  <span className="rounded-full border border-rose-400/50 bg-rose-600/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Fully Booked
                  </span>
                )}
              </div>
            </SkillCoverImage>

            <div className="p-5 sm:p-6">
              {/* Header */}
              <div className="border-b border-black/10 dark:border-white/[0.08] pb-4">
                <h2
                  id="booking-modal-title"
                  className="font-display text-xl font-bold text-slate-900 dark:text-zinc-50"
                >
                  {offer.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                  {offer.description}
                </p>
              </div>

              {/* Offer & Learner Meta */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (onInspectMentor && mentor) {
                      onClose();
                      onInspectMentor(mentor.id);
                    }
                  }}
                  className="rounded-xl border border-black/10 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-2.5 text-left hover:border-violet-500/40 transition"
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    <User className="h-3.5 w-3.5" />
                    <span>Mentor</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <MemberAvatar member={mentor} sizeClass="h-5 w-5" textClass="text-[9px]" />
                    <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                      {mentor?.name}
                    </span>
                  </div>
                </button>

                <div className="rounded-xl border border-black/10 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Duration</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold font-mono-tabular text-slate-900 dark:text-zinc-100">
                    {offer.duration} mins
                  </div>
                </div>

                <div className="rounded-xl border border-black/10 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    <Coins className="h-3.5 w-3.5 text-cyan-500" />
                    <span>Cost</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold font-mono-tabular text-cyan-600 dark:text-cyan-400">
                    {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
                  </div>
                </div>

                <div className="rounded-xl border border-black/10 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    <Star className="h-3.5 w-3.5 text-amber-500" />
                    <span>Rating</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold font-mono-tabular text-slate-900 dark:text-zinc-100">
                    {ratingInfo.ratingCount > 0
                      ? `★ ${ratingInfo.averageRating} (${ratingInfo.ratingCount})`
                      : 'No ratings yet'}
                  </div>
                </div>
              </div>

              {/* Active Member Quick Status */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2 text-xs">
                <span className="text-cyan-900 dark:text-cyan-200">
                  Your Wallet Balance:{' '}
                  <strong className="font-mono-tabular">{balance} credits</strong>
                </span>
                <span className="text-cyan-900 dark:text-cyan-200">
                  Active Bookings:{' '}
                  <strong className="font-mono-tabular">
                    {activeCount} / {MAX_ACTIVE_BOOKINGS}
                  </strong>
                </span>
              </div>

              {/* Inline Error Message */}
              {inlineError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs sm:text-sm text-rose-700 dark:text-rose-200"
                >
                  <AlertTriangle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
                  <div>
                    <p className="font-semibold">Unable to Book Slot</p>
                    <p className="mt-0.5 opacity-90">{inlineError}</p>
                  </div>
                </div>
              )}

              {/* Confirmation Card */}
              {confirmedBooking && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      Session Confirmed — Booking ID{' '}
                      <span className="font-mono-tabular underline">
                        {confirmedBooking.booking.id}
                      </span>
                    </p>
                    <p className="opacity-90">
                      Scheduled for {formatDateTime(confirmedBooking.booking.startTime)}.{' '}
                      {confirmedBooking.booking.creditCost} credit
                      {confirmedBooking.booking.creditCost === 1 ? '' : 's'} deducted. Remaining
                      balance:{' '}
                      <strong className="font-mono-tabular">
                        {confirmedBooking.newBalance} credits
                      </strong>
                      .
                    </p>
                  </div>
                </div>
              )}

              {/* Time Slots List */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-violet-500" />
                    <span>Available &amp; Scheduled Time Slots</span>
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    {openCount} open future slot{openCount === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="space-y-2">
                  {sortedSlots.map((slot) => {
                    const endTime = slot.startTime + offer.duration * 60 * 1000;
                    const isPast = slot.startTime <= now;
                    const isTaken = slot.isBooked;
                    const isOpen = !isTaken && !isPast;

                    let statusBadge;
                    if (isTaken) {
                      statusBadge = (
                        <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          Taken
                        </span>
                      );
                    } else if (isPast) {
                      statusBadge = (
                        <span className="rounded-full border border-zinc-500/35 bg-zinc-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                          Past
                        </span>
                      );
                    } else {
                      statusBadge = (
                        <span className="rounded-full border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                          Open
                        </span>
                      );
                    }

                    return (
                      <div
                        key={slot.id}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3 transition ${
                          isOpen
                            ? 'border-black/10 dark:border-white/10 bg-slate-50/90 dark:bg-white/[0.03] hover:border-violet-500/40'
                            : 'border-black/5 dark:border-white/[0.05] bg-slate-100/60 dark:bg-white/[0.015] opacity-80'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                              {formatDateTime(slot.startTime)} – {formatTimeOnly(endTime)}
                            </span>
                            {statusBadge}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono-tabular">
                            {formatRelativeTime(slot.startTime, now)}
                            {slot.bookingId ? ` • Ref: ${slot.bookingId}` : ''}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleBookSlot(slot.id)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition shrink-0 ${
                            isOpen && !isOwnOffer
                              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/20 hover:brightness-110'
                              : 'border border-black/10 dark:border-white/10 bg-slate-200/70 dark:bg-white/5 text-slate-600 dark:text-zinc-400 hover:border-rose-500/40'
                          }`}
                        >
                          {!isOpen || isOwnOffer ? (
                            <>
                              <Lock className="h-3.5 w-3.5" />
                              <span>
                                {isOwnOffer
                                  ? 'Your Offer'
                                  : isTaken
                                  ? 'Taken (Blocked)'
                                  : 'Past (Blocked)'}
                              </span>
                            </>
                          ) : (
                            <span>Book for {offer.creditCost} cr</span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
